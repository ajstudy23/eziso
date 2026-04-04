# EZISO - Functional Overview

## What is EZISO?

EZISO is a web-based platform that helps companies implement, manage, and maintain an **ISO 9001:2015 Quality Management System (QMS)**. It digitises all aspects of quality management — from document control and risk assessment to production tracking and continuous improvement — into a single, centralised application.

**Target Users:**
- Companies seeking or maintaining ISO 9001:2015 certification
- Quality managers responsible for QMS documentation and compliance
- Production staff tracking orders through manufacturing workflows
- Management conducting reviews, audits, and strategic planning
- Quality consultants deploying QMS solutions for clients

**Multi-Tenant Architecture:** EZISO supports multiple companies on a single platform. Each company's data is completely isolated, making it suitable for SaaS deployment where many organisations use the system independently.

---

## User Roles

| Role | Access Level |
|------|-------------|
| **Admin** | Full system access — user management, all QMS sections, system configuration |
| **Quality Manager** | QMS data management, reporting, document control, audits |
| **Production Staff** | Order tracking, workflow step completion, inspection recording |

---

## Application Modules

The application is structured around the 10 clauses of the ISO 9001:2015 standard, plus a dedicated Document Control module.

### Dashboard

The main landing page after login, providing an executive overview of the QMS:

- **KPI Cards** — Active orders, overdue calibrations, training due, and open actions with colour-coded alerts (green = healthy, yellow = attention, red = critical)
- **Recent Orders** — Table of the latest production orders with status, customer, product, and current workflow step
- **Quick Links** — One-click navigation to risks, equipment, and non-conformances

---

### Section 0: Document Control

A master document register providing full lifecycle management for all controlled documents in the QMS.

**Features:**
- Create, edit, and archive documents with metadata (reference, type, version, author, owner, approver)
- 11 document types: SOP, Work Instruction, Form, Policy, Procedure, Flowchart, Spreadsheet, Record, Template, Document, Other
- Document status workflow: Draft → Under Review → Approved → Obsolete → Archived
- File attachment and storage (PDF, Word, Excel, PowerPoint, images — up to 50 MB)
- Secure file download via time-limited URLs
- Advanced search and filtering by title, reference, type, ISO section, and status
- Statistics overview showing total, approved, under-review, and draft document counts
- Version tracking and review date scheduling
- ISO section mapping (each document linked to its relevant ISO clause)

---

### Section 1: Company Introduction

Captures and manages core company information required by the QMS.

**Fields:**
- Company name, industry, location, number of employees, year established
- Products and services description
- Key customers
- Facilities description
- Certifications held

---

### Section 2: QMS Scope & Exclusions

Defines the boundaries of the Quality Management System.

**Features:**
- QMS scope statement and certification scope
- Product/service scope definition
- Inclusion and exclusion areas with justifications
- Geographic scope and process boundaries
- ISO clause 8 exclusion documentation with rationale

---

### Section 3: Quality Policy & Objectives

Documents the organisation's quality policy and high-level objectives.

**Features:**
- Quality policy statement authoring
- Policy approval and review date tracking
- Leadership commitment documentation
- Quality objectives alignment

---

### Section 4: Context of the Organisation

Strategic analysis tools for understanding the organisation's operating environment.

#### SWOT Analysis
- Create and manage Strengths, Weaknesses, Opportunities, and Threats
- Impact ratings for each entry
- Full CRUD (create, read, update, delete) operations

#### PESTLE Analysis
- Analyse Political, Economic, Social, Technological, Legal, and Environmental factors
- Impact assessment for each factor
- Strategic planning input

#### Interested Parties (Stakeholders)
- Register of all interested parties (customers, regulators, suppliers, employees, etc.)
- Fields: party name, category, requirements, needs, influence level, engagement strategy
- Full CRUD operations

#### Context Information
- Internal and external issues documentation
- QMS scope context
- Supporting narrative and analysis

---

### Section 5: Leadership

Manages organisational structure, personnel, and leadership commitments.

#### Leadership Information
- Leadership commitment statements
- Customer focus documentation
- Quality policy responsibilities
- Roles and responsibilities matrix

