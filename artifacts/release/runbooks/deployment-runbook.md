# Deployment Runbook — Food Rescue Platform (AWS us-east-1)

## Provisioned (release pipeline run 47269085703, succeeded)
Plan: 26 resources added, 0 changed, 0 destroyed.

| Output | Value |
|---|---|
| app_url | http://3.92.155.73 |
| health_check_url | http://3.92.155.73/api/health |
| public_ip | 3.92.155.73 |
| instance_id | i-00ae5920384f65c7e |
| db_host | foodrescue-90c28-db.cbqmuee3itpm.us-east-1.rds.amazonaws.com |
| releases_bucket | foodrescue-90c28-releases-eths8 |
| app_secret_name | foodrescue-90c28-app |
| vpc_id | vpc-0e8e6c818a5c4483b |

## Resources
VPC with two public subnets, internet gateway and route table; web security group (HTTP 80 only, no SSH); DB security group (5432 from the web group only); RDS PostgreSQL 16 db.t3.micro (private, encrypted); EC2 t3.micro with Elastic IP and an SSM-enabled IAM role; private S3 releases bucket; Secrets Manager secret holding app settings (generated DB, JWT and admin passwords).

## Operations
- Access the server through AWS SSM Session Manager (no SSH).
- Secrets are read from Secrets Manager `foodrescue-90c28-app`.
- Re-run: trigger the release pipeline; Terraform state is in the project's S3 state bucket.
- Cost: roughly USD 25–30 per month while running.
- The application itself is deployed in the Deployment stage.
