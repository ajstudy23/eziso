# EZISO Security Improvements - AWS Infrastructure

## Overview

This document outlines the comprehensive security controls implemented in the EZISO AWS infrastructure to protect against DDoS attacks, abuse, and unexpected AWS bills. All improvements focus on **FREE** or **low-cost** security controls.

---

## 🎯 Security Objectives

1. **DDoS Protection** - Prevent distributed denial-of-service attacks
2. **Cost Control** - Avoid unexpected AWS bills from abuse/attacks
3. **Data Security** - Protect sensitive ISO 9001:2015 QMS data
4. **Compliance** - Follow AWS security best practices
5. **Zero/Low Cost** - Implement security without adding significant costs

---

## ✅ Implemented Security Controls (FREE)

### 1. API Gateway Throttling ⭐ **MOST IMPORTANT - FREE**

**File:** `terraform/modules/api_gateway/main.tf`

**Configuration:**
```hcl
default_route_settings {
  throttling_burst_limit = 1000  # Maximum concurrent requests
  throttling_rate_limit  = 500   # Requests per second
}
```

**Protection:**
- ✅ Prevents API abuse and DDoS attacks
- ✅ Limits sudden traffic spikes
- ✅ Protects Lambda from overwhelming invocations
- ✅ **100% FREE** - Built into API Gateway at no extra cost

**Cost Impact:** **$0** - No additional charges

**How it works:**
- If a client exceeds 500 requests/second, API Gateway returns HTTP 429 (Too Many Requests)
- Maximum burst of 1000 concurrent requests allowed
- Protects against both malicious attacks and programming errors (infinite loops)

---

### 2. CloudFront Security Headers ⭐ **FREE**

**File:** `terraform/modules/cloudfront/main.tf`

**Headers Added:**
```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Content-Security-Policy: [Comprehensive CSP]
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
```

**Protection:**
- ✅ Prevents clickjacking attacks
- ✅ Blocks XSS (Cross-Site Scripting)
- ✅ Prevents MIME-type sniffing
- ✅ Forces HTTPS connections
- ✅ Restricts browser permissions

**Cost Impact:** **$0** - No additional charges

---

### 3. CloudFront Origin Access Control (OAC) ⭐ **FREE**

**File:** `terraform/modules/cloudfront/main.tf`

**Configuration:**
```hcl
resource "aws_cloudfront_origin_access_control" "main" {
  signing_behavior = "always"
  signing_protocol = "sigv4"
}
```

**Protection:**
- ✅ Prevents direct access to S3 bucket
- ✅ Forces all traffic through CloudFront
- ✅ Reduces data transfer costs
- ✅ Protects against bucket enumeration

**Cost Impact:** **$0** - No additional charges

---

### 4. HTTPS/TLS Enforcement ⭐ **FREE**

**Configuration:**
```hcl
viewer_protocol_policy = "redirect-to-https"
minimum_protocol_version = "TLSv1.2_2021"
```

**Protection:**
- ✅ All traffic encrypted in transit
- ✅ Prevents man-in-the-middle attacks
- ✅ Meets compliance requirements
- ✅ Uses modern TLS 1.2+ only

**Cost Impact:** **$0** - No additional charges

---

### 5. S3 Security Features ⭐ **FREE**

**File:** `terraform/modules/s3/main.tf`

**Configuration:**
- ✅ Public access blocked on all buckets
- ✅ Server-side encryption (AES256)
- ✅ Versioning enabled
- ✅ Lifecycle policies for cost control

**Cost Impact:** **~$0.01/GB/month** for versioning storage (minimal)

---

### 6. DynamoDB Security ⭐ **FREE**

**File:** `terraform/modules/dynamodb/main.tf`

**Configuration:**
- ✅ Server-side encryption enabled
- ✅ Point-in-time recovery enabled
- ✅ Pay-per-request billing (no capacity planning needed)
- ✅ Deletion protection enabled

**Cost Impact:** Minimal - only pay for actual usage

---

### 7. Lambda Security ⭐ **FREE**

**File:** `terraform/modules/lambda/main.tf`

**Configuration:**
- ✅ IAM roles with least privilege
- ✅ Environment variables encryption
- ✅ CloudWatch logging (14-day retention)
- ✅ Concurrency limits prevent runaway costs

**Cost Impact:** **$0** - Part of Lambda free tier

---

## 💰 Optional Security Control (HAS COST)

### AWS WAF (Web Application Firewall)

**File:** `terraform/modules/cloudfront/main.tf`
**Status:** Disabled by default (`enable_waf = false`)

**If Enabled, Provides:**
- ✅ Advanced rate limiting (1000 req/5min per IP)
- ✅ Extra strict auth endpoint limits (100 req/5min)
- ✅ AWS Managed Rules (OWASP Top 10 protection)
- ✅ SQL injection protection
- ✅ Known bad inputs blocking
- ✅ Large request body blocking (50MB limit)
- ✅ Bot detection (blocks missing User-Agent)
- ✅ Optional geo-blocking

**Cost:** **~$5-10/month base + $1 per million requests**

**When to Enable:**
- You're under active attack
- You have high-value data
- You need regulatory compliance
- Budget allows ($10-20/month expected)

**How to Enable:**
```bash
# Edit terraform.tfvars
enable_waf = true

# Apply changes
terraform apply
```

---

## 📊 Cost Breakdown

