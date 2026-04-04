# EZISO Application - Terraform Outputs

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID"
  value       = module.cloudfront.distribution_id
}

output "cloudfront_domain_name" {
  description = "CloudFront distribution domain name"
  value       = module.cloudfront.distribution_domain_name
}

output "api_gateway_url" {
  description = "API Gateway URL"
  value       = module.api_gateway.api_gateway_url
}

output "api_gateway_id" {
  description = "API Gateway ID"
  value       = module.api_gateway.api_gateway_id
}

output "frontend_bucket_name" {
  description = "S3 bucket name for frontend"
  value       = module.s3.frontend_bucket_name
}

output "file_storage_bucket_name" {
  description = "S3 bucket name for file storage"
  value       = module.s3.file_storage_bucket_name
}

output "lambda_function_name" {
  description = "Lambda function name"
  value       = module.lambda.api_lambda_function_name
}

output "lambda_function_arn" {
  description = "Lambda function ARN"
  value       = module.lambda.api_lambda_arn
}

output "dynamodb_table_names" {
  description = "DynamoDB table names"
  value       = module.dynamodb.table_names
}

output "deployment_instructions" {
  description = "Instructions for deploying the application"
  value       = <<-EOT
    ====================================================================
    EZISO Application Deployment Instructions
    ====================================================================

    1. Frontend Deployment:
       aws s3 sync ../client/dist s3://${module.s3.frontend_bucket_name} --delete
       aws cloudfront create-invalidation --distribution-id ${module.cloudfront.distribution_id} --paths "/*"

    2. Backend Deployment:
       cd ../lambda && zip -r function.zip . && \
       aws lambda update-function-code --function-name ${module.lambda.api_lambda_function_name} --zip-file fileb://function.zip

    3. Application URL:
       ${var.domain_name != "" ? "https://${var.domain_name}" : "https://${module.cloudfront.distribution_domain_name}"}

    4. API Endpoint:
       ${module.api_gateway.api_gateway_url}

    ====================================================================
  EOT
}

output "environment_variables" {
  description = "Environment variables for frontend build"
  value = {
    VITE_API_URL = module.api_gateway.api_gateway_url
  }
  sensitive = false
}

# Deployment Module Outputs
output "deployment_status" {
  description = "Application deployment status"
  value       = module.deployment.deployment_info
}

output "frontend_deployment_hash" {
  description = "Current frontend source code hash"
  value       = module.deployment.frontend_hash
}

output "backend_deployment_hash" {
  description = "Current backend source code hash"
  value       = module.deployment.backend_hash
}

output "application_url" {
  description = "Primary application URL"
  value       = var.domain_name != "" ? "https://${var.domain_name}" : "https://${module.cloudfront.distribution_domain_name}"
}
