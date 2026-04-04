# Application Deployment Module
# Automatically deploys frontend and backend on code changes

# Calculate hash of frontend source files
data "external" "frontend_hash" {
  program = ["bash", "-c", <<-EOF
    cd ${var.frontend_source_dir}
    HASH=$(find src public index.html package.json vite.config.js -type f -exec sha256sum {} \; 2>/dev/null | sort | sha256sum | cut -d' ' -f1)
    echo "{\"hash\":\"$HASH\"}"
  EOF
  ]
}

# Calculate hash of backend source files
data "external" "backend_hash" {
  program = ["bash", "-c", <<-EOF
    cd ${var.backend_source_dir}
    HASH=$(find . -type f -name "*.js" -not -path "*/node_modules/*" -exec sha256sum {} \; 2>/dev/null | sort | sha256sum | cut -d' ' -f1)
    echo "{\"hash\":\"$HASH\"}"
  EOF
  ]
}

# Frontend Build and Deployment
resource "null_resource" "frontend_deployment" {
  triggers = {
    source_hash         = data.external.frontend_hash.result.hash
    api_url             = var.api_gateway_url
    cloudfront_dist_id  = var.cloudfront_distribution_id
    frontend_bucket     = var.frontend_bucket_name
  }

  provisioner "local-exec" {
    command = <<-EOT
      set -e
      echo "================================================"
      echo "Deploying Frontend..."
      echo "================================================"

      cd ${var.frontend_source_dir}

      # Install dependencies
      echo "Installing dependencies..."
      npm install

      # Build frontend
      echo "Building frontend with API URL: ${var.api_gateway_url}/api"
      VITE_API_URL=${var.api_gateway_url}/api npm run build

      # Sync to S3
      echo "Uploading to S3 bucket: ${var.frontend_bucket_name}"
      aws s3 sync dist s3://${var.frontend_bucket_name} --delete \
        --region ${var.aws_region} \
        --cache-control "public,max-age=31536000,immutable" \
        --exclude "index.html"

      # Upload index.html separately with no-cache
      aws s3 cp dist/index.html s3://${var.frontend_bucket_name}/index.html \
        --region ${var.aws_region} \
        --cache-control "public,max-age=0,must-revalidate"

      # Invalidate CloudFront cache
      echo "Invalidating CloudFront cache..."
      aws cloudfront create-invalidation \
        --distribution-id ${var.cloudfront_distribution_id} \
        --paths "/*" \
        --no-cli-pager

      echo "================================================"
      echo "Frontend deployment complete!"
      echo "URL: https://${var.cloudfront_domain_name}"
      echo "================================================"
    EOT
  }

  depends_on = [
    var.cloudfront_distribution_id
  ]
}

# Backend Deployment
resource "null_resource" "backend_deployment" {
  triggers = {
    source_hash      = data.external.backend_hash.result.hash
    lambda_function  = var.lambda_function_name
  }

  provisioner "local-exec" {
    command = <<-EOT
      set -e
      echo "================================================"
      echo "Deploying Backend..."
      echo "================================================"

      # Create clean build directory
      BUILD_DIR="/tmp/lambda-build-${var.environment}"
      rm -rf $BUILD_DIR
      mkdir -p $BUILD_DIR

      # Copy application code
      echo "Copying application code..."
      cp -r ${var.backend_source_dir}/src $BUILD_DIR/
      cp ${var.backend_source_dir}/lambda.js $BUILD_DIR/
      cp ${var.backend_source_dir}/package.json $BUILD_DIR/
      cp ${var.backend_source_dir}/package-lock.json $BUILD_DIR/
      if [ -f "${var.backend_source_dir}/.env" ]; then
        cp ${var.backend_source_dir}/.env $BUILD_DIR/
      fi

      # Install production dependencies in build directory
      echo "Installing production dependencies..."
      cd $BUILD_DIR
      npm install --omit=dev --no-optional

      # Create optimized deployment package (exclude test files, docs, benchmarks)
      echo "Creating optimized Lambda deployment package..."
      zip -r /tmp/lambda-deployment-${var.environment}.zip . \
        -x "*/test/*" \
        -x "*/tests/*" \
        -x "*.test.js" \
        -x "*.spec.js" \
        -x "*/docs/*" \
        -x "*/benchmarks/*" \
        -x "*.md" \
        -x "LICENSE*" \
        -x "*/.github/*" \
        -x "*/examples/*" \
        -x "*/.eslintrc*" \
        -x "*/.prettierrc*" \
        -x "*/tsconfig.json" \
        -q

      PACKAGE_SIZE=$(ls -lh /tmp/lambda-deployment-${var.environment}.zip | awk '{print $5}')
      echo "Package size: $PACKAGE_SIZE"

      # Deploy to Lambda
      echo "Deploying to Lambda function: ${var.lambda_function_name}"
      aws lambda update-function-code \
        --function-name ${var.lambda_function_name} \
        --zip-file fileb:///tmp/lambda-deployment-${var.environment}.zip \
        --region ${var.aws_region} \
        --no-cli-pager

      # Wait for update to complete
      echo "Waiting for Lambda update to complete..."
      aws lambda wait function-updated \
        --function-name ${var.lambda_function_name} \
        --region ${var.aws_region}

      # Clean up
      echo "Cleaning up build artifacts..."
      rm -rf $BUILD_DIR
      rm -f /tmp/lambda-deployment-${var.environment}.zip

      echo "================================================"
      echo "Backend deployment complete!"
      echo "Lambda ARN: ${var.lambda_function_arn}"
      echo "================================================"
    EOT
  }

  depends_on = [
    var.lambda_function_name
  ]
}

# Output deployment status
output "frontend_deployment_id" {
  description = "Frontend deployment resource ID"
  value       = null_resource.frontend_deployment.id
}

output "backend_deployment_id" {
  description = "Backend deployment resource ID"
  value       = null_resource.backend_deployment.id
}

output "frontend_hash" {
  description = "Current hash of frontend source files"
  value       = data.external.frontend_hash.result.hash
}

output "backend_hash" {
  description = "Current hash of backend source files"
  value       = data.external.backend_hash.result.hash
}

output "deployment_info" {
  description = "Deployment information"
  value = <<-EOT
    ====================================================================
    Application Deployed Successfully!
    ====================================================================

    Frontend URL: https://${var.cloudfront_domain_name}
    API URL:      ${var.api_gateway_url}

    Frontend Hash: ${data.external.frontend_hash.result.hash}
    Backend Hash:  ${data.external.backend_hash.result.hash}

    ====================================================================
  EOT
}
