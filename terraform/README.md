# EZISO AWS Infrastructure

Complete Terraform configuration for deploying the EZISO ISO 9001:2015 QMS application on AWS serverless architecture.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CloudFront CDN                           │
│  - Global content delivery                                      │
│  - SSL/TLS termination                                          │
│  - DDoS protection                                              │
└───────────────┬─────────────────────────────────────────────────┘
                │
        ┌───────┴────────┐
        │                │
        ▼                ▼
┌───────────────┐  ┌────────────────┐
│   S3 Bucket   │  │  API Gateway   │
│   (Frontend)  │  │   (HTTP API)   │
│  - React SPA  │  │  - REST API    │
└───────────────┘  └───────┬────────┘
                           │
                           ▼
                   ┌───────────────┐
                   │    Lambda     │
                   │  (Node.js 20) │
                   │  - API Logic  │
                   └───────┬───────┘
                           │
           ┌───────────────┴───────────────┐
           │                               │
           ▼                               ▼
    ┌──────────────┐              ┌───────────────┐
    │   DynamoDB   │              │   S3 Bucket   │
    │  (Database)  │              │ (File Storage)│
    │ - Multi-tenant│              │ - ISO docs    │
    │ - 12+ tables │              │ - Uploads     │
    └──────────────┘              └───────────────┘
```

## Prerequisites

1. **AWS Account** with appropriate permissions
2. **Terraform** >= 1.0 installed
3. **AWS CLI** configured with credentials
4. **Node.js** >= 20.x for Lambda functions
5. **Git** for version control

## Quick Start

### 1. Initial Setup

```bash
# Navigate to terraform directory
cd terraform

# Copy and configure variables
cp terraform.tfvars.example terraform.tfvars

# Edit terraform.tfvars with your values
# IMPORTANT: Set a secure JWT_SECRET (32+ characters)
vim terraform.tfvars
```

### 2. Generate JWT Secret

```bash
# Generate a secure JWT secret
openssl rand -base64 32

# Add to terraform.tfvars:
# jwt_secret = "output-from-above-command"
```

### 3. Initialize Terraform

```bash
terraform init
```

### 4. Review Infrastructure Plan

```bash
terraform plan
```

### 5. Deploy Infrastructure

```bash
terraform apply
```

This will create:
- 12+ DynamoDB tables
- 2-3 S3 buckets
- 1 Lambda function
- 1 API Gateway
- 1 CloudFront distribution
- IAM roles and policies
- CloudWatch log groups

## Configuration

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `jwt_secret` | Secret key for JWT tokens (32+ chars) | Generated with `openssl rand -base64 32` |

### Optional Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `aws_region` | `eu-west-2` | AWS region for resources |
| `environment` | `prod` | Environment name (dev/staging/prod) |
| `domain_name` | `""` | Custom domain name |
| `acm_certificate_arn` | `""` | ACM certificate ARN (eu-west-2) |
| `enable_waf` | `false` | Enable AWS WAF |
| `lambda_memory_size` | `512` | Lambda memory in MB |
| `cloudfront_price_class` | `PriceClass_100` | CloudFront pricing tier |

## Deployment

### Frontend Deployment

```bash
# Build frontend
cd ../client
npm install
npm run build

# Get S3 bucket name from Terraform output
BUCKET_NAME=$(cd ../terraform && terraform output -raw frontend_bucket_name)

# Deploy to S3
aws s3 sync dist s3://$BUCKET_NAME --delete

# Get CloudFront distribution ID
DISTRIBUTION_ID=$(cd ../terraform && terraform output -raw cloudfront_distribution_id)

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*"
```

### Backend Deployment

```bash
# Package Lambda function
cd ../server
zip -r function.zip . -x "*.git*" "node_modules/*"

# Get Lambda function name
FUNCTION_NAME=$(cd ../terraform && terraform output -raw lambda_function_name)

# Deploy Lambda
aws lambda update-function-code \
  --function-name $FUNCTION_NAME \
  --zip-file fileb://function.zip
