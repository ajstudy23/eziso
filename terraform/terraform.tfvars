# EZISO Application - Terraform Variables
# Production Configuration

# AWS Configuration
aws_region  = "eu-west-2"
environment = "prod"

# JWT Secret (REQUIRED - must be at least 32 characters)
# Generated with: openssl rand -base64 32
jwt_secret = "65Qjqvw0fQbQreKBOaZIDbeano3A9nQgbhjh6K/hXgc="

# Custom Domain (Optional)
# If you have a custom domain, provide it here along with ACM certificate ARN
domain_name         = ""  # e.g., "app.yourdomain.com"
acm_certificate_arn = ""  # e.g., "arn:aws:acm:eu-west-2:123456789012:certificate/..."

# Feature Flags
enable_s3_logging  = true
enable_waf         = false  # WARNING: WAF has costs (~$5-10/month + $1 per million requests)
                            # Set to true only if you need DDoS protection
                            # FREE alternatives: API Gateway throttling (enabled below) + CloudFront rate limiting

# Lambda Configuration
lambda_memory_size = 512
lambda_timeout     = 30

# DynamoDB Configuration
dynamodb_billing_mode         = "PAY_PER_REQUEST"  # Only pay for what you use
enable_point_in_time_recovery = true
enable_deletion_protection    = true

# CloudFront Configuration
cloudfront_price_class = "PriceClass_100"  # US, Canada, Europe only (cheapest option)
                                           # Use PriceClass_All for global distribution

# API Gateway Configuration - FREE SECURITY CONTROLS
allowed_cors_origins      = ["*"]  # Update with your CloudFront domain for production
api_throttle_burst_limit  = 1000   # Reduced from 5000 - Maximum concurrent requests (FREE)
api_throttle_rate_limit   = 500    # Reduced from 2000 - Requests per second (FREE)
                                   # These settings protect against abuse and high API Gateway costs
