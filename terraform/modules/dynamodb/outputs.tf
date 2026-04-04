output "table_names" {
  description = "Map of DynamoDB table names"
  value = {
    companies              = aws_dynamodb_table.companies.name
    users                  = aws_dynamodb_table.users.name
    context_information    = aws_dynamodb_table.context_information.name
    interested_parties     = aws_dynamodb_table.interested_parties.name
    leadership_information = aws_dynamodb_table.leadership_information.name
    risks                  = aws_dynamodb_table.risks.name
    opportunities          = aws_dynamodb_table.opportunities.name
    objectives             = aws_dynamodb_table.objectives.name
    change_requests        = aws_dynamodb_table.change_requests.name
    planning_information   = aws_dynamodb_table.planning_information.name
    non_conformances       = aws_dynamodb_table.non_conformances.name
    actions                = aws_dynamodb_table.actions.name
    company_info           = aws_dynamodb_table.company_info.name
    qms_scope              = aws_dynamodb_table.qms_scope.name
    quality_policy         = aws_dynamodb_table.quality_policy.name
    swot_analysis          = aws_dynamodb_table.swot_analysis.name
    pestle_analysis        = aws_dynamodb_table.pestle_analysis.name
    staff_register         = aws_dynamodb_table.staff_register.name
    organization_structure = aws_dynamodb_table.organization_structure.name
    documents              = aws_dynamodb_table.documents.name
    products               = aws_dynamodb_table.products.name
    suppliers              = aws_dynamodb_table.suppliers.name
    equipment              = aws_dynamodb_table.equipment.name
    calibration_records    = aws_dynamodb_table.calibration_records.name
    training_matrix        = aws_dynamodb_table.training_matrix.name
    training_records       = aws_dynamodb_table.training_records.name
    audits                 = aws_dynamodb_table.audits.name
    audit_findings         = aws_dynamodb_table.audit_findings.name
    orders                 = aws_dynamodb_table.orders.name
    workflows              = aws_dynamodb_table.workflows.name
    workflow_steps         = aws_dynamodb_table.workflow_steps.name
    order_step_records     = aws_dynamodb_table.order_step_records.name
    notifications          = aws_dynamodb_table.notifications.name
  }
}

output "table_arns" {
  description = "Map of DynamoDB table ARNs"
  value = {
    companies              = aws_dynamodb_table.companies.arn
    users                  = aws_dynamodb_table.users.arn
    context_information    = aws_dynamodb_table.context_information.arn
    interested_parties     = aws_dynamodb_table.interested_parties.arn
    leadership_information = aws_dynamodb_table.leadership_information.arn
    risks                  = aws_dynamodb_table.risks.arn
    opportunities          = aws_dynamodb_table.opportunities.arn
    objectives             = aws_dynamodb_table.objectives.arn
    change_requests        = aws_dynamodb_table.change_requests.arn
    planning_information   = aws_dynamodb_table.planning_information.arn
    non_conformances       = aws_dynamodb_table.non_conformances.arn
    actions                = aws_dynamodb_table.actions.arn
    company_info           = aws_dynamodb_table.company_info.arn
    qms_scope              = aws_dynamodb_table.qms_scope.arn
    quality_policy         = aws_dynamodb_table.quality_policy.arn
    swot_analysis          = aws_dynamodb_table.swot_analysis.arn
    pestle_analysis        = aws_dynamodb_table.pestle_analysis.arn
    staff_register         = aws_dynamodb_table.staff_register.arn
    organization_structure = aws_dynamodb_table.organization_structure.arn
    documents              = aws_dynamodb_table.documents.arn
    products               = aws_dynamodb_table.products.arn
    suppliers              = aws_dynamodb_table.suppliers.arn
    equipment              = aws_dynamodb_table.equipment.arn
    calibration_records    = aws_dynamodb_table.calibration_records.arn
    training_matrix        = aws_dynamodb_table.training_matrix.arn
    training_records       = aws_dynamodb_table.training_records.arn
    audits                 = aws_dynamodb_table.audits.arn
    audit_findings         = aws_dynamodb_table.audit_findings.arn
    orders                 = aws_dynamodb_table.orders.arn
    workflows              = aws_dynamodb_table.workflows.arn
    workflow_steps         = aws_dynamodb_table.workflow_steps.arn
    order_step_records     = aws_dynamodb_table.order_step_records.arn
    notifications          = aws_dynamodb_table.notifications.arn
  }
}