```

## Migration from SQLite to DynamoDB

See `/scripts/migrate-to-dynamodb.js` for data migration script.

```bash
cd ../scripts
node migrate-to-dynamodb.js
```

## Environment-Specific Deployments

### Development

```bash
terraform workspace new dev
terraform apply -var="environment=dev"
```

### Staging

```bash
terraform workspace new staging
terraform apply -var="environment=staging"
```

### Production

```bash
terraform workspace new prod
terraform apply -var="environment=prod" -var="enable_waf=true"
```

## Custom Domain Setup

1. **Create ACM Certificate** in `eu-west-2` region:
```bash
aws acm request-certificate \
  --domain-name app.yourdomain.com \
  --validation-method DNS \
  --region eu-west-2
```

2. **Validate Certificate** via DNS

3. **Update terraform.tfvars**:
```hcl
domain_name         = "app.yourdomain.com"
acm_certificate_arn = "arn:aws:acm:eu-west-2:123456789012:certificate/..."
```

4. **Apply Terraform**:
```bash
terraform apply
```

5. **Create DNS Record** (Route 53 or your DNS provider):
```
Type: CNAME
Name: app.yourdomain.com
Value: <cloudfront_domain_name from output>
```

## Monitoring & Logs

### View Lambda Logs

```bash
aws logs tail /aws/lambda/eziso-prod-api --follow
```

### View API Gateway Logs

```bash
aws logs tail /aws/apigateway/eziso-prod --follow
```

### CloudWatch Dashboards

Access CloudWatch console to view:
- Lambda invocations
- API Gateway requests
- DynamoDB read/write units
- CloudFront requests

## Cost Optimization

### Pay-per-request DynamoDB
- No upfront costs
- Pay only for actual usage
- Automatic scaling

### Lambda Pricing
- 1M free requests/month
- $0.20 per 1M requests after

### CloudFront Pricing
- First 1TB free tier
- PriceClass_100 limits to North America & Europe

### Estimated Monthly Cost

**Small Usage** (< 10 companies, < 100 users):
- DynamoDB: ~$5-10
- Lambda: ~$5-15
- S3: ~$1-5
- CloudFront: ~$5-20
- **Total: ~$20-50/month**

**Medium Usage** (10-50 companies, 100-500 users):
- DynamoDB: ~$20-50
- Lambda: ~$15-40
- S3: ~$5-15
- CloudFront: ~$20-60
- **Total: ~$60-165/month**

## Backup & Disaster Recovery

### DynamoDB Point-in-Time Recovery
Enabled by default - provides continuous backups for 35 days.

### S3 Versioning
Enabled for all buckets - allows recovery of deleted/overwritten files.

### Terraform State
Store state in S3 with versioning and DynamoDB locking:

```hcl
terraform {
  backend "s3" {
    bucket         = "eziso-terraform-state"
    key            = "prod/terraform.tfstate"
    region         = "eu-west-2"
    encrypt        = true
    dynamodb_table = "eziso-terraform-locks"
  }
}
```

## Security

### Enabled by Default
- ✅ S3 encryption at rest (AES-256)
- ✅ DynamoDB encryption at rest
- ✅ HTTPS-only CloudFront
- ✅ S3 public access blocked
- ✅ IAM least privilege roles
- ✅ VPC endpoints (optional)

### Optional Enhancements
- AWS WAF (`enable_waf = true`)
- GuardDuty threat detection
- AWS Config compliance monitoring
- CloudTrail audit logging

## Troubleshooting

### Frontend not loading
1. Check S3 sync completed
2. Verify CloudFront invalidation
3. Check browser console for CORS errors

### API errors
1. Check Lambda logs
2. Verify DynamoDB tables created
3. Check API Gateway integration
4. Verify JWT_SECRET is set

### CORS issues
1. Update `allowed_cors_origins` in terraform.tfvars
2. Ensure API Gateway CORS is configured
3. Check CloudFront cache behavior

## Cleanup

To destroy all infrastructure:

```bash
# WARNING: This will delete ALL data
terraform destroy
```

## Support

For issues or questions:
1. Check CloudWatch logs
2. Review Terraform state
3. Consult AWS documentation
4. Contact your AWS support

## License

Proprietary - EZISO Application
