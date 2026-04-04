// Returns error message string or null
export function validateField(name, value, formData = {}) {
  const v = typeof value === 'string' ? value.trim() : value;

  switch (name) {
    // ── ACTIONS ────────────────────────────────────────────
    case 'action_title':
      if (!v) return 'Title is required';
      if (v.length < 5) return 'Title must be at least 5 characters';
      if (v.length > 200) return 'Title cannot exceed 200 characters';
      return null;
    case 'action_description':
      if (!v) return 'Description is required';
      if (v.length < 10) return 'Description must be at least 10 characters';
      if (v.length > 2000) return 'Description cannot exceed 2000 characters';
      return null;
    case 'action_assigned_to':
      if (!v) return 'Assigned to is required';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'action_due_date':
      if (!v) return 'Due date is required';
      return null;

    // ── ORDERS ────────────────────────────────────────────
    case 'order_number':
      if (!v) return 'Order number is required';
      if (v.length < 1) return 'Order number is required';
      if (v.length > 100) return 'Cannot exceed 100 characters';
      return null;
    case 'order_customer_name':
      if (!v) return 'Customer name is required';
      if (v.length < 2) return 'Must be at least 2 characters';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'order_product_id':
      if (!v) return 'Product is required';
      return null;
    case 'order_quantity':
      if (!v && v !== 0) return 'Quantity is required';
      if (isNaN(v) || Number(v) <= 0 || !Number.isInteger(Number(v))) return 'Quantity must be a positive whole number';
      return null;

    // ── NON-CONFORMANCES ──────────────────────────────────
    case 'ncr_title':
      if (!v) return 'Title is required';
      if (v.length < 5) return 'Title must be at least 5 characters';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'ncr_description':
      if (!v) return 'Description is required';
      if (v.length < 10) return 'Must be at least 10 characters';
      if (v.length > 2000) return 'Cannot exceed 2000 characters';
      return null;
    case 'ncr_detected_by':
      if (!v) return 'Detected by is required';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'ncr_detection_date':
      if (!v) return 'Detection date is required';
      return null;

    // ── TRAINING ──────────────────────────────────────────
    case 'training_staff_id':
      if (!v) return 'Employee is required';
      return null;
    case 'training_name':
      if (!v) return 'Training name is required';
      if (v.length < 3) return 'Must be at least 3 characters';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'training_date':
      if (!v) return 'Date is required';
      return null;

    // ── SUPPLIERS ─────────────────────────────────────────
    case 'supplier_name':
      if (!v) return 'Supplier name is required';
      if (v.length < 2) return 'Must be at least 2 characters';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'supplier_email':
      if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Must be a valid email address';
      if (v && v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'supplier_phone':
      if (v && v.length > 50) return 'Cannot exceed 50 characters';
      return null;

    // ── AUDITS ────────────────────────────────────────────
    case 'audit_planned_date':
      if (!v) return 'Planned date is required';
      return null;
    case 'finding_description':
      if (!v) return 'Description is required';
      if (v.length > 5000) return 'Cannot exceed 5000 characters';
      return null;

    // ── PRODUCTS ──────────────────────────────────────────
    case 'product_name':
      if (!v) return 'Product name is required';
      if (v.length < 2) return 'Must be at least 2 characters';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'product_code':
      if (!v) return 'Product code is required';
      if (v.length < 1) return 'Product code is required';
      if (v.length > 100) return 'Cannot exceed 100 characters';
      return null;

    // ── WORKFLOWS ─────────────────────────────────────────
    case 'workflow_name':
      if (!v) return 'Workflow name is required';
      if (v.length < 2) return 'Must be at least 2 characters';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'step_name':
      if (!v) return 'Step name is required';
      if (v.length < 2) return 'Must be at least 2 characters';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;

    // ── PURCHASE ORDERS ───────────────────────────────────
    case 'po_number':
      if (!v) return 'PO number is required';
      if (v.length > 100) return 'Cannot exceed 100 characters';
      return null;
    case 'po_supplier_name':
      if (!v) return 'Supplier name is required';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'po_order_date':
      if (!v) return 'Order date is required';
      return null;

    // ── STAFF ─────────────────────────────────────────────
    case 'employee_name':
      if (!v) return 'Employee name is required';
      if (v.length < 2) return 'Must be at least 2 characters';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'employee_position':
      if (!v) return 'Position is required';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;

    // ── STAKEHOLDERS ──────────────────────────────────────
    case 'stakeholder_name':
      if (!v) return 'Name is required';
      if (v.length < 2) return 'Must be at least 2 characters';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;

    // ── MANAGEMENT REVIEW ─────────────────────────────────
    case 'review_date':
      if (!v) return 'Review date is required';
      return null;

    // ── COMMUNICATIONS ────────────────────────────────────
    case 'comm_what':
    case 'comm_when':
    case 'comm_with_whom':
    case 'comm_how':
    case 'comm_who':
      if (!v) return 'This field is required';
      if (v.length < 2) return 'Must be at least 2 characters';
      if (v.length > 500) return 'Cannot exceed 500 characters';
      return null;

    // ── EQUIPMENT / CALIBRATION ───────────────────────────
    case 'equipment_id_code':
      if (!v) return 'Equipment ID is required';
      if (v.length < 2) return 'Must be at least 2 characters';
      if (v.length > 100) return 'Cannot exceed 100 characters';
      return null;
    case 'equipment_name':
      if (!v) return 'Equipment name is required';
      if (v.length < 2) return 'Must be at least 2 characters';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'calibration_date':
      if (!v) return 'Calibration date is required';
      return null;
    case 'calibrated_by':
      if (!v) return 'Calibrated by is required';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;

    // ── DOCUMENTS ─────────────────────────────────────────
    case 'doc_title':
      if (!v) return 'Title is required';
      if (v.length < 3) return 'Must be at least 3 characters';
      if (v.length > 500) return 'Cannot exceed 500 characters';
      return null;
    case 'doc_author':
      if (!v) return 'Author is required';
      if (v.length < 2) return 'Must be at least 2 characters';
      if (v.length > 200) return 'Cannot exceed 200 characters';
      return null;
    case 'doc_reference':
      if (!v) return 'Document reference is required';
      if (!/^[A-Z]{2,4}-\d{1,2}[A-Z]?-?.*$/.test(v)) return 'Format must be like: SOP-4A, DOC-5B, FC-6A';
      if (v.length > 50) return 'Cannot exceed 50 characters';
      return null;
    case 'doc_version':
      if (!v) return 'Version is required';
      if (!/^\d+(\.\d+)?$/.test(v)) return 'Version must be like: 1, 1.0, 2.5';
      return null;

    default:
      return null;
  }
}

// Validate an entire form object, returns {fieldName: errorMsg} or {}
export function validateForm(fieldsMap, formData = {}) {
  const errors = {};
  for (const [fieldKey, value] of Object.entries(fieldsMap)) {
    const error = validateField(fieldKey, value, formData);
    if (error) errors[fieldKey] = error;
  }
  return errors;
}
