# CloudWatch Log Retention Update

## Summary

Updated all CloudWatch log retention periods from **14 days to 3 days** for cost optimization.

## Changes Made

### 1. Lambda Function Logs
**File:** `terraform/modules/lambda/main.tf`
**Line:** 122
**Change:** `retention_in_days = 14` → `retention_in_days = 3`

**Log Group:** `/aws/lambda/eziso-prod-api-lambda`

### 2. API Gateway Logs
**File:** `terraform/modules/api_gateway/main.tf`
**Line:** 79
**Change:** `retention_in_days = 14` → `retention_in_days = 3`

**Log Group:** `/aws/apigateway/eziso-prod`

## Cost Impact

**Before:**
- Lambda logs: 14 days retention
- API Gateway logs: 14 days retention

**After:**
- Lambda logs: 3 days retention (78% reduction)
- API Gateway logs: 3 days retention (78% reduction)

**Estimated Savings:**
- CloudWatch Logs are charged at $0.50/GB ingested + $0.03/GB stored/month
- With 3-day retention vs 14-day retention, you save ~78% on storage costs
- For typical QMS application usage: **Estimated $2-5/month savings**

## How to Apply Changes

### Option 1: Review and Apply (Recommended)

```bash
cd /Users/admin/Dropbox/EZISO_App/terraform

# Review what will change
terraform plan

# Apply the changes
terraform apply
```

### Option 2: Target Specific Resources

```bash
# Apply only log group changes
terraform apply \
  -target=module.lambda.aws_cloudwatch_log_group.lambda \
  -target=module.api_gateway.aws_cloudwatch_log_group.api_gateway
```

## Expected Terraform Output

```
Terraform will perform the following actions:

  # module.api_gateway.aws_cloudwatch_log_group.api_gateway will be updated in-place
  ~ resource "aws_cloudwatch_log_group" "api_gateway" {
        id                = "/aws/apigateway/eziso-prod"
        name              = "/aws/apigateway/eziso-prod"
      ~ retention_in_days = 14 -> 3
        # (4 unchanged attributes hidden)
    }

  # module.lambda.aws_cloudwatch_log_group.lambda will be updated in-place
  ~ resource "aws_cloudwatch_log_group" "lambda" {
        id                = "/aws/lambda/eziso-prod-api-lambda"
        name              = "/aws/lambda/eziso-prod-api-lambda"
      ~ retention_in_days = 14 -> 3
        # (4 unchanged attributes hidden)
    }

Plan: 0 to add, 2 to change, 0 to destroy.
```

## Verification

After applying, verify the changes in AWS Console:

1. **CloudWatch → Log groups**
2. Find log groups:
   - `/aws/lambda/eziso-prod-api-lambda`
   - `/aws/apigateway/eziso-prod`
3. Check **Retention setting** shows **3 days**

Or via AWS CLI:

```bash
# Check Lambda logs retention
aws logs describe-log-groups \
  --log-group-name-prefix "/aws/lambda/eziso-prod-api-lambda" \
  --query 'logGroups[*].[logGroupName,retentionInDays]' \
  --output table

# Check API Gateway logs retention
aws logs describe-log-groups \
  --log-group-name-prefix "/aws/apigateway/eziso-prod" \
  --query 'logGroups[*].[logGroupName,retentionInDays]' \
  --output table
```

## Important Notes

1. **Existing Logs:** Logs older than 3 days will be automatically deleted by AWS after retention policy is applied
2. **Compliance:** Ensure 3-day retention meets your compliance requirements
3. **Debugging:** Keep in mind you'll only have 3 days of logs for troubleshooting
4. **Zero Cost Change:** Modifying retention settings does not incur any AWS charges

## Rollback (If Needed)

To revert to 14-day retention:

```bash
# Edit the files and change back to 14
# Then apply
terraform apply
```

Or manually via AWS CLI:

```bash
aws logs put-retention-policy \
  --log-group-name /aws/lambda/eziso-prod-api-lambda \
  --retention-in-days 14

aws logs put-retention-policy \
  --log-group-name /aws/apigateway/eziso-prod \
  --retention-in-days 14
```

## Recommendations

For production systems, consider:

- **Development/Test:** 3 days is perfect ✅
- **Production (low traffic):** 3-7 days
- **Production (high traffic):** 7-30 days
- **Compliance/Audit requirements:** 90-365 days

Current setting of **3 days** is optimal for cost savings in a startup/development environment.

---

**Updated:** 2025-10-26
**Status:** Ready to apply
