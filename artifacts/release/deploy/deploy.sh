#!/usr/bin/env bash
# Deploys the marketplace (FastAPI backend + built React frontend) to the EC2 server through SSM.
set -euo pipefail

WS="${AIDLC_WORKSPACE:-$(pwd)}"
REGION="${AIDLC_REGION:?AIDLC_REGION missing}"
export AWS_DEFAULT_REGION="$REGION"
BUCKET="${TF_OUT_PACKAGE_BUCKET:?package bucket missing}"
INSTANCE="${TF_OUT_INSTANCE_ID:?instance id missing}"
SHA="$(git -C "$WS" rev-parse --short HEAD 2>/dev/null || date +%s)"
PREFIX="releases/$SHA-$(date +%s)"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "[1/6] Copying code to a temporary directory"
mkdir -p "$TMP/src/backend"
tar -C "$WS/code/backend" --exclude='.venv' --exclude='venv' --exclude='__pycache__' --exclude='*.db' --exclude='.pytest_cache' -cf - . | tar -C "$TMP/src/backend" -xf -
cp -r "$WS/code/frontend" "$TMP/frontend"
rm -rf "$TMP/frontend/node_modules" "$TMP/frontend/dist"

echo "[2/6] Building the frontend"
(cd "$TMP/frontend" && if [ -f package-lock.json ]; then npm ci; else npm install; fi && npm run build)
mkdir -p "$TMP/src/web"
cp -r "$TMP/frontend/dist/." "$TMP/src/web/"

echo "[3/6] Packaging"
tar -C "$TMP/src" -czf "$TMP/app.tgz" .

cat > "$TMP/remote-deploy.sh" <<'REMOTE'
#!/bin/bash
set -euo pipefail
BUCKET="$1"; PREFIX="$2"; REGION="$3"; JWT_SECRET_NAME="$4"; ADMIN_SECRET_NAME="$5"; ADMIN_EMAIL="$6"
export AWS_DEFAULT_REGION="$REGION"

cloud-init status --wait || true
for i in $(seq 1 60); do
  if command -v python3.11 >/dev/null && command -v nginx >/dev/null && command -v aws >/dev/null; then break; fi
  echo "waiting for server prerequisites ($i)"; sleep 10
done

id marketplace >/dev/null 2>&1 || useradd --system --home /opt/marketplace --shell /sbin/nologin marketplace
mkdir -p /opt/marketplace/releases /var/lib/marketplace
REL="/opt/marketplace/releases/$(basename "$PREFIX")"
rm -rf "$REL"; mkdir -p "$REL"
aws s3 cp "s3://$BUCKET/$PREFIX/app.tgz" /tmp/app.tgz
tar -xzf /tmp/app.tgz -C "$REL"
python3.11 -m venv "$REL/venv"
"$REL/venv/bin/pip" install --quiet --upgrade pip
"$REL/venv/bin/pip" install --quiet -r "$REL/backend/requirements.txt"
ln -sfn "$REL" /opt/marketplace/current

JWT="$(aws secretsmanager get-secret-value --secret-id "$JWT_SECRET_NAME" --query SecretString --output text)"
ADMINPW="$(aws secretsmanager get-secret-value --secret-id "$ADMIN_SECRET_NAME" --query SecretString --output text)"
umask 077
{
  echo "DATABASE_URL=sqlite:////var/lib/marketplace/marketplace.db"
  echo "JWT_SECRET=$JWT"
  echo "ADMIN_EMAIL=$ADMIN_EMAIL"
  echo "ADMIN_PASSWORD=$ADMINPW"
  echo "CORS_ORIGINS=http://localhost"
} > /etc/marketplace.env
chmod 600 /etc/marketplace.env
umask 022
chown -R marketplace:marketplace /var/lib/marketplace
chmod -R a+rX /opt/marketplace

cat > /etc/systemd/system/marketplace.service <<'UNIT'
[Unit]
Description=Freelance Marketplace API
After=network.target

[Service]
User=marketplace
WorkingDirectory=/opt/marketplace/current/backend
EnvironmentFile=/etc/marketplace.env
ExecStart=/opt/marketplace/current/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
UNIT

cat > /etc/nginx/nginx.conf <<'NGINX'
user nginx;
worker_processes auto;
pid /run/nginx.pid;
events { worker_connections 1024; }
http {
  include /etc/nginx/mime.types;
  default_type application/octet-stream;
  server {
    listen 80 default_server;
    server_name _;
    root /opt/marketplace/current/web;
    index index.html;
    location /api/ {
      proxy_pass http://127.0.0.1:8000;
      proxy_set_header Host $host;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    location / {
      try_files $uri /index.html;
    }
  }
}
NGINX

systemctl daemon-reload
systemctl enable marketplace
systemctl restart marketplace
nginx -t
systemctl enable nginx
systemctl restart nginx
for i in $(seq 1 20); do
  if curl -fs http://127.0.0.1:8000/api/health >/dev/null; then echo "backend healthy"; exit 0; fi
  sleep 3
done
journalctl -u marketplace --no-pager -n 40 || true
echo "backend did not become healthy"; exit 1
REMOTE

echo "[4/6] Uploading to s3://$BUCKET/$PREFIX/"
aws s3 cp "$TMP/app.tgz" "s3://$BUCKET/$PREFIX/app.tgz" --only-show-errors
aws s3 cp "$TMP/remote-deploy.sh" "s3://$BUCKET/$PREFIX/remote-deploy.sh" --only-show-errors

echo "[5/6] Waiting for the server to register with Systems Manager"
for i in $(seq 1 40); do
  N="$(aws ssm describe-instance-information --filters "Key=InstanceIds,Values=$INSTANCE" --query 'length(InstanceInformationList)' --output text 2>/dev/null || echo 0)"
  [ "$N" != "0" ] && break
  echo "  not registered yet ($i/40)"; sleep 10
done
[ "$N" != "0" ] || { echo "Instance never registered with SSM"; exit 1; }

echo "[6/6] Running the install on the server"
CMD="aws s3 cp s3://$BUCKET/$PREFIX/remote-deploy.sh /tmp/remote-deploy.sh --region $REGION && bash /tmp/remote-deploy.sh '$BUCKET' '$PREFIX' '$REGION' '$TF_OUT_JWT_SECRET_NAME' '$TF_OUT_ADMIN_SECRET_NAME' '$TF_OUT_ADMIN_EMAIL'"
CID="$(aws ssm send-command --instance-ids "$INSTANCE" --document-name AWS-RunShellScript \
  --parameters "$(jq -n --arg c "$CMD" '{commands:[$c], executionTimeout:["900"]}')" \
  --query 'Command.CommandId' --output text)"
for i in $(seq 1 6); do
  aws ssm wait command-executed --command-id "$CID" --instance-id "$INSTANCE" && break || true
done
STATUS="$(aws ssm get-command-invocation --command-id "$CID" --instance-id "$INSTANCE" --query Status --output text)"
aws ssm get-command-invocation --command-id "$CID" --instance-id "$INSTANCE" --query 'StandardOutputContent' --output text | tail -n 40
aws ssm get-command-invocation --command-id "$CID" --instance-id "$INSTANCE" --query 'StandardErrorContent' --output text | tail -n 40 || true
[ "$STATUS" = "Success" ] || { echo "Remote deploy status: $STATUS"; exit 1; }
echo "Deployed commit $SHA"
