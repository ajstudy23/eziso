# CloudFront Distribution for EZISO Frontend

locals {
  s3_origin_id  = "S3-${var.frontend_bucket_id}"
  api_origin_id = "API-Gateway"
}

resource "aws_cloudfront_distribution" "main" {
  enabled             = true
  is_ipv6_enabled     = true
  comment             = "EZISO ${var.environment} distribution"
  default_root_object = "index.html"
  price_class         = "PriceClass_100"

  # S3 origin for frontend
  origin {
    domain_name              = var.frontend_bucket_regional_domain_name
    origin_id                = local.s3_origin_id
    origin_access_control_id = var.enable_oac ? aws_cloudfront_origin_access_control.main[0].id : null
  }

  # API Gateway origin
  origin {
    domain_name = replace(var.api_gateway_url, "/^https?://([^/]*).*/", "$1")
    origin_id   = local.api_origin_id
    origin_path = "/prod"

    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  # Default cache behavior (frontend)
  default_cache_behavior {
    allowed_methods  = ["GET", "HEAD", "OPTIONS"]
    cached_methods   = ["GET", "HEAD", "OPTIONS"]
    target_origin_id = local.s3_origin_id

    forwarded_values {
      query_string = false
      cookies {
        forward = "none"
      }
    }

    viewer_protocol_policy     = "redirect-to-https"
    min_ttl                    = 0
    default_ttl                = 3600   # 1 hour
    max_ttl                    = 86400  # 24 hours
    compress                   = true
    response_headers_policy_id = aws_cloudfront_response_headers_policy.security_headers.id
  }

  # API cache behavior
  ordered_cache_behavior {
    path_pattern     = "/api/*"
    allowed_methods  = ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"]
    cached_methods   = ["GET", "HEAD", "OPTIONS"]
    target_origin_id = local.api_origin_id

    forwarded_values {
      query_string = true
      headers      = ["Authorization", "Accept", "Content-Type"]
      cookies {
        forward = "all"
      }
    }

    viewer_protocol_policy = "https-only"
    min_ttl                = 0
    default_ttl            = 0
    max_ttl                = 0
    compress               = true
  }

  # Custom error responses for SPA routing
  custom_error_response {
    error_code         = 403
    response_code      = 200
    response_page_path = "/index.html"
  }

  custom_error_response {
    error_code         = 404
    response_code      = 200
    response_page_path = "/index.html"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  # SSL/TLS configuration
  viewer_certificate {
    cloudfront_default_certificate = var.acm_certificate_arn == "" ? true : false
    acm_certificate_arn           = var.acm_certificate_arn != "" ? var.acm_certificate_arn : null
    ssl_support_method            = var.acm_certificate_arn != "" ? "sni-only" : null
    minimum_protocol_version      = "TLSv1.2_2021"
  }

  # Custom domain aliases
  aliases = var.domain_name != "" ? [var.domain_name] : []

  # WAF association
  web_acl_id = var.enable_waf ? aws_wafv2_web_acl.main[0].arn : null

  tags = {
    Name = "${var.app_name}-cloudfront"
  }
}

# Origin Access Control
resource "aws_cloudfront_origin_access_control" "main" {
  count                             = var.enable_oac ? 1 : 0
  name                              = "${var.app_name}-${var.environment}-oac"
  description                       = "OAC for ${var.app_name} frontend"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# WAF Web ACL (optional) - Enhanced DDoS and Cost Protection
resource "aws_wafv2_web_acl" "main" {
  count       = var.enable_waf ? 1 : 0
  name        = "${var.app_name}-${var.environment}-waf"
  description = "Enhanced WAF rules for DDoS protection and cost control"
  scope       = "CLOUDFRONT"

  default_action {
    allow {}
  }

  # Rule 1: Aggressive rate limiting per IP (prevents DDoS and bill shock)
  rule {
    name     = "RateLimitPerIP"
    priority = 1

    action {
      block {
        custom_response {
          response_code = 429
          custom_response_body_key = "rate_limit_response"
        }
      }
    }

    statement {
      rate_based_statement {
        limit              = 1000  # 1000 requests per 5 minutes per IP
        aggregate_key_type = "IP"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "RateLimitPerIP"
      sampled_requests_enabled  = true
    }
  }

  # Rule 2: More aggressive rate limiting for login/registration endpoints
  rule {
    name     = "AuthEndpointsRateLimit"
    priority = 2

    action {
      block {
        custom_response {
          response_code = 429
          custom_response_body_key = "rate_limit_response"
        }
      }
    }

    statement {
      rate_based_statement {
        limit              = 100  # 100 requests per 5 minutes per IP
        aggregate_key_type = "IP"

        scope_down_statement {
          or_statement {
            statement {
              byte_match_statement {
                search_string         = "/api/v1/auth/login"
                positional_constraint = "CONTAINS"
                field_to_match {
                  uri_path {}
                }
                text_transformation {
                  priority = 0
                  type     = "LOWERCASE"
                }
              }
            }
            statement {
              byte_match_statement {
                search_string         = "/api/v1/auth/register"
                positional_constraint = "CONTAINS"
                field_to_match {
                  uri_path {}
                }
                text_transformation {
                  priority = 0
                  type     = "LOWERCASE"
                }
              }
            }
          }
        }
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "AuthEndpointsRateLimit"
      sampled_requests_enabled  = true
    }
  }

  # Rule 3: AWS Managed Rules - Common Rule Set (protects against OWASP Top 10)
  rule {
    name     = "AWSManagedRulesCommonRuleSet"
    priority = 3

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesCommonRuleSet"
        vendor_name = "AWS"

        # Exclude specific rules if they cause false positives
        # excluded_rule {
        #   name = "SizeRestrictions_BODY"
        # }
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "AWSManagedRulesCommonRuleSet"
      sampled_requests_enabled  = true
    }
  }

  # Rule 4: AWS Managed Rules - Known Bad Inputs
  rule {
    name     = "AWSManagedRulesKnownBadInputsRuleSet"
    priority = 4

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesKnownBadInputsRuleSet"
        vendor_name = "AWS"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "AWSManagedRulesKnownBadInputs"
      sampled_requests_enabled  = true
    }
  }

  # Rule 5: AWS Managed Rules - SQL Injection Protection
  rule {
    name     = "AWSManagedRulesSQLiRuleSet"
    priority = 5

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesSQLiRuleSet"
        vendor_name = "AWS"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "AWSManagedRulesSQLi"
      sampled_requests_enabled  = true
    }
  }

  # Rule 6: Block requests with suspiciously large bodies (cost protection)
  rule {
    name     = "BlockLargeRequestBodies"
    priority = 6

    action {
      block {}
    }

    statement {
      size_constraint_statement {
        comparison_operator = "GT"
        size                = 52428800  # 50 MB
        field_to_match {
          body {
            oversize_handling = "CONTINUE"
          }
        }
        text_transformation {
          priority = 0
          type     = "NONE"
        }
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "BlockLargeRequestBodies"
      sampled_requests_enabled  = true
    }
  }

  # Rule 7: Block requests without User-Agent (likely bots)
  rule {
    name     = "BlockMissingUserAgent"
    priority = 7

    action {
      block {}
    }

    statement {
      not_statement {
        statement {
          byte_match_statement {
            search_string         = "*"
            positional_constraint = "CONTAINS"
            field_to_match {
              single_header {
                name = "user-agent"
              }
            }
            text_transformation {
              priority = 0
              type     = "NONE"
            }
          }
        }
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "BlockMissingUserAgent"
      sampled_requests_enabled  = true
    }
  }

  # Rule 8: Geo-blocking (optional - block specific countries)
  # Uncomment and customize if needed
  # rule {
  #   name     = "GeoBlockRule"
  #   priority = 8

  #   action {
  #     block {}
  #   }

  #   statement {
  #     geo_match_statement {
  #       country_codes = ["CN", "RU", "KP"]  # Example: Block China, Russia, North Korea
  #     }
  #   }

  #   visibility_config {
  #     cloudwatch_metrics_enabled = true
  #     metric_name               = "GeoBlockRule"
  #     sampled_requests_enabled  = true
  #   }
  # }

  # Custom response bodies
  custom_response_body {
    key          = "rate_limit_response"
    content      = jsonencode({
      message = "Too many requests. Please try again later."
      code    = "RATE_LIMIT_EXCEEDED"
    })
    content_type = "APPLICATION_JSON"
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name               = "${var.app_name}-waf"
    sampled_requests_enabled  = true
  }

  tags = {
    Name        = "${var.app_name}-waf"
    Environment = var.environment
    Purpose     = "DDoS and Cost Protection"
  }
}

# CloudFront Response Headers Policy - Security Headers
resource "aws_cloudfront_response_headers_policy" "security_headers" {
  name    = "${var.app_name}-${var.environment}-security-headers"
  comment = "Security headers for EZISO application"

  security_headers_config {
    # Strict Transport Security - Force HTTPS for 1 year
    strict_transport_security {
      access_control_max_age_sec = 31536000
      include_subdomains         = true
      preload                    = true
      override                   = true
    }

    # Content Type Options - Prevent MIME sniffing
    content_type_options {
      override = true
    }

    # XSS Protection
    xss_protection {
      mode_block = true
      protection = true
      override   = true
    }

    # Frame Options - Prevent clickjacking
    frame_options {
      frame_option = "DENY"
      override     = true
    }

    # Referrer Policy - Control referrer information
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }

    # Content Security Policy - Prevent XSS and data injection attacks
    content_security_policy {
      content_security_policy = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://*.execute-api.eu-west-2.amazonaws.com https://*.cloudfront.net; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
      override                = true
    }
  }

  # CORS configuration
  cors_config {
    access_control_allow_origins {
      items = ["*"]
    }
    access_control_allow_headers {
      items = ["*"]
    }
    access_control_allow_methods {
      items = ["GET", "HEAD", "OPTIONS"]
    }
    access_control_allow_credentials = false
    origin_override                  = false
  }

  # Custom headers (non-security headers only)
  custom_headers_config {
    items {
      header   = "X-Application"
      value    = "EZISO-QMS"
      override = true
    }
    items {
      header   = "Permissions-Policy"
      value    = "geolocation=(), microphone=(), camera=()"
      override = true
    }
  }
}

# S3 bucket policy update to allow CloudFront OAC
resource "aws_s3_bucket_policy" "cloudfront_oac" {
  bucket = var.frontend_bucket_id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "AllowCloudFrontServicePrincipal"
        Effect = "Allow"
        Principal = {
          Service = "cloudfront.amazonaws.com"
        }
        Action   = "s3:GetObject"
        Resource = "${var.frontend_bucket_arn}/*"
        Condition = {
          StringEquals = {
            "AWS:SourceArn" = aws_cloudfront_distribution.main.arn
          }
        }
      }
    ]
  })
}
