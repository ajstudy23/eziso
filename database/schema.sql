-- EZOISO Database Schema
-- Multi-tenant ISO 9001:2015 Management System

-- ============================================
-- CORE TABLES (Multi-tenant Foundation)
-- ============================================

CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_name TEXT NOT NULL,
    industry TEXT,
    employee_count TEXT,
    subscription_tier TEXT DEFAULT 'basic',
    logo_url TEXT,
    settings TEXT, -- JSON: custom configuration
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    first_name TEXT,
    last_name TEXT,
    role TEXT NOT NULL, -- 'admin', 'quality_manager', 'production', 'operator'
    permissions TEXT, -- JSON: specific permissions
    is_active INTEGER DEFAULT 1,
    last_login DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- ============================================
-- SECTION 1: COMPANY INTRODUCTION
-- ============================================

CREATE TABLE IF NOT EXISTS company_info (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL UNIQUE,
    company_name TEXT,
    industry TEXT,
    location TEXT,
    employees TEXT,
    year_established TEXT,
    products_services TEXT,
    key_customers TEXT,
    facilities_description TEXT,
    certifications TEXT,
    updated_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- ============================================
-- SECTION 2: QMS SCOPE
-- ============================================

CREATE TABLE IF NOT EXISTS qms_scope (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL UNIQUE,
    qms_scope TEXT,
    applicable_standards TEXT DEFAULT 'ISO 9001:2015',
    certification_scope TEXT,
    inclusions TEXT,
    exclusions TEXT,
    exclusion_justification TEXT,
    geographic_scope TEXT,
    product_service_scope TEXT,
    processes_included TEXT,
    boundaries_limitations TEXT,
    updated_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- ============================================
-- SECTION 0: DOCUMENT CONTROL
-- ============================================

CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    doc_reference TEXT NOT NULL, -- SOP-4A, FC-8B, etc.
    doc_type TEXT NOT NULL, -- SOP, FC, DOC, SS, REC, SIP, POR
    section TEXT, -- Primary section (e.g., "4")
    sections TEXT, -- JSON array: ["4", "6"] - document can belong to multiple sections
    title TEXT NOT NULL,
    description TEXT,
    version TEXT DEFAULT '1',
    status TEXT DEFAULT 'draft', -- draft, under_review, approved, archived
    file_url TEXT,
    file_path TEXT, -- Relative path: /uploads/company_X/filename.pdf
    file_size INTEGER, -- File size in bytes
    mime_type TEXT, -- File MIME type
    original_filename TEXT, -- Original filename from upload
    owner_name TEXT,
    approved_by INTEGER,
    approved_date DATETIME,
    review_date DATE,
    next_review_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS document_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL,
    version TEXT,
    changed_by INTEGER,
    change_description TEXT,
    file_url TEXT,
    changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by) REFERENCES users(id)
);

-- ============================================
-- SECTION 4: CONTEXT OF THE ORGANIZATION
-- ============================================

