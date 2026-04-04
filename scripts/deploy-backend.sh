#!/bin/bash
# EZISO Backend (Lambda) Deployment Script

set -e

echo "======================================"
echo "EZISO Backend Deployment"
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
SERVER_DIR="$PROJECT_ROOT/server"
TERRAFORM_DIR="$PROJECT_ROOT/terraform"

echo -e "${YELLOW}Environment: $ENVIRONMENT${NC}"

# Check if server directory exists
if [ ! -d "$SERVER_DIR" ]; then
    echo -e "${RED}Error: Server directory not found${NC}"
    exit 1
fi

# Get Lambda function name from Terraform
cd "$TERRAFORM_DIR"

echo -e "\n${YELLOW}Getting Lambda function name from Terraform...${NC}"
FUNCTION_NAME=$(terraform output -raw lambda_function_name 2>/dev/null)

if [ -z "$FUNCTION_NAME" ]; then
    echo -e "${RED}Error: Could not get Lambda function name. Has infrastructure been deployed?${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Lambda function: $FUNCTION_NAME${NC}"

# Package Lambda function
cd "$SERVER_DIR"

echo -e "\n${YELLOW}Installing production dependencies...${NC}"
npm install --production

echo -e "\n${YELLOW}Creating deployment package...${NC}"
zip -r function.zip . \
    -x "*.git*" \
    -x "node_modules/.cache/*" \
    -x "*.test.js" \
    -x "*.spec.js" \
    -x "test/*" \
    -x "tests/*" \
    -x "*.md" \
    -x ".env*"

if [ ! -f "function.zip" ]; then
    echo -e "${RED}Error: Failed to create deployment package${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Package created ($(du -h function.zip | cut -f1))${NC}"

# Deploy to Lambda
echo -e "\n${YELLOW}Deploying to Lambda...${NC}"
aws lambda update-function-code \
    --function-name "$FUNCTION_NAME" \
    --zip-file fileb://function.zip \
    --output json > /dev/null

echo -e "${GREEN}✓ Lambda function updated${NC}"

# Wait for update to complete
echo -e "\n${YELLOW}Waiting for Lambda to be ready...${NC}"
aws lambda wait function-updated \
    --function-name "$FUNCTION_NAME"

echo -e "${GREEN}✓ Lambda function is ready${NC}"

# Cleanup
rm function.zip
echo -e "${GREEN}✓ Cleaned up deployment package${NC}"

# Get function info
echo -e "\n${YELLOW}Getting function information...${NC}"
FUNCTION_INFO=$(aws lambda get-function \
    --function-name "$FUNCTION_NAME" \
    --query 'Configuration.[Runtime,MemorySize,Timeout,LastModified]' \
    --output text)

echo -e "\n${GREEN}======================================"
echo -e "Deployment Complete!"
echo -e "======================================${NC}"
echo -e "Function: ${GREEN}$FUNCTION_NAME${NC}"
echo -e "Runtime: ${GREEN}$(echo $FUNCTION_INFO | awk '{print $1}')${NC}"
echo -e "Memory: ${GREEN}$(echo $FUNCTION_INFO | awk '{print $2}') MB${NC}"
echo -e "Timeout: ${GREEN}$(echo $FUNCTION_INFO | awk '{print $3}') seconds${NC}"
echo -e "Updated: ${GREEN}$(echo $FUNCTION_INFO | awk '{print $4}')${NC}"
