output "frontend_bucket_id" {
  description = "Frontend S3 bucket ID"
  value       = aws_s3_bucket.frontend.id
}

output "frontend_bucket_name" {
  description = "Frontend S3 bucket name"
  value       = aws_s3_bucket.frontend.bucket
}

output "frontend_bucket_arn" {
  description = "Frontend S3 bucket ARN"
  value       = aws_s3_bucket.frontend.arn
}

output "frontend_bucket_regional_domain_name" {
  description = "Frontend S3 bucket regional domain name"
  value       = aws_s3_bucket.frontend.bucket_regional_domain_name
}

output "file_storage_bucket_id" {
  description = "File storage S3 bucket ID"
  value       = aws_s3_bucket.file_storage.id
}

output "file_storage_bucket_name" {
  description = "File storage S3 bucket name"
  value       = aws_s3_bucket.file_storage.bucket
}

output "file_storage_bucket_arn" {
  description = "File storage S3 bucket ARN"
  value       = aws_s3_bucket.file_storage.arn
}

output "logs_bucket_name" {
  description = "Logs S3 bucket name"
  value       = var.enable_logging ? aws_s3_bucket.logs[0].bucket : null
}

# CloudFront OAC is managed by CloudFront module
