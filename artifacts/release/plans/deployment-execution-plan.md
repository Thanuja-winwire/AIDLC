# Deployment Execution Plan

**Project**: Food Rescue Platform   **Cloud**: AWS   **Region**: us-east-1   **CI**: GitHub Actions

## Resources to create
| # | Resource | Type (Terraform) | Name | Size / tier | Hosts / purpose |
|---|---|---|---|---|---|
| 1 | Private network | aws_vpc | foodrescue-<suffix>-vpc | 10.42.0.0/16 | Everything below |
| 2 | Internet gateway | aws_internet_gateway | foodrescue-<suffix>-igw | — | Internet access for the server |
| 3 | Public subnets (2) | aws_subnet | foodrescue-<suffix>-public-a / -b | two zones | Server, and the database's required two zones |
| 4 | Route table and associations | aws_route_table, aws_route_table_association | foodrescue-<suffix>-public | — | Sends internet traffic through the gateway |
| 5 | Web security group | aws_security_group | foodrescue-<suffix>-web | HTTP 80 from anywhere | Server firewall. No SSH port. |
| 6 | Database security group | aws_security_group | foodrescue-<suffix>-db | PostgreSQL 5432 from the web group only | Database firewall |
| 7 | Database subnet group | aws_db_subnet_group | foodrescue-<suffix>-db | — | Places the database in the network |
| 8 | PostgreSQL database | aws_db_instance | foodrescue-<suffix>-db | db.t3.micro, 20 GB gp3, PostgreSQL 16, not public, 1-day backups, single zone | Application data |
| 9 | Generated passwords (3) | random_password | db, jwt, admin | — | Database, login tokens, seeded admin |
| 10 | App secret | aws_secretsmanager_secret, aws_secretsmanager_secret_version | foodrescue-<suffix>-app | — | Holds the settings the API reads at start (database address and password, login secret, admin login) |
| 11 | Release storage bucket | aws_s3_bucket (+ public access block) | foodrescue-<suffix>-releases-<rand> | private | Holds the built app package the pipeline uploads |
| 12 | Server role and profile | aws_iam_role, aws_iam_instance_profile, role policy attachments | foodrescue-<suffix>-server | — | Lets the server be managed by the pipeline, read the release bucket and read its own secret |
| 13 | Application server | aws_instance (Amazon Linux 2023) | foodrescue-<suffix>-app | t3.micro, 8 GB gp3 | nginx (site and `/api` forwarding) and the API; first-boot setup installs the tools only |
| 14 | Fixed public address | aws_eip | foodrescue-<suffix>-ip | — | Stable address for the site |

## Design mapping
The design named no cloud services (Infrastructure Design was skipped). Mapping used: PostgreSQL database -> Amazon RDS PostgreSQL; React static build -> served by nginx on the server; FastAPI backend with in-process expiry job -> one server running the API under a system service; secrets -> AWS Secrets Manager.

## How it is created
1. The release pipeline runs on GitHub Actions: installs Terraform, creates the state bucket if missing (S3), then `terraform init`, `plan` and `apply`.
2. The plan and outputs are committed to `artifacts/release/results/`.
3. Outputs will include `app_url` (`http://<fixed address>`) and `health_check_url` (`http://<fixed address>/api/health`).

## Not in this step
- The application is not deployed yet. This creates only what it will run on; the Deployment stage ships the code and starts it.
- No HTTPS or custom domain. Traffic is plain HTTP on the AWS-provided address.

## Notes
- The expiry job runs inside the API, so the plan uses one server on purpose. It does not scale out.
- The database is single-zone with 1-day backups, which fits a first environment, not production.

## Cost note
Roughly USD 25–30 per month once created (server about 8, database about 13, storage and the public address about 6, Secrets Manager under 1). These resources are billed to the configured AWS account from creation.
