# Lambda Functions for EZISO API

# IAM role for Lambda execution
resource "aws_iam_role" "lambda_execution" {
  name = "${var.app_name}-${var.environment}-lambda-execution"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "lambda.amazonaws.com"
        }
      }
    ]
  })

  tags = {
    Name = "${var.app_name}-lambda-execution-role"
  }
}

# Attach basic Lambda execution policy
resource "aws_iam_role_policy_attachment" "lambda_basic" {
  role       = aws_iam_role.lambda_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

# DynamoDB access policy
resource "aws_iam_role_policy" "lambda_dynamodb" {
  name = "${var.app_name}-${var.environment}-lambda-dynamodb"
  role = aws_iam_role.lambda_execution.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "dynamodb:GetItem",
          "dynamodb:PutItem",
          "dynamodb:UpdateItem",
          "dynamodb:DeleteItem",
          "dynamodb:Query",
          "dynamodb:Scan",
          "dynamodb:BatchGetItem",
          "dynamodb:BatchWriteItem"
        ]
        Resource = [
          "arn:aws:dynamodb:*:*:table/${var.app_name}-${var.environment}-*"
        ]
      },
      {
        Effect = "Allow"
        Action = [
          "dynamodb:Query",
          "dynamodb:Scan"
        ]
        Resource = [
          "arn:aws:dynamodb:*:*:table/${var.app_name}-${var.environment}-*/index/*"
        ]
      }
    ]
  })
}

# S3 access policy for file storage
resource "aws_iam_role_policy" "lambda_s3" {
  name = "${var.app_name}-${var.environment}-lambda-s3"
  role = aws_iam_role.lambda_execution.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:PutObject",
          "s3:DeleteObject",
          "s3:ListBucket"
        ]
        Resource = [
          "arn:aws:s3:::${var.file_storage_bucket}",
          "arn:aws:s3:::${var.file_storage_bucket}/*"
        ]
      }
    ]
  })
}

# Lambda function
resource "aws_lambda_function" "api" {
  filename         = "${path.module}/function.zip"
  function_name    = "${var.app_name}-${var.environment}-api"
  role            = aws_iam_role.lambda_execution.arn
  handler         = "lambda.handler"
  source_code_hash = fileexists("${path.module}/function.zip") ? filebase64sha256("${path.module}/function.zip") : null
  runtime         = "nodejs20.x"
  timeout         = 30
  memory_size     = 512

  environment {
    variables = {
      NODE_ENV             = var.environment
      JWT_SECRET           = var.jwt_secret
      FILE_STORAGE_BUCKET  = var.file_storage_bucket
      DYNAMODB_TABLE_PREFIX = "${var.app_name}-${var.environment}"
    }
  }

  tags = {
    Name = "${var.app_name}-api-lambda"
  }
}

# CloudWatch Log Group
resource "aws_cloudwatch_log_group" "lambda" {
  name              = "/aws/lambda/${aws_lambda_function.api.function_name}"
  retention_in_days = 3  # Reduced to 3 days for cost optimization

  tags = {
    Name = "${var.app_name}-lambda-logs"
  }
}

# Lambda function URL (optional - for direct invocation)
resource "aws_lambda_function_url" "api" {
  function_name      = aws_lambda_function.api.function_name
  authorization_type = "NONE"

  cors {
    allow_credentials = true
    allow_origins     = ["*"]
    allow_methods     = ["*"]
    allow_headers     = ["*"]
    max_age           = 86400
  }
}
