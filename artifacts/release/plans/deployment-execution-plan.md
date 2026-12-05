# Deployment Execution Plan

**Project**: Freelance Marketplace Platform   **Cloud**: AWS   **Region**: us-east-1   **CI**: GitHub Actions

## Resources to create
| # | Resource | Type (Terraform) | Name | Size / tier | Hosts / purpose |
|---|---|---|---|---|---|
| 1 | Private network | aws_vpc | marketplace-vpc-<suffix> | 10.42.0.0/16 | everything below |
| 2 | Internet gateway | aws_internet_gateway | marketplace-igw-<suffix> | - | public access |
| 3 | Public subnet + route table + association | aws_subnet, aws_route_table, aws_route_table_association | marketplace-public-<suffix> | 1 subnet | the server |
| 4 | Firewall rules | aws_security_group | marketplace-sg-<suffix> | HTTP 80 open | web access |
| 5 | Package bucket | aws_s3_bucket (+ public access block) | marketplace-pkg-<suffix>-<rand> | private | application package for deploy |
| 6 | Server role + instance profile | aws_iam_role, aws_iam_role_policy_attachment, aws_iam_instance_profile | marketplace-ec2-<suffix> | - | read package from S3, read secrets, SSM access |
| 7 | Secrets | random_password, aws_secretsmanager_secret(+version) x2 | JWT secret, Admin password | - | backend settings |
| 8 | Web/app server | aws_instance (Amazon Linux 2023) | marketplace-app-<suffix> | t3.micro, 20 GB disk | nginx + FastAPI backend + SQLite |
| 9 | Public address | aws_eip | marketplace-eip-<suffix> | - | stable public URL |

## How it is created
1. The release pipeline runs on GitHub Actions: installs Terraform, creates the state bucket if missing, then `terraform init`, `plan` and `apply`.
2. The plan and the outputs are committed to `artifacts/release/results/`.

## Not in this step
- The application code is not deployed yet. The server is prepared (nginx, Python) and waits for the Deployment stage, which uploads the package and starts the app.

## Cost note
About USD 10-12/month (t3.micro, 20 GB disk, public IPv4 address, two secrets). Billed to AWS account 869588908060 from creation.
