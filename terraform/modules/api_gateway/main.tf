# API Gateway HTTP API for EZISO

resource "aws_apigatewayv2_api" "main" {
  name          = "${var.app_name}-${var.environment}-api"
  protocol_type = "HTTP"
  description   = "EZISO ISO 9001:2015 QMS API"

  cors_configuration {
    allow_origins = [
      "https://dkokpj3d1v5em.cloudfront.net",  # CloudFront distribution
      "http://localhost:5173",                  # Vite dev server
      "http://localhost:3000"                   # Alt dev port
    ]
    allow_methods = ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH", "HEAD"]
    allow_headers = ["content-type", "authorization", "x-requested-with", "x-amz-date", "x-api-key", "x-amz-security-token", "accept"]
    expose_headers = ["*"]
    allow_credentials = true
    max_age = 86400
  }

  tags = {
    Name = "${var.app_name}-api-gateway"
  }
}

# Lambda integration
resource "aws_apigatewayv2_integration" "lambda" {
  api_id           = aws_apigatewayv2_api.main.id
  integration_type = "AWS_PROXY"

  integration_method = "POST"
  integration_uri    = var.lambda_invoke_arn
  payload_format_version = "2.0"
}

# Catch-all route
resource "aws_apigatewayv2_route" "default" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "$default"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

# Stage with throttling
resource "aws_apigatewayv2_stage" "main" {
  api_id      = aws_apigatewayv2_api.main.id
  name        = var.environment
  auto_deploy = true

  # Throttling settings - protect against abuse and high costs
  default_route_settings {
    throttling_burst_limit = var.throttle_burst_limit  # Maximum concurrent requests
    throttling_rate_limit  = var.throttle_rate_limit   # Requests per second
  }

  access_log_settings {
    destination_arn = aws_cloudwatch_log_group.api_gateway.arn
    format = jsonencode({
      requestId      = "$context.requestId"
      ip             = "$context.identity.sourceIp"
      requestTime    = "$context.requestTime"
      httpMethod     = "$context.httpMethod"
      routeKey       = "$context.routeKey"
      status         = "$context.status"
      protocol       = "$context.protocol"
      responseLength = "$context.responseLength"
      errorMessage   = "$context.error.message"
      errorType      = "$context.error.messageString"
    })
  }

  tags = {
    Name = "${var.app_name}-api-stage"
  }
}

# CloudWatch Log Group for API Gateway
resource "aws_cloudwatch_log_group" "api_gateway" {
  name              = "/aws/apigateway/${var.app_name}-${var.environment}"
  retention_in_days = 3  # Reduced to 3 days for cost optimization

  tags = {
    Name = "${var.app_name}-api-gateway-logs"
  }
}

# Lambda permission for API Gateway
resource "aws_lambda_permission" "api_gateway" {
  statement_id  = "AllowExecutionFromAPIGateway"
  action        = "lambda:InvokeFunction"
  function_name = var.lambda_function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.main.execution_arn}/*/*"
}
