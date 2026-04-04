# EZISO AWS Deployment Guide

Complete guide for deploying the EZISO ISO 9001:2015 QMS application to AWS using serverless architecture.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Architecture Overview](#architecture-overview)
3. [Initial Setup](#initial-setup)
4. [Infrastructure Deployment](#infrastructure-deployment)
5. [Application Deployment](#application-deployment)
6. [Post-Deployment](#post-deployment)
7. [Monitoring & Maintenance](#monitoring--maintenance)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Tools

```bash
# Check versions
terraform --version   # >= 1.0
aws --version         # >= 2.0
node --version        # >= 20.0
npm --version         # >= 10.0
```

### AWS Account Setup

1. **Create AWS Account** (if needed)
2. **Configure AWS CLI**:
```bash
aws configure
# Enter AWS Access Key ID
# Enter AWS Secret Access Key
# Default region: eu-west-2
# Default output format: json
```

3. **Verify AWS credentials**:
```bash
aws sts get-caller-identity
```

## Architecture Overview

```
Internet → CloudFront → S3 (Frontend) + API Gateway → Lambda → DynamoDB + S3 (Files)
```

**Components:**
- **CloudFront**: Global CDN with SSL/TLS
- **S3**: Frontend hosting + file storage
- **API Gateway**: HTTP API endpoints
- **Lambda**: Node.js 20 serverless functions
- **DynamoDB**: NoSQL database (12+ tables)
- **IAM**: Security roles and policies

**Cost Estimate:** $20-50/month for small usage (< 10 companies)

## Initial Setup

### 1. Clone and Navigate

```bash
cd /path/to/EZISO_App
```

### 2. Configure Terraform Variables

```bash
cd terraform

# Copy example variables
cp terraform.tfvars.example terraform.tfvars

# Generate JWT secret
openssl rand -base64 32

# Edit configuration
vi terraform.tfvars
```

**Required settings in `terraform.tfvars`:**

```hcl
# REQUIRED
jwt_secret = "your-generated-secret-from-above"

# OPTIONAL
environment = "prod"
aws_region  = "eu-west-2"

# For custom domain (optional)
domain_name         = "app.yourdomain.com"
acm_certificate_arn = "arn:aws:acm:eu-west-2:ACCOUNT_ID:certificate/CERT_ID"
```

### 3. Review Configuration

```bash
# Check Terraform configuration
terraform fmt
terraform validate
```

## Infrastructure Deployment

### Step 1: Initialize Terraform

```bash
cd terraform
terraform init
```

This will:
- Download AWS provider plugins
- Initialize backend (local by default)
- Prepare modules

### Step 2: Review Infrastructure Plan

```bash
terraform plan
```

Review the output carefully. You should see approximately **60-70 resources** to be created:
- 12 DynamoDB tables
- 3 S3 buckets
- 1 Lambda function
- 1 API Gateway
- 1 CloudFront distribution
- IAM roles and policies
- CloudWatch log groups

### Step 3: Deploy Infrastructure

```bash
terraform apply
```

Type `yes` to confirm.

**Duration:** 10-15 minutes (CloudFront takes ~10 min to deploy)

### Step 4: Save Outputs

```bash
# Save all outputs
terraform output > ../deployment-outputs.txt

# Individual outputs
terraform output cloudfront_domain_name
terraform output api_gateway_url
terraform output frontend_bucket_name
```

## Application Deployment

### Method 1: Automated Scripts (Recommended)

#### Deploy Frontend

```bash
cd ..
./scripts/deploy-frontend.sh
```

This script will:
1. Build React application with correct API URL
2. Upload to S3 bucket
3. Invalidate CloudFront cache
4. Display deployment URLs

#### Deploy Backend

```bash
./scripts/deploy-backend.sh
```

This script will:
1. Install production dependencies
2. Create Lambda deployment package
3. Upload to Lambda function
4. Verify deployment

### Method 2: Manual Deployment

#### Frontend Manual Deploy

```bash
# 1. Build frontend
cd client
npm install
VITE_API_URL=$(cd ../terraform && terraform output -raw api_gateway_url) npm run build

# 2. Deploy to S3
BUCKET=$(cd ../terraform && terraform output -raw frontend_bucket_name)
aws s3 sync dist s3://$BUCKET --delete

# 3. Invalidate CloudFront
DIST_ID=$(cd ../terraform && terraform output -raw cloudfront_distribution_id)
aws cloudfront create-invalidation --distribution-id $DIST_ID --paths "/*"
```

#### Backend Manual Deploy

```bash
# 1. Package Lambda
cd server
npm install --production
zip -r function.zip . -x "*.git*" "node_modules/.cache/*"

# 2. Deploy
FUNCTION=$(cd ../terraform && terraform output -raw lambda_function_name)
aws lambda update-function-code --function-name $FUNCTION --zip-file fileb://function.zip

# 3. Cleanup
rm function.zip
```

## Post-Deployment

### 1. Verify Deployment

```bash
# Get application URL
cd terraform
terraform output cloudfront_domain_name

# Test API
curl $(terraform output -raw api_gateway_url)/health
```

### 2. Access Application

```bash
# Get CloudFront URL
CLOUDFRONT_URL=$(cd terraform && terraform output -raw cloudfront_domain_name)
echo "Application URL: https://$CLOUDFRONT_URL"
```

Open the URL in your browser.

### 3. Create First Admin User

The application will prompt you to create the first admin user on first visit.

### 4. Custom Domain (Optional)

If you set up a custom domain:

1. **Verify CloudFront deployment**:
```bash
cd terraform
terraform output cloudfront_domain_name
```

2. **Create DNS record** in your DNS provider:
   - Type: CNAME
   - Name: app (or your subdomain)
   - Value: `<cloudfront_domain_name from output>`
   - TTL: 300

3. **Verify DNS propagation**:
```bash
dig app.yourdomain.com
nslookup app.yourdomain.com
```

4. **Test HTTPS**:
```bash
curl -I https://app.yourdomain.com
```

## Monitoring & Maintenance

### CloudWatch Logs

```bash
# Lambda logs
aws logs tail /aws/lambda/eziso-prod-api --follow

# API Gateway logs
aws logs tail /aws/apigateway/eziso-prod --follow
```

### CloudWatch Metrics

View in AWS Console:
- Lambda: Invocations, Duration, Errors
- DynamoDB: Read/Write capacity, Throttles
- CloudFront: Requests, Data transfer
- S3: Storage, Requests

### Costs

```bash
# View current month costs
aws ce get-cost-and-usage \
  --time-period Start=2025-01-01,End=2025-01-31 \
  --granularity MONTHLY \
  --metrics UnblendedCost \
  --group-by Type=SERVICE
```

### Backups

**DynamoDB:** Point-in-time recovery enabled (automatic 35-day backups)
**S3:** Versioning enabled (can recover deleted files)

### Updates

#### Update Frontend

```bash
./scripts/deploy-frontend.sh
```

#### Update Backend

```bash
./scripts/deploy-backend.sh
```

#### Update Infrastructure

```bash
cd terraform
terraform plan
terraform apply
```

## Troubleshooting

### Frontend Issues

**Problem:** White screen / blank page

**Solution:**
```bash
# Check browser console for errors
# Verify API URL in build
cd client
cat dist/assets/*.js | grep api

# Rebuild with correct API URL
VITE_API_URL=$(cd ../terraform && terraform output -raw api_gateway_url) npm run build
./scripts/deploy-frontend.sh
```

**Problem:** CORS errors

**Solution:**
```bash
# Update terraform.tfvars
allowed_cors_origins = ["https://yourdomain.com"]

# Apply changes
cd terraform
terraform apply
```

### Backend Issues

**Problem:** Lambda errors / 500 responses

**Solution:**
```bash
# Check Lambda logs
aws logs tail /aws/lambda/eziso-prod-api --follow

# Verify environment variables
aws lambda get-function-configuration --function-name eziso-prod-api

# Re-deploy Lambda
./scripts/deploy-backend.sh
```

**Problem:** DynamoDB access errors

**Solution:**
```bash
# Verify tables exist
aws dynamodb list-tables

# Check IAM permissions
aws lambda get-function --function-name eziso-prod-api | grep Role
```

### Database Issues

**Problem:** Data not persisting

**Solution:**
```bash
# Verify DynamoDB tables
aws dynamodb list-tables | grep eziso

# Check table status
aws dynamodb describe-table --table-name eziso-prod-companies
```

### CloudFront Issues

**Problem:** Old version still showing

**Solution:**
```bash
# Create invalidation
DIST_ID=$(cd terraform && terraform output -raw cloudfront_distribution_id)
aws cloudfront create-invalidation --distribution-id $DIST_ID --paths "/*"

# Clear browser cache
# Ctrl+Shift+R (hard refresh)
```

**Problem:** SSL/TLS errors

**Solution:**
```bash
# Verify ACM certificate
aws acm list-certificates --region eu-west-2

# Check CloudFront distribution
aws cloudfront get-distribution --id $DIST_ID
```

## Disaster Recovery

### Backup Current State

```bash
# Export DynamoDB data
aws dynamodb scan --table-name eziso-prod-companies > backup-companies.json

# Download S3 files
aws s3 sync s3://eziso-prod-files ./backup-files/

# Export Terraform state
cd terraform
terraform state pull > terraform-state-backup.json
```

### Restore from Backup

```bash
# Restore DynamoDB data
aws dynamodb put-item --table-name eziso-prod-companies --item file://backup-item.json

# Restore S3 files
aws s3 sync ./backup-files/ s3://eziso-prod-files
```

## Cleanup / Destroy

⚠️ **WARNING:** This will permanently delete all data!

```bash
# Destroy all infrastructure
cd terraform
terraform destroy

# Confirm by typing 'yes'
```

This will:
- Delete all DynamoDB tables (all data lost)
- Delete all S3 buckets (all files lost)
- Delete Lambda function
- Delete CloudFront distribution
- Delete all IAM roles

## Support

### AWS Support

- Documentation: https://docs.aws.amazon.com
- Forums: https://forums.aws.amazon.com
- Support: https://console.aws.amazon.com/support

### Terraform Support

- Documentation: https://www.terraform.io/docs
- Community: https://discuss.hashicorp.com

## Next Steps

1. ✅ Deploy infrastructure
2. ✅ Deploy application
3. ✅ Create admin user
4. ⬜ Configure company settings
5. ⬜ Add users
6. ⬜ Import existing data (if migrating)
7. ⬜ Set up monitoring alerts
8. ⬜ Configure backup policies
9. ⬜ Train users
10. ⬜ Go live!

## Checklist

- [ ] AWS credentials configured
- [ ] Terraform installed and initialized
- [ ] JWT secret generated and set
- [ ] Infrastructure deployed successfully
- [ ] Frontend deployed and accessible
- [ ] Backend deployed and responding
- [ ] First admin user created
- [ ] Custom domain configured (if applicable)
- [ ] Monitoring set up
- [ ] Backups verified
- [ ] Team trained on deployment process
- [ ] Documentation reviewed

---

**Deployment Date:** _______________
**Deployed By:** _______________
**Environment:** Production
**Status:** ⬜ Success  ⬜ Needs Review
