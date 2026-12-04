output "app_url" {
  description = "Address users open"
  value       = "http://${aws_eip.app.public_ip}"
}

output "health_check_url" {
  description = "Health endpoint, checked after the application is deployed"
  value       = "http://${aws_eip.app.public_ip}/api/health"
}

output "public_ip" {
  value = aws_eip.app.public_ip
}

output "instance_id" {
  description = "Application server id (the pipeline manages it through AWS Systems Manager)"
  value       = aws_instance.app.id
}

output "releases_bucket" {
  description = "Private bucket the pipeline uploads the built app to"
  value       = aws_s3_bucket.releases.bucket
}

output "app_secret_name" {
  description = "Secrets Manager secret holding the API settings"
  value       = aws_secretsmanager_secret.app.name
}

output "db_host" {
  description = "Database host (private, not reachable from the internet)"
  value       = aws_db_instance.main.address
}

output "vpc_id" {
  value = aws_vpc.main.id
}