CREATE TABLE IF NOT EXISTS swot_analysis (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    year INTEGER NOT NULL,
    strengths TEXT, -- JSON array
    weaknesses TEXT, -- JSON array
    opportunities TEXT, -- JSON array
    threats TEXT, -- JSON array
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS pestle_analysis (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    year INTEGER NOT NULL,
    political TEXT, -- JSON array
    economic TEXT, -- JSON array
    social TEXT, -- JSON array
    technological TEXT, -- JSON array
    legal TEXT, -- JSON array
    environmental TEXT, -- JSON array
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS interested_parties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    party_name TEXT NOT NULL,
    party_type TEXT, -- customer, supplier, regulator, employee, etc.
    needs TEXT, -- JSON array
    expectations TEXT, -- JSON array
    importance TEXT, -- high, medium, low
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS context_information (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL UNIQUE,
    internal_issues TEXT, -- 4.1
    interested_parties TEXT, -- 4.2
    qms_scope TEXT, -- 4.3
    processes TEXT, -- 4.4
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- ============================================
-- SECTION 5: LEADERSHIP
-- ============================================

-- 5.1, 5.2, 5.3 Main Leadership Information
CREATE TABLE IF NOT EXISTS leadership_information (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL UNIQUE,
    leadership_commitment TEXT, -- 5.1 - Leadership, commitment and customer focus
    quality_policy_ref TEXT, -- 5.2 - Reference to quality policy (DOC-5A)
    roles_responsibilities TEXT, -- 5.3 - Organizational roles, responsibilities and authorities
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- Staff Register - DOC-5B (detailed employee records)
CREATE TABLE IF NOT EXISTS staff_register (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    user_id INTEGER, -- Link to users table if they are system users
    employee_name TEXT NOT NULL,
    position TEXT NOT NULL,
    start_date DATE,
    end_date DATE, -- NULL for current employees
    duties_description TEXT, -- Brief description of duties
    responsibilities TEXT, -- Detailed responsibilities (can be JSON array)
    leadership_responsibilities TEXT, -- For MD: additional leadership responsibilities per ISO 5.1
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Organization Structure - FC-5A (hierarchy)
CREATE TABLE IF NOT EXISTS organization_structure (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    user_id INTEGER,
    staff_register_id INTEGER, -- Link to staff register
    role_title TEXT NOT NULL,
    reports_to INTEGER, -- self-referential for hierarchy
    responsibilities TEXT, -- JSON array
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (staff_register_id) REFERENCES staff_register(id),
    FOREIGN KEY (reports_to) REFERENCES organization_structure(id)
);

-- Quality Policy (referenced in Section 3 & Section 5)
CREATE TABLE IF NOT EXISTS quality_policy (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL UNIQUE,
    policy_statement TEXT,
    commitments TEXT,
    objectives TEXT,
    customer_focus TEXT,
    continuous_improvement TEXT,
    compliance_commitment TEXT,
    version TEXT DEFAULT '1.0',
    approved_by TEXT,
    approval_date DATE,
    review_date DATE,
    next_review_date DATE,
    status TEXT DEFAULT 'draft', -- draft, approved, under_review
    updated_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- ============================================
-- SECTION 6: PLANNING
-- ============================================

CREATE TABLE IF NOT EXISTS risks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    risk_description TEXT NOT NULL,
    risk_category TEXT, -- operational, financial, compliance, etc.
    likelihood TEXT, -- high, medium, low
    impact TEXT, -- high, medium, low
    risk_level TEXT, -- critical, high, medium, low
    mitigation_strategy TEXT,
    owner_id INTEGER,
    status TEXT DEFAULT 'open', -- open, monitoring, closed
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS opportunities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    opportunity_description TEXT NOT NULL,
    opportunity_category TEXT,
    potential_benefit TEXT,
    feasibility TEXT, -- high, medium, low
    owner_id INTEGER,
    status TEXT DEFAULT 'identified',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS objectives (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    linked_to_id INTEGER, -- risk or opportunity ID
    linked_to_type TEXT, -- 'risk' or 'opportunity'
    objective_description TEXT NOT NULL,
    target TEXT,
    deadline DATE,
    owner_id INTEGER,
    progress INTEGER DEFAULT 0, -- 0-100
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS change_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    request_title TEXT NOT NULL,
    description TEXT,
    requested_by INTEGER,
    approved_by INTEGER,
    status TEXT DEFAULT 'pending', -- pending, approved, rejected, implemented
    impact_assessment TEXT,
    implementation_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (requested_by) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
);

-- ============================================
-- SECTION 7: SUPPORT
-- ============================================

-- Training & Competence
CREATE TABLE IF NOT EXISTS training_matrix (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    training_name TEXT NOT NULL,
    required INTEGER DEFAULT 1,
    completed INTEGER DEFAULT 0,
    completion_date DATE,
    expiry_date DATE,
    trainer_id INTEGER,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (trainer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS training_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    training_name TEXT NOT NULL,
    training_date DATE,
    trainer_id INTEGER,
    duration_hours REAL,
    evaluation_result TEXT,
    certificate_url TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (trainer_id) REFERENCES users(id)
);

-- Calibration & Equipment
CREATE TABLE IF NOT EXISTS equipment (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    equipment_id TEXT NOT NULL,
    equipment_name TEXT NOT NULL,
    equipment_type TEXT, -- measurement, production, test
    calibration_frequency INTEGER, -- days
    last_calibration_date DATE,
    next_calibration_date DATE,
    status TEXT DEFAULT 'calibrated', -- calibrated, due, overdue, out_of_service
    location TEXT,
    responsible_person_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (responsible_person_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS calibration_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    equipment_id INTEGER NOT NULL,
    calibration_date DATE NOT NULL,
    calibrated_by INTEGER,
    calibration_type TEXT, -- internal, external
    result TEXT, -- pass, fail
    certificate_url TEXT,
    next_due_date DATE,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE,
    FOREIGN KEY (calibrated_by) REFERENCES users(id)
);

-- ============================================
-- SECTION 8: OPERATION
-- ============================================

-- Workflow Templates
CREATE TABLE IF NOT EXISTS workflows (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    workflow_name TEXT NOT NULL,
    workflow_type TEXT, -- production, service, custom
    description TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS workflow_steps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workflow_id INTEGER NOT NULL,
    step_order INTEGER NOT NULL,
    step_name TEXT NOT NULL,
    description TEXT,
    sop_document_id INTEGER, -- link to documents table
    requires_inspection INTEGER DEFAULT 0,
    inspection_type TEXT, -- visual, measurement, both
    form_template TEXT, -- JSON: form fields
    responsible_role TEXT,
    estimated_duration INTEGER, -- minutes
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
    FOREIGN KEY (sop_document_id) REFERENCES documents(id)
);

-- Products/Services
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    product_code TEXT NOT NULL,
    product_name TEXT NOT NULL,
    product_type TEXT, -- traceable, non-traceable, service
    workflow_id INTEGER,
    requires_validation_pack INTEGER DEFAULT 0,
    description TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id)
);

-- Suppliers
CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    supplier_name TEXT NOT NULL,
    supplier_code TEXT,
    contact_person TEXT,
    email TEXT,
    phone TEXT,
    address TEXT,
    approval_status TEXT, -- approved, pending, suspended
    performance_rating TEXT, -- excellent, good, fair, poor
    last_audit_date DATE,
    next_audit_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    order_number TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_po TEXT,
    product_id INTEGER,
    workflow_id INTEGER,
    quantity INTEGER,
    order_date DATE,
    due_date DATE,
    current_step_id INTEGER,
    status TEXT DEFAULT 'new', -- new, in_progress, on_hold, completed, cancelled
    priority TEXT DEFAULT 'normal', -- urgent, high, normal, low
    notes TEXT,
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (workflow_id) REFERENCES workflows(id),
    FOREIGN KEY (current_step_id) REFERENCES workflow_steps(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Order Step Records (tracks progress through workflow)
CREATE TABLE IF NOT EXISTS order_step_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    step_id INTEGER NOT NULL,
    step_order INTEGER NOT NULL,
    status TEXT DEFAULT 'pending', -- pending, in_progress, completed, failed, skipped
    started_at DATETIME,
    completed_at DATETIME,
    completed_by INTEGER,
    form_data TEXT, -- JSON: inspection/process data
    notes TEXT,
    attachments TEXT, -- JSON: array of file URLs
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (step_id) REFERENCES workflow_steps(id),
    FOREIGN KEY (completed_by) REFERENCES users(id)
);

-- Inspection Records
CREATE TABLE IF NOT EXISTS inspection_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    order_step_record_id INTEGER,
    inspection_type TEXT NOT NULL, -- casting, rough, finish, final, visual, measurement
    record_type TEXT, -- REC001, REC002, REC003, REC007
    inspector_id INTEGER NOT NULL,
    inspection_date DATE NOT NULL,
    result TEXT DEFAULT 'pass', -- pass, fail, conditional
    measurements TEXT, -- JSON: measurement data
    visual_checks TEXT, -- JSON: checklist data
    equipment_used TEXT, -- JSON: array of equipment IDs
    non_conformance_id INTEGER, -- if failed
    photos TEXT, -- JSON: array of photo URLs
    inspector_signature TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (order_step_record_id) REFERENCES order_step_records(id),
    FOREIGN KEY (inspector_id) REFERENCES users(id),
    FOREIGN KEY (non_conformance_id) REFERENCES non_conformances(id)
);

-- Material Traceability
CREATE TABLE IF NOT EXISTS materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    material_name TEXT NOT NULL,
    material_type TEXT, -- monomer, polymer, raw material
    supplier_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

CREATE TABLE IF NOT EXISTS material_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    material_id INTEGER NOT NULL,
    batch_number TEXT NOT NULL,
    purchase_order TEXT,
    supplier_id INTEGER,
    quantity REAL,
    unit TEXT,
    received_date DATE,
    expiry_date DATE,
    certificate_of_analysis_url TEXT,
    status TEXT DEFAULT 'available', -- available, in_use, depleted, quarantined
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE CASCADE,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

CREATE TABLE IF NOT EXISTS order_materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    material_batch_id INTEGER NOT NULL,
    quantity_used REAL,
    used_at DATETIME,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (material_batch_id) REFERENCES material_batches(id)
);

-- Certificates & Documents
CREATE TABLE IF NOT EXISTS certificates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    certificate_type TEXT, -- conformity, traceability, test
    certificate_number TEXT,
    issue_date DATE,
    issued_by INTEGER,
    content TEXT, -- JSON: certificate data
    pdf_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (issued_by) REFERENCES users(id)
);

-- ============================================
-- SECTION 9: PERFORMANCE EVALUATION
-- ============================================

-- Audits
CREATE TABLE IF NOT EXISTS audits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    audit_type TEXT NOT NULL, -- internal, external, customer
    audit_date DATE NOT NULL,
    auditor_id INTEGER,
    auditor_name TEXT, -- for external auditors
    audit_scope TEXT,
    audit_criteria TEXT,
    iso_sections_covered TEXT, -- JSON: array of sections
    status TEXT DEFAULT 'planned', -- planned, in_progress, completed
    summary TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (auditor_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS audit_findings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    audit_id INTEGER NOT NULL,
    finding_type TEXT NOT NULL, -- major, minor, ofi, observation
    iso_section TEXT,
    finding_description TEXT NOT NULL,
    evidence TEXT,
    requirement_reference TEXT,
    action_id INTEGER, -- links to actions table
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (audit_id) REFERENCES audits(id) ON DELETE CASCADE,
    FOREIGN KEY (action_id) REFERENCES actions(id)
);

-- Management Review
CREATE TABLE IF NOT EXISTS management_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    review_date DATE NOT NULL,
    attendees TEXT, -- JSON: array of user IDs
    agenda_items TEXT, -- JSON: 19-point agenda with data
    decisions TEXT, -- JSON: decisions made
    action_items TEXT, -- JSON: actions assigned
    next_review_date DATE,
    status TEXT DEFAULT 'planned',
    minutes_document_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (minutes_document_id) REFERENCES documents(id)
);

-- ============================================
-- SECTION 10: IMPROVEMENT
-- ============================================

-- Non-Conformances
CREATE TABLE IF NOT EXISTS non_conformances (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    ncr_number TEXT NOT NULL,
    nc_type TEXT NOT NULL, -- inclusion, machining, final_inspection, other, customer_complaint
    source TEXT, -- production, inspection, customer, audit, internal
    order_id INTEGER,
    description TEXT NOT NULL,
    detected_by INTEGER,
    detected_date DATE,
    product_on_hold INTEGER DEFAULT 0,
    photos TEXT, -- JSON: array of photo URLs
    status TEXT DEFAULT 'open', -- open, investigating, corrective_action, closed
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (detected_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS corrective_actions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nc_id INTEGER NOT NULL,
    root_cause TEXT, -- from 5 whys or other analysis
    root_cause_method TEXT, -- 5_whys, fishbone, etc.
    corrective_action_plan TEXT NOT NULL,
    responsible_person_id INTEGER,
    target_completion_date DATE,
    actual_completion_date DATE,
    effectiveness_check TEXT,
    effectiveness_verified INTEGER DEFAULT 0,
    verified_by INTEGER,
    verified_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (nc_id) REFERENCES non_conformances(id) ON DELETE CASCADE,
    FOREIGN KEY (responsible_person_id) REFERENCES users(id),
    FOREIGN KEY (verified_by) REFERENCES users(id)
);

-- Action Tracker (centralized for all actions)
CREATE TABLE IF NOT EXISTS actions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    action_number TEXT,
    source_type TEXT NOT NULL, -- audit, ncr, management_review, ofi, customer_complaint
    source_id INTEGER, -- ID from source table
    description TEXT NOT NULL,
    assigned_to INTEGER,
    due_date DATE,
    priority TEXT DEFAULT 'medium', -- urgent, high, medium, low
    status TEXT DEFAULT 'open', -- open, in_progress, completed, overdue
    completion_date DATE,
    completion_notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES users(id)
);

-- ============================================
-- NOTIFICATIONS & ALERTS
-- ============================================

CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    user_id INTEGER,
    notification_type TEXT NOT NULL, -- calibration_due, training_due, audit_scheduled, action_overdue
    title TEXT NOT NULL,
    message TEXT,
    related_to_type TEXT, -- equipment, training, audit, action
    related_to_id INTEGER,
    is_read INTEGER DEFAULT 0,
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ============================================
-- INDEXES for Performance
-- ============================================

CREATE INDEX IF NOT EXISTS idx_users_company ON users(company_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_documents_company ON documents(company_id);
CREATE INDEX IF NOT EXISTS idx_documents_section ON documents(section);
CREATE INDEX IF NOT EXISTS idx_orders_company ON orders(company_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_actions_company ON actions(company_id);
CREATE INDEX IF NOT EXISTS idx_actions_status ON actions(status);
CREATE INDEX IF NOT EXISTS idx_equipment_company ON equipment(company_id);
CREATE INDEX IF NOT EXISTS idx_equipment_status ON equipment(status);
CREATE INDEX IF NOT EXISTS idx_audits_company ON audits(company_id);
CREATE INDEX IF NOT EXISTS idx_nc_company ON non_conformances(company_id);
