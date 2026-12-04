variable "region" {
  type        = string
  description = "Cloud region — set by the release pipeline from the project's configuration."
}

variable "name_suffix" {
  type        = string
  description = "This project's short id, part of every resource name — set by the release pipeline."
}

variable "instance_type" {
  type        = string
  default     = "t3.micro"
  description = "Application server size."
}

variable "db_instance_class" {
  type        = string
  default     = "db.t3.micro"
  description = "PostgreSQL database size."
}

variable "db_allocated_storage" {
  type        = number
  default     = 20
  description = "Database storage in GB."
}

variable "admin_email" {
  type        = string
  default     = "admin@foodrescue.org"
  description = "Login id of the seeded platform admin."
}
