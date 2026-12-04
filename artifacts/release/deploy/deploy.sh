#!/usr/bin/env bash
# Deploys the Food Rescue Platform to the EC2 server created by Terraform, through Systems Manager.
set -euo pipefail

WS="${AIDLC_WORKSPACE:-$(pwd)}"
REGION="${AIDLC_REGION:?}"
BUCKET="${TF_OUT_RELEASES_BUCKET:?}"
INSTANCE="${TF_OUT_INSTANCE_ID:?}"
SECRET="${TF_OUT_APP_SECRET_NAME:?}"
SHA="$(git -C "$WS" rev-parse --short HEAD 2>/dev/null || date +%s)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "[1/6] Copying code to a temporary directory"
mkdir -p "$TMP/src"
tar -C "$WS/code" --exclude=node_modules --exclude=.venv --exclude=venv --exclude=__pycache__   --exclude=dist --exclude=.pytest_cache --exclude=.env -cf - backend frontend | tar -C "$TMP/src" -xf -

echo "[2/6] Building the frontend"
(
  cd "$TMP/src/frontend"
  if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi
  npx vite build
)

echo "[3/6] Packaging"
mkdir -p "$TMP/bundle"
cp -r "$TMP/src/backend" "$TMP/bundle/backend"
cp -r "$TMP/src/frontend/dist" "$TMP/bundle/frontend-dist"
tar -C "$TMP/bundle" -czf "$TMP/app.tar.gz" backend frontend-dist

cat > "$TMP/remote-deploy.sh" <<'REMOTE'
#!/usr/bin/env bash
set -euo pipefail
SHA="$1"; BUCKET="$2"; SECRET="$3"; REGION="$4"
export AWS_DEFAULT_REGION="$REGION"
cloud-init status --wait || true
for pkg in nginx python3.11 python3.11-pip; do
  rpm -q "$pkg" >/dev/null 2>&1 || dnf install -y "$pkg"
done
id foodrescue >/dev/null 2>&1 || useradd --system --home /opt/foodrescue --shell /sbin/nologin foodrescue
REL=/opt/foodrescue/releases/$SHA
rm -rf "$REL"; mkdir -p "$REL"
aws s3 cp "s3://$BUCKET/releases/$SHA/app.tar.gz" /tmp/app.tar.gz
tar -C "$REL" -xzf /tmp/app.tar.gz
python3.11 -m venv "$REL/venv"
"$REL/venv/bin/pip" install --quiet --upgrade pip
"$REL/venv/bin/pip" install --quiet -r "$REL/backend/requirements.txt"
ln -sfn "$REL" /opt/foodrescue/current
chown -R foodrescue:foodrescue /opt/foodrescue

# Runtime settings: read the secret on the host, never print it.
umask 077
aws secretsmanager get-secret-value --secret-id "$SECRET" --query SecretString --output text   | python3.11 -c 'import json,sys
for k,v in json.load(sys.stdin).items():
    print("%s=%s" % (k, v))' > /etc/foodrescue.env
echo "RUN_SCHEDULER=true" >> /etc/foodrescue.env
chmod 600 /etc/foodrescue.env

cat > /etc/systemd/system/foodrescue.service <<'UNIT'
[Unit]
Description=Food Rescue API
After=network.target

[Service]
User=foodrescue
WorkingDirectory=/opt/foodrescue/current/backend
EnvironmentFile=/etc/foodrescue.env
ExecStart=/opt/foodrescue/current/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
UNIT

# Write a complete, minimal nginx.conf (no stock default server) so ours answers on port 80.
cat > /etc/nginx/nginx.conf <<'NGINX'
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log notice;
pid /run/nginx.pid;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    access_log /var/log/nginx/access.log;
    sendfile on;
    keepalive_timeout 65;

    server {
        listen 80 default_server;
        server_name _;
        root /opt/foodrescue/current/frontend-dist;
        index index.html;

        location /api/ {
            proxy_pass http://127.0.0.1:8000/;
            proxy_set_header Host $host;
            proxy_set_header X-Forwarded-For $remote_addr;
        }
        location / {
            try_files $uri /index.html;
        }
    }
}
NGINX
rm -f /etc/nginx/conf.d/foodrescue.conf
nginx -t

systemctl daemon-reload
systemctl enable foodrescue nginx
systemctl restart foodrescue
systemctl restart nginx
echo "Deployed $SHA"
REMOTE

echo "[4/6] Uploading to s3://$BUCKET/releases/$SHA/"
aws s3 cp "$TMP/app.tar.gz" "s3://$BUCKET/releases/$SHA/app.tar.gz" --only-show-errors
aws s3 cp "$TMP/remote-deploy.sh" "s3://$BUCKET/releases/$SHA/remote-deploy.sh" --only-show-errors

echo "[5/6] Waiting for the server to register with Systems Manager"
for i in $(seq 1 40); do
  N=$(aws ssm describe-instance-information --filters "Key=InstanceIds,Values=$INSTANCE"       --query 'length(InstanceInformationList)' --output text || echo 0)
  [ "$N" != "0" ] && break
  echo "  not registered yet ($i/40)"; sleep 10
done
[ "$N" != "0" ] || { echo "Server never registered with Systems Manager"; exit 1; }

echo "[6/6] Running the install on the server"
CMD="aws s3 cp s3://$BUCKET/releases/$SHA/remote-deploy.sh /tmp/remote-deploy.sh && bash /tmp/remote-deploy.sh $SHA $BUCKET $SECRET $REGION"
CID=$(aws ssm send-command --instance-ids "$INSTANCE" --document-name AWS-RunShellScript   --timeout-seconds 900 --parameters "$(jq -n --arg c "$CMD" '{commands:[$c]}')"   --query Command.CommandId --output text)
for i in $(seq 1 90); do
  ST=$(aws ssm get-command-invocation --command-id "$CID" --instance-id "$INSTANCE"        --query Status --output text 2>/dev/null || echo Pending)
  case "$ST" in Success|Failed|Cancelled|TimedOut) break;; esac
  sleep 10
done
aws ssm get-command-invocation --command-id "$CID" --instance-id "$INSTANCE"   --query '[StandardOutputContent,StandardErrorContent]' --output text | tail -n 60
[ "$ST" = "Success" ] || { echo "Remote install finished with status $ST"; exit 1; }
echo "Deploy script finished"
