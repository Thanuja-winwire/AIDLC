variable "region" {
  type        = string
  description = "Cloud region - set by the release pipeline from the project's configuration."
}

variable "name_suffix" {
  type        = string
  description = "This project's short id, part of every resource name - set by the release pipeline."
}

variable "instance_type" {
  type        = string
  default     = "t3.micro"
  description = "Server size."
}

variable "admin_email" {
  type        = string
  default     = "admin@example.com"
  description = "Email of the seeded Admin account."
}
