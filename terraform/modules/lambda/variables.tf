variable "environment" {
  description = "Environment name"
  type        = string
}

variable "app_name" {
  description = "Application name"
  type        = string
}

variable "dynamodb_tables" {
  description = "Map of DynamoDB table names"
  type        = map(string)
}

variable "file_storage_bucket" {
  description = "S3 bucket name for file storage"
  type        = string
}

variable "jwt_secret" {
  description = "JWT secret for token generation"
  type        = string
  sensitive   = true
}
