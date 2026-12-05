# Deployment Runbook (Version 1)

## Provision / update infrastructure
1. Change `artifacts/release/terraform/*.tf` and get the change approved.
2. Run the release pipeline (GitHub Actions workflow `aidlc-release-7f4d7`, manual dispatch). It runs terraform init/plan/apply against the S3 state.
3. Check `artifacts/release/results/terraform-plan.txt` and `terraform-outputs.json` on the branch.

## Verify
- `curl http://52.20.67.9/api/health` should return HTTP 2xx once the app is deployed.

## Secrets
- JWT and admin credentials are in AWS Secrets Manager: `marketplace-jwt-7f4d7-o0r3b`, `marketplace-admin-7f4d7-o0r3b`. Do not copy them into files.

## Troubleshooting
- Apply fails on VPC limits: the Terraform reuses an existing public subnet; free a VPC or add a public subnet if none exists.
- Instance unreachable: check the security group allows port 80 and the Elastic IP is attached.

## Tear down
Run `terraform destroy` through a pipeline change against the same state. The bucket must be emptied first.
