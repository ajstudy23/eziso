# EZISO Quick Deployment Reference

## One-Time Setup

```bash
# 1. Configure AWS
aws configure

# 2. Generate JWT Secret
openssl rand -base64 32

# 3. Setup Terraform
cd terraform
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your JWT secret
vi terraform.tfvars

# 4. Deploy Infrastructure (10-15 min)
terraform init
terraform apply
```

## Deploy Application

```bash
# Frontend
./scripts/deploy-frontend.sh

# Backend
./scripts/deploy-backend.sh
```

## Useful Commands

```bash
# Get Application URL
cd terraform && terraform output cloudfront_domain_name

# Get API URL
terraform output api_gateway_url

# View Lambda Logs
aws logs tail /aws/lambda/eziso-prod-api --follow

# Invalidate CloudFront Cache
aws cloudfront create-invalidation --distribution-id $(terraform output -raw cloudfront_distribution_id) --paths "/*"

# Update Lambda
cd ../server
zip -r function.zip . -x "*.git*"
aws lambda update-function-code --function-name $(cd ../terraform && terraform output -raw lambda_function_name) --zip-file fileb://function.zip

# List DynamoDB Tables
aws dynamodb list-tables | grep eziso

# Check Infrastructure Status
terraform state list
terraform show

# Destroy Everything (WARNING: Deletes all data!)
terraform destroy
```

## Directory Structure

```
EZISO_App/
├── client/              # React frontend
├── server/              # Node.js Lambda backend
├── terraform/           # Infrastructure as Code
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   └── modules/         # Reusable modules
│       ├── dynamodb/
│       ├── s3/
│       ├── lambda/
│       ├── api_gateway/
│       ├── cloudfront/
│       └── iam/
└── scripts/             # Deployment scripts
    ├── deploy-frontend.sh
    └── deploy-backend.sh
```

## URLs After Deployment

```bash
# Get all URLs
cd terraform
terraform output
```

## Environment Variables

### Frontend Build (.env)
```bash
VITE_API_URL=<API Gateway URL from terraform output>
```

### Lambda (Set by Terraform)
```bash
NODE_ENV=prod
JWT_SECRET=<your-secret>
FILE_STORAGE_BUCKET=<S3 bucket name>
DYNAMODB_TABLE_PREFIX=eziso-prod
```

## Cost Monitoring

```bash
# Current month costs
aws ce get-cost-and-usage \
  --time-period Start=$(date +%Y-%m-01),End=$(date +%Y-%m-%d) \
  --granularity DAILY \
  --metrics UnblendedCost

# Estimated monthly (small usage)
# - DynamoDB: $5-10
# - Lambda: $5-15
# - S3: $1-5
# - CloudFront: $5-20
# Total: ~$20-50/month
```

## Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| Frontend white screen | Check CloudFront, invalidate cache |
| API 500 errors | Check Lambda logs |
| CORS errors | Update `allowed_cors_origins` in terraform.tfvars |
| DynamoDB errors | Verify tables exist, check IAM permissions |
| Old version showing | Invalidate CloudFront cache, hard refresh browser |

## Emergency Rollback

```bash
# Frontend
git checkout previous-commit
./scripts/deploy-frontend.sh

# Backend
git checkout previous-commit
./scripts/deploy-backend.sh

# Infrastructure
cd terraform
terraform apply -var-file=previous.tfvars
```

## Backup

```bash
# DynamoDB export
aws dynamodb scan --table-name eziso-prod-companies > backup.json

# S3 download
aws s3 sync s3://eziso-prod-files ./backup/

# Terraform state
cd terraform
terraform state pull > state-backup.json
```
