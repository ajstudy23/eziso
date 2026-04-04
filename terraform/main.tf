# EZISO Application - AWS Serverless Infrastructure
# Architecture: CloudFront + S3 (Frontend) + API Gateway + Lambda (API) + DynamoDB (Database) + S3 (File Storage)

terraform {
  required_version = ">= 1.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

   backend "s3" {
     bucket         = "eziso-terraform-state"
     key            = "prod/terraform.tfstate"
     region         = "eu-west-2"   
   }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "EZISO"
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

# CloudFront requires ACM certificates in eu-west-2
provider "aws" {
  alias  = "eu_west_2"
  region = "eu-west-2"

  default_tags {
    tags = {
      Project     = "EZISO"
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

# Data sources
data "aws_caller_identity" "current" {}
data "aws_region" "current" {}

# Local variables
locals {
  app_name = "eziso"
  account_id = data.aws_caller_identity.current.account_id

  common_tags = {
    Application = "EZISO"
    Environment = var.environment
  }
}

# Modules
module "dynamodb" {
  source = "./modules/dynamodb"

  environment = var.environment
  app_name    = local.app_name
}

module "s3" {
  source = "./modules/s3"

  environment     = var.environment
  app_name        = local.app_name
  domain_name     = var.domain_name
  enable_logging  = var.enable_s3_logging
}

module "lambda" {
  source = "./modules/lambda"

  environment          = var.environment
  app_name             = local.app_name
  dynamodb_tables      = module.dynamodb.table_names
  file_storage_bucket  = module.s3.file_storage_bucket_name
  jwt_secret           = var.jwt_secret
}

module "api_gateway" {
  source = "./modules/api_gateway"

  environment            = var.environment
  app_name               = local.app_name
  lambda_invoke_arn      = module.lambda.api_lambda_invoke_arn
  lambda_function_name   = module.lambda.api_lambda_function_name
  cloudfront_domain_name = var.domain_name != "" ? var.domain_name : "${local.app_name}-${var.environment}-frontend"
  throttle_burst_limit   = var.api_throttle_burst_limit
  throttle_rate_limit    = var.api_throttle_rate_limit
}

module "cloudfront" {
  source = "./modules/cloudfront"

  environment         = var.environment
  app_name            = local.app_name
  frontend_bucket_id  = module.s3.frontend_bucket_id
  frontend_bucket_arn = module.s3.frontend_bucket_arn
  frontend_bucket_regional_domain_name = module.s3.frontend_bucket_regional_domain_name
  api_gateway_url     = module.api_gateway.api_gateway_url
  domain_name         = var.domain_name
  acm_certificate_arn = var.acm_certificate_arn
  enable_waf          = var.enable_waf
}

# Application Deployment (Frontend + Backend)
module "deployment" {
  source = "./modules/deployment"

  environment                = var.environment
  aws_region                 = var.aws_region
  frontend_source_dir        = "${path.module}/../client"
  backend_source_dir         = "${path.module}/../server"
  frontend_bucket_name       = module.s3.frontend_bucket_name
  cloudfront_distribution_id = module.cloudfront.distribution_id
  cloudfront_domain_name     = module.cloudfront.distribution_domain_name
  api_gateway_url            = module.api_gateway.api_gateway_url
  lambda_function_name       = module.lambda.api_lambda_function_name
  lambda_function_arn        = module.lambda.api_lambda_arn

  depends_on = [
    module.cloudfront,
    module.lambda,
    module.api_gateway
  ]
}
