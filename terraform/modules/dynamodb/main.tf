# DynamoDB Tables for EZISO Application
# Multi-tenant ISO 9001:2015 QMS

# Companies table (main tenant table)
resource "aws_dynamodb_table" "companies" {
  name           = "${var.app_name}-${var.environment}-companies"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-companies"
  }
}

# Users table
resource "aws_dynamodb_table" "users" {
  name           = "${var.app_name}-${var.environment}-users"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  attribute {
    name = "email"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  global_secondary_index {
    name            = "EmailIndex"
    hash_key        = "email"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-users"
  }
}

# Section 4: Context of the Organization
resource "aws_dynamodb_table" "context_information" {
  name           = "${var.app_name}-${var.environment}-context-information"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "company_id"

  attribute {
    name = "company_id"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-context-information"
  }
}

resource "aws_dynamodb_table" "interested_parties" {
  name           = "${var.app_name}-${var.environment}-interested-parties"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-interested-parties"
  }
}

# Section 5: Leadership
resource "aws_dynamodb_table" "leadership_information" {
  name           = "${var.app_name}-${var.environment}-leadership-information"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "company_id"

  attribute {
    name = "company_id"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-leadership-information"
  }
}

# Section 6: Planning - Risks
resource "aws_dynamodb_table" "risks" {
  name           = "${var.app_name}-${var.environment}-risks"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-risks"
  }
}

# Section 6: Planning - Opportunities
resource "aws_dynamodb_table" "opportunities" {
  name           = "${var.app_name}-${var.environment}-opportunities"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-opportunities"
  }
}

# Section 6: Planning - Objectives
resource "aws_dynamodb_table" "objectives" {
  name           = "${var.app_name}-${var.environment}-objectives"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-objectives"
  }
}

# Section 6: Planning - Change Requests
resource "aws_dynamodb_table" "change_requests" {
  name           = "${var.app_name}-${var.environment}-change-requests"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-change-requests"
  }
}

# Planning Information
resource "aws_dynamodb_table" "planning_information" {
  name           = "${var.app_name}-${var.environment}-planning-information"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "company_id"

  attribute {
    name = "company_id"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-planning-information"
  }
}

# Non-conformances (Section 10)
resource "aws_dynamodb_table" "non_conformances" {
  name           = "${var.app_name}-${var.environment}-non-conformances"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-non-conformances"
  }
}

# Actions (Corrective/Preventive)
resource "aws_dynamodb_table" "actions" {
  name           = "${var.app_name}-${var.environment}-actions"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-actions"
  }
}

# Company Info
resource "aws_dynamodb_table" "company_info" {
  name           = "${var.app_name}-${var.environment}-company-info"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "company_id"

  attribute {
    name = "company_id"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-company-info"
  }
}

# QMS Scope
resource "aws_dynamodb_table" "qms_scope" {
  name           = "${var.app_name}-${var.environment}-qms-scope"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "company_id"

  attribute {
    name = "company_id"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-qms-scope"
  }
}

# Quality Policy
resource "aws_dynamodb_table" "quality_policy" {
  name           = "${var.app_name}-${var.environment}-quality-policy"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "company_id"

  attribute {
    name = "company_id"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-quality-policy"
  }
}

# SWOT Analysis
resource "aws_dynamodb_table" "swot_analysis" {
  name           = "${var.app_name}-${var.environment}-swot-analysis"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-swot-analysis"
  }
}

# PESTLE Analysis
resource "aws_dynamodb_table" "pestle_analysis" {
  name           = "${var.app_name}-${var.environment}-pestle-analysis"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-pestle-analysis"
  }
}

# Staff Register
resource "aws_dynamodb_table" "staff_register" {
  name           = "${var.app_name}-${var.environment}-staff-register"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-staff-register"
  }
}

# Organization Structure
resource "aws_dynamodb_table" "organization_structure" {
  name           = "${var.app_name}-${var.environment}-organization-structure"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-organization-structure"
  }
}

# Documents
resource "aws_dynamodb_table" "documents" {
  name           = "${var.app_name}-${var.environment}-documents"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-documents"
  }
}

# Products
resource "aws_dynamodb_table" "products" {
  name           = "${var.app_name}-${var.environment}-products"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-products"
  }
}

# Suppliers
resource "aws_dynamodb_table" "suppliers" {
  name           = "${var.app_name}-${var.environment}-suppliers"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-suppliers"
  }
}

# Equipment
resource "aws_dynamodb_table" "equipment" {
  name           = "${var.app_name}-${var.environment}-equipment"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-equipment"
  }
}

# Calibration Records
resource "aws_dynamodb_table" "calibration_records" {
  name           = "${var.app_name}-${var.environment}-calibration-records"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-calibration-records"
  }
}

# Training Matrix
resource "aws_dynamodb_table" "training_matrix" {
  name           = "${var.app_name}-${var.environment}-training-matrix"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-training-matrix"
  }
}

# Training Records
resource "aws_dynamodb_table" "training_records" {
  name           = "${var.app_name}-${var.environment}-training-records"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-training-records"
  }
}

# Audits
resource "aws_dynamodb_table" "audits" {
  name           = "${var.app_name}-${var.environment}-audits"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-audits"
  }
}

# Audit Findings
resource "aws_dynamodb_table" "audit_findings" {
  name           = "${var.app_name}-${var.environment}-audit-findings"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-audit-findings"
  }
}

# Orders
resource "aws_dynamodb_table" "orders" {
  name           = "${var.app_name}-${var.environment}-orders"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-orders"
  }
}

# Workflows
resource "aws_dynamodb_table" "workflows" {
  name           = "${var.app_name}-${var.environment}-workflows"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-workflows"
  }
}

# Workflow Steps
resource "aws_dynamodb_table" "workflow_steps" {
  name           = "${var.app_name}-${var.environment}-workflow-steps"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-workflow-steps"
  }
}

# Order Step Records
resource "aws_dynamodb_table" "order_step_records" {
  name           = "${var.app_name}-${var.environment}-order-step-records"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-order-step-records"
  }
}

# Notifications
resource "aws_dynamodb_table" "notifications" {
  name           = "${var.app_name}-${var.environment}-notifications"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "company_id"
    type = "S"
  }

  global_secondary_index {
    name            = "CompanyIndex"
    hash_key        = "company_id"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name = "${var.app_name}-notifications"
  }
}