#### Staff Register
- Employee profiles with name, role, department
- Competency levels and training needs
- Certification tracking
- Full CRUD operations

#### Organisation Chart
- Visual organisational structure
- Reporting lines and hierarchy
- Roles and responsibilities mapping
- Editable structure

---

### Section 6: Planning

Strategic planning tools for risk-based thinking and quality improvement.

#### Risk Register
- Risk identification with description and category (strategic, operational, financial, compliance, reputational)
- Likelihood and impact scoring on a 1–5 scale
- Auto-calculated risk level (likelihood x impact) with colour coding (critical/high = red, medium = yellow, low = green)
- Risk owner assignment
- Mitigation strategy documentation
- Status tracking (open, mitigating, closed)

#### Opportunities Register
- Opportunity identification and categorisation (market, process, technology, partnership, other)
- Cost, time, and risk assessment
- Full CRUD operations

#### Quality Objectives
- Objective definition linked to risks and opportunities
- Progress tracking and measurement
- Target dates and responsible parties
- Full CRUD operations

#### Change Requests
- Change management workflow
- Change description, justification, and impact assessment
- Approval process tracking
- Status management

#### Planning Information
- Strategic documentation supporting the planning approach
- Risk and opportunity methodology

---

### Section 7: Support

Manages support resources required for QMS operation.

#### Training Management
- **Training Matrix** — Shows all employees against all training requirements with completion status
- **Training Records** — Individual records with completion dates, expiry dates, and assessment results
- Refresh scheduling for recurring training
- Competency mapping across the organisation

#### Equipment & Calibration
- Equipment register with fields: equipment ID, name, type, location, calibration requirements
- Calibration scheduling with frequency tracking
- Automatic status calculation:
  - **Calibrated** (green) — next calibration > 30 days away
  - **Due** (yellow) — next calibration within 30 days
  - **Overdue** (red) — past due date
- Calibration certificate tracking and history
- Calibration record creation with results

#### Communication
- Internal communication planning
- Communication method and frequency documentation

#### Section Documents
- Document repository filtered to Section 7

---

### Section 8: Operations

Manages production operations, customer orders, and the supply chain.

#### Order Management
- Create production orders with fields: order number, customer PO, customer name, product, quantity, dates, priority, notes
- Priority levels: Urgent, High, Normal, Low
- Status tracking: Pending, In Progress, Completed, On Hold, Cancelled
- Order list with search and filtering

#### Order Detail & Workflow Tracking
- Visual step-by-step production workflow (e.g., a 16-step chromatography column process)
- Each step displays: name, description, inspection requirement, status
- Step completion with:
  - Inspection results (pass/fail)
  - Measurement recording
  - Notes and observations
- Step history with completion dates and who completed each step
- Full traceability from order creation to delivery

#### Workflows
- Custom workflow definitions with named steps
- Quality inspection gates at critical steps
- Step ordering and sequencing
- Reusable across multiple products

#### Products
- Product catalogue with specifications
- Associated workflow assignment
- Quality requirements documentation

#### Suppliers
- Approved supplier register
- Fields: name, contact person, email, phone, address, products/services supplied
- Quality rating (Excellent, Good, Fair, Poor) with colour-coded badges
- On-time delivery percentage with visual progress bar
- Supplier evaluation and approval status

#### Purchase Orders
- Purchase order tracking and management

---

### Section 9: Performance Evaluation

Tools for evaluating QMS performance and effectiveness.

#### Internal Audit Program
- Schedule audits with fields: type, scope, planned date, auditor, areas
- Audit types: Internal, External, Supplier, Certification
- Audit scope: System, Process, Product, Compliance
- Status tracking: Planned, In Progress, Completed
- Findings counter per audit
- Statistics cards showing planned, in progress, completed, and total findings

#### Management Review
- Management review meeting documentation
- Input and output recording
- Findings and action tracking

#### KPIs
- Infrastructure in place for Key Performance Indicator tracking
- Dashboard integration for real-time metrics

---

### Section 10: Improvement

Drives continuous improvement through non-conformance management and corrective actions.

