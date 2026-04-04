#!/bin/bash
# EZISO Frontend Deployment Script

set -e

echo "======================================"
echo "EZISO Frontend Deployment"
echo "======================================"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Configuration
ENVIRONMENT=${1:-prod}
CLIENT_DIR="$PROJECT_ROOT/client"
TERRAFORM_DIR="$PROJECT_ROOT/terraform"

echo -e "${YELLOW}Environment: $ENVIRONMENT${NC}"

# Check if terraform directory exists
if [ ! -d "$TERRAFORM_DIR" ]; then
    echo -e "${RED}Error: Terraform directory not found${NC}"
    exit 1
fi

# Get outputs from Terraform
cd "$TERRAFORM_DIR"

echo -e "\n${YELLOW}Getting infrastructure details from Terraform...${NC}"
BUCKET_NAME=$(terraform output -raw frontend_bucket_name 2>/dev/null)
DISTRIBUTION_ID=$(terraform output -raw cloudfront_distribution_id 2>/dev/null)
API_URL=$(terraform output -raw api_gateway_url 2>/dev/null)

if [ -z "$BUCKET_NAME" ] || [ -z "$DISTRIBUTION_ID" ]; then
    echo -e "${RED}Error: Could not get Terraform outputs. Has infrastructure been deployed?${NC}"
    exit 1
fi

echo -e "${GREEN}✓ S3 Bucket: $BUCKET_NAME${NC}"
echo -e "${GREEN}✓ CloudFront ID: $DISTRIBUTION_ID${NC}"
echo -e "${GREEN}✓ API URL: $API_URL${NC}"

# Build frontend
cd "$CLIENT_DIR"

echo -e "\n${YELLOW}Installing dependencies...${NC}"
npm install

echo -e "\n${YELLOW}Building frontend with API URL: $API_URL${NC}"
VITE_API_URL="$API_URL" npm run build

if [ ! -d "dist" ]; then
    echo -e "${RED}Error: Build failed - dist directory not found${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Build completed${NC}"

# Deploy to S3
echo -e "\n${YELLOW}Uploading to S3...${NC}"
aws s3 sync dist "s3://$BUCKET_NAME" \
    --delete \
    --cache-control "public,max-age=31536000,immutable" \
    --exclude "index.html" \
    --exclude "*.map"

# Upload index.html with no cache
aws s3 cp dist/index.html "s3://$BUCKET_NAME/index.html" \
    --cache-control "public,max-age=0,must-revalidate" \
    --content-type "text/html"

echo -e "${GREEN}✓ Uploaded to S3${NC}"

# Invalidate CloudFront cache
echo -e "\n${YELLOW}Invalidating CloudFront cache...${NC}"
INVALIDATION_ID=$(aws cloudfront create-invalidation \
    --distribution-id "$DISTRIBUTION_ID" \
    --paths "/*" \
    --query 'Invalidation.Id' \
    --output text)

echo -e "${GREEN}✓ Invalidation created: $INVALIDATION_ID${NC}"

# Get CloudFront URL
CLOUDFRONT_URL=$(terraform output -raw cloudfront_domain_name)

echo -e "\n${GREEN}======================================"
echo -e "Deployment Complete!"
echo -e "======================================${NC}"
echo -e "Frontend URL: ${GREEN}https://$CLOUDFRONT_URL${NC}"
echo -e "API URL: ${GREEN}$API_URL${NC}"
echo -e "\n${YELLOW}Note: CloudFront invalidation may take 5-10 minutes${NC}"
