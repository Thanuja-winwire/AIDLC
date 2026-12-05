output "app_url" {
  value       = "http://${aws_eip.app.public_ip}"
  description = "Address users open."
}

output "health_check_url" {
  value       = "http://${aws_eip.app.public_ip}/api/health"
  description = "Backend health endpoint."
}

output "public_ip" {
  value = aws_eip.app.public_ip
}

output "instance_id" {
  value = aws_instance.app.id
}

output "package_bucket" {
  value = aws_s3_bucket.pkg.bucket
}

output "jwt_secret_name" {
  value = aws_secretsmanager_secret.jwt.name
}

output "admin_secret_name" {
  value = aws_secretsmanager_secret.admin.name
}

output "admin_email" {
  value = var.admin_email
}