#### Non-Conformances (NCR)
- NCR creation and tracking
- Fields: NCR number, type, description, associated order, detected by, date, status
- Types: Customer Complaint, Inclusion, Machining, Final Inspection
- Status workflow: Open → Investigating → Corrective Action → Closed
- Links to corrective/preventive actions

#### Corrective & Preventive Actions (CAPA)
- Action register with fields: action number, description, source, assigned to, due date, priority, status
- Source tracking: NCR, Risk, Audit, Management Review
- Priority levels: Critical, High, Medium, Low
- Status: Pending, In Progress, Overdue, Completed
- Root cause analysis documentation
- Effectiveness verification

#### Trend Analysis
- Trend analysis tools for identifying patterns in quality data
- Improvement tracking over time

---

## Authentication & User Management

- **Registration** — Company registration with admin user creation; includes company name, industry, and user details
- **Login** — Email and password authentication with "Remember Me" option
- **Password Security** — Minimum 8 characters with uppercase, lowercase, number, and special character requirements; visual strength meter during registration
- **Session Management** — Persistent login sessions across page refresh
- **Account Protection** — Rate limiting (5 login attempts per 15 minutes), automatic account lockout after repeated failures
- **User List** — View all users within the company

---

## Cross-Cutting Features

| Feature | Description |
|---------|-------------|
| **Multi-Tenancy** | Complete data isolation between companies; each organisation sees only its own data |
| **Role-Based Access** | Different permissions for Admin, Quality Manager, and Production Staff |
| **Responsive Design** | Works on desktop, tablet, and mobile with adaptive navigation |
| **Document Attachments** | File upload and secure download across all sections |
| **Search & Filtering** | Advanced search capabilities on all major data tables |
| **Status Badges** | Colour-coded status indicators throughout the application |
| **Real-Time Validation** | Inline form validation with clear error messaging |
| **Breadcrumb Navigation** | Contextual navigation showing current location in the ISO structure |

---

## Screen Inventory

The application contains **38 distinct user-facing screens**:

| # | Screen | ISO Section |
|---|--------|-------------|
| 1 | Landing Page | — |
| 2 | Login | — |
| 3 | Register | — |
| 4 | Dashboard | — |
| 5 | Documents (Master Register) | Section 0 |
| 6 | Company Information | Section 1 |
| 7 | QMS Scope | Section 2 |
| 8 | Quality Policy | Section 3 |
| 9 | Context Overview | Section 4 |
| 10 | SWOT Analysis | Section 4 |
| 11 | PESTLE Analysis | Section 4 |
| 12 | Stakeholders | Section 4 |
| 13 | Leadership Information | Section 5 |
| 14 | Organisation Chart | Section 5 |
| 15 | Staff Register | Section 5 |
| 16 | Planning Overview | Section 6 |
| 17 | Risk Register | Section 6 |
| 18 | Opportunities | Section 6 |
| 19 | Quality Objectives | Section 6 |
| 20 | Change Requests | Section 6 |
| 21 | Support Overview | Section 7 |
| 22 | Equipment & Calibration | Section 7 |
| 23 | Training Matrix | Section 7 |
| 24 | Communication | Section 7 |
| 25 | Operations Overview | Section 8 |
| 26 | Workflows | Section 8 |
| 27 | Products | Section 8 |
| 28 | Orders List | Section 8 |
| 29 | Order Detail (Workflow) | Section 8 |
| 30 | Suppliers | Section 8 |
| 31 | Purchase Orders | Section 8 |
| 32 | Performance Overview | Section 9 |
| 33 | Internal Audits | Section 9 |
| 34 | Management Review | Section 9 |
| 35 | Improvement Overview | Section 10 |
| 36 | Non-Conformances | Section 10 |
| 37 | Actions (CAPA) | Section 10 |
| 38 | Trend Analysis | Section 10 |

---

## Sample Data

The application ships with pre-loaded sample data for **Northern Cast Acrylics**, including:

- 3 users (Admin, Quality Manager, Production Manager)
- A 16-step Chromatography Column production workflow
- Equipment records (Vernier Caliper, Micrometer, Depth Gauge) with calibration schedules
- Training matrix entries
- Risk, opportunity, and objective records
- Sample orders and supplier data

This allows immediate demonstration and testing without manual data entry.