### Current Configuration (WAF Disabled)

| Service | Monthly Cost | Notes |
|---------|--------------|-------|
| API Gateway Throttling | $0 | FREE - Built-in feature |
| CloudFront Security Headers | $0 | FREE - No additional cost |
| CloudFront OAC | $0 | FREE - Replaces OAI |
| HTTPS/TLS | $0 | FREE - Included with CloudFront |
| S3 Encryption | $0 | FREE - No performance impact |
| DynamoDB Encryption | $0 | FREE - No performance impact |
| Lambda Security | $0 | FREE - Part of Lambda service |
| **TOTAL** | **$0** | **All security is FREE!** |

### If WAF Enabled

| Service | Monthly Cost | Notes |
|---------|--------------|-------|
| WAF Web ACL | $5.00 | Base fee |
| WAF Rules | ~$2-5 | 7-8 rules @ $1 each |
| WAF Requests | ~$1-5 | Based on traffic volume |
| **TOTAL** | **$8-15** | For DDoS protection |

---

## 🚀 How to Apply Security Improvements

### 1. Review Current Settings

```bash
cd terraform
cat terraform.tfvars
```

### 2. Adjust Throttling Limits (if needed)

Edit `terraform.tfvars`:
```hcl
# Conservative (prevent abuse, lower costs)
api_throttle_burst_limit = 500
api_throttle_rate_limit  = 250

# Current (balanced)
api_throttle_burst_limit = 1000
api_throttle_rate_limit  = 500

# Aggressive (high traffic expected)
api_throttle_burst_limit = 2000
api_throttle_rate_limit  = 1000
```

### 3. Apply Terraform Changes

```bash
# Initialize Terraform
terraform init

# Review changes
terraform plan

# Apply changes
terraform apply
```

### 4. Verify Deployment

```bash
# Check API Gateway throttling
aws apigatewayv2 get-stage \
  --api-id <YOUR_API_ID> \
  --stage-name prod \
  --region eu-west-2

# Check CloudFront distribution
aws cloudfront get-distribution \
  --id <YOUR_DISTRIBUTION_ID>
```

---

## 🛡️ Security Best Practices

### 1. Monitor Your AWS Bill

- Set up AWS Budget alerts (FREE for first 2 budgets)
- Check AWS Cost Explorer weekly
- Review CloudWatch logs for unusual patterns

### 2. Update CORS Origins

Edit `terraform.tfvars`:
```hcl
# Replace wildcard with your actual domain
allowed_cors_origins = [
  "https://d2ek6kq6y2xn50.cloudfront.net",  # Your CloudFront
  "https://yourdomain.com"                   # Your custom domain
]
```

### 3. Regular Security Reviews

- Review API Gateway logs monthly
- Check for repeated 429 errors (legitimate traffic being blocked)
- Adjust throttling limits based on actual usage patterns

### 4. Keep Terraform Updated

```bash
# Update providers
terraform init -upgrade

# Review security patches
terraform plan
```

---

## 🔥 Emergency Response

### If Under DDoS Attack:

**1. Enable WAF Immediately**
```bash
# Edit terraform.tfvars
enable_waf = true

# Apply
terraform apply -auto-approve
```

**2. Reduce Throttling Limits**
```bash
# Edit terraform.tfvars
api_throttle_burst_limit = 100
api_throttle_rate_limit  = 50

# Apply
terraform apply -auto-approve
```

**3. Enable Geo-Blocking in WAF**
```hcl
# In terraform/modules/cloudfront/main.tf
# Uncomment geo-blocking rule and specify countries
```

**4. Contact AWS Support**
- Report the attack
- Request Shield Advanced (if needed)

---

## 📚 Additional Resources

- [AWS WAF Pricing](https://aws.amazon.com/waf/pricing/)
- [API Gateway Throttling](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html)
- [CloudFront Security Best Practices](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/security-best-practices.html)
- [AWS Shield Standard](https://aws.amazon.com/shield/) - FREE DDoS protection included

---

## ✅ Security Checklist

- [x] API Gateway throttling enabled
- [x] CloudFront security headers configured
- [x] HTTPS/TLS enforcement enabled
- [x] S3 buckets secured with OAC
- [x] All data encrypted at rest
- [x] Least privilege IAM policies
- [x] CloudWatch logging enabled
- [ ] WAF enabled (optional, has cost)
- [ ] Custom domain with ACM certificate
- [ ] CORS origins restricted to actual domains
- [ ] AWS Budget alerts configured

---

## 🎓 Summary

**Total Cost of Security: $0/month** (without WAF)

All critical security controls are implemented at **zero additional cost**. The infrastructure is protected against:

✅ DDoS attacks (via throttling)
✅ Unauthorized access (via OAC, IAM)
✅ Data breaches (via encryption)
✅ Common web attacks (via security headers)
✅ Cost overruns (via rate limiting)

**WAF is optional** and only needed if you:
- Are under active attack
- Need advanced rule sets
- Require geo-blocking
- Have compliance requirements
- Have budget for $10-20/month

**Recommendation:** Start with current FREE configuration. Enable WAF only if needed.

---

## 📞 Support

For questions or issues:
1. Check AWS CloudWatch logs
2. Review Terraform state: `terraform show`
3. Check this documentation
4. Contact AWS Support if under attack

**Last Updated:** 2025-10-26
**Version:** 1.0
