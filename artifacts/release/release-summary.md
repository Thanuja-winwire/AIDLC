# Release Summary — Operations

- Cloud: AWS, us-east-1
- Pipeline run 47269085703: succeeded
- Terraform plan: 26 to add, 0 to change, 0 to destroy
- Created: VPC and networking, EC2 t3.micro with Elastic IP (3.92.155.73), RDS PostgreSQL 16 (foodrescue-90c28-db), S3 releases bucket (foodrescue-90c28-releases-eths8), Secrets Manager secret (foodrescue-90c28-app), IAM role and instance profile, security groups.
- Planned app URL: http://3.92.155.73 (health: http://3.92.155.73/api/health)
- Not yet done: application deployment (next stage).
