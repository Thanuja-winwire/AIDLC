# Release Summary — Operations (Version 1)

Cloud: AWS, us-east-1. Provisioned by the release pipeline (GitHub Actions run 47480616817, succeeded).

## Resources (from terraform-outputs.json and terraform-plan.txt)
| Resource | Value |
|---|---|
| EC2 instance (t3.micro, 20 GB gp3) | i-059ab29b53425fa6c |
| Elastic IP | 52.20.67.9 |
| Security group | marketplace-sg-7f4d7 (HTTP 80 open) |
| Existing public subnet used | subnet-0207f273cdd969daa (VPC vpc-042a4788de9582eec) |
| Package bucket | marketplace-pkg-7f4d7-o0r3b |
| JWT secret | marketplace-jwt-7f4d7-o0r3b |
| Admin secret | marketplace-admin-7f4d7-o0r3b |
| Admin email | admin@example.com |

The final run added 3 resources (EIP, instance, security group). The IAM role, bucket and secrets were created in the first run.

## Endpoints (not yet deployed)
- app_url: http://52.20.67.9
- health_check_url: http://52.20.67.9/api/health

The application is deployed in the Deployment stage.

## Notes
- The account hit its VPC limit and has no default VPC, so an existing public subnet is reused.
- The service is HTTP only, with no TLS.
