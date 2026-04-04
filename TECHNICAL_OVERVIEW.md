# EZISO - Technical Overview

## Architecture Summary

EZISO is a full-stack, multi-tenant web application built with a React single-page application (SPA) frontend and a Node.js/Express REST API backend. It uses a serverless deployment model on AWS with Infrastructure as Code managed through Terraform.

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐     ┌──────────────┐
│   Browser   │────▶│  CloudFront  │────▶│  S3 Bucket  │     │              │
│   (React)   │     │   (CDN)      │     │  (Frontend)  │     │              │
│             │     └──────────────┘     └─────────────┘     │              │
│             │                                               │              │
│             │     ┌──────────────┐     ┌─────────────┐     │   DynamoDB   │
│             │────▶│ API Gateway  │────▶│   Lambda    │────▶│              │
│             │     │  (HTTP API)  │     │  (Express)  │     │              │
└─────────────┘     └──────────────┘     └──────┬──────┘     └──────────────┘
                                                │
                                                ▼
                                         ┌─────────────┐
                                         │  S3 Bucket  │
                                         │  (Files)    │
                                         └─────────────┘
```

---

## Technology Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19.1.1 | UI framework |
| React Router | 7.9.4 | Client-side routing |
| Vite | 7.1.7 | Build tool and dev server |
| Tailwind CSS | 3.4.18 | Utility-first CSS framework |
| Axios | 1.12.2 | HTTP client |
| Zustand | 5.0.8 | State management (available, lightly used) |
| Recharts | 3.3.0 | Data visualisation / charts |
| Heroicons React | 2.2.0 | Icon library |
| Headless UI | 2.2.9 | Accessible UI primitives |

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 20.x | Runtime |
| Express | 5.1.0 | HTTP framework |
| AWS SDK v3 | Latest | DynamoDB and S3 client |
| jsonwebtoken | — | JWT authentication |
| bcryptjs | — | Password hashing (12 salt rounds) |
| Joi | — | Request validation |
| Multer | — | File upload handling (50 MB limit) |
| Pino | — | Structured JSON logging |
| Helmet | — | Security headers |
| serverless-http | — | Lambda adapter for Express |

### Infrastructure
| Technology | Purpose |
|-----------|---------|
| AWS Lambda | Serverless compute |
| API Gateway (HTTP API) | REST API routing and CORS |
| CloudFront | Global CDN with SSL/TLS |
| S3 | Frontend hosting + file storage |
| DynamoDB | NoSQL database (on-demand billing) |
| CloudWatch | Logging and monitoring |
| IAM | Role-based AWS access control |
| Terraform | Infrastructure as Code |

### Development
| Technology | Purpose |
|-----------|---------|
| SQLite | Local development database (40+ tables) |
| ESLint | Code linting |
| PostCSS | Tailwind CSS compilation |

---

## Project Structure

```
EZISO_App/
├── client/                          # React Frontend (SPA)
│   ├── src/
│   │   ├── App.jsx                 # Main app with routing config
│   │   ├── main.jsx                # Entry point
│   │   ├── index.css               # Global styles + Tailwind layers
│   │   ├── pages/                  # Page components (38 screens)
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── OrderDetail.jsx
│   │   │   ├── Documents.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   └── sections/           # ISO section pages (Section1–10)
│   │   ├── components/             # Reusable components
│   │   │   ├── SectionContainer.jsx
│   │   │   └── DocumentList.jsx
│   │   ├── contexts/               # React Context providers
│   │   │   └── AuthContext.jsx
│   │   ├── layouts/                # App shell layout
│   │   │   └── Layout.jsx
│   │   ├── services/               # API client
│   │   │   └── api.js
│   │   └── utils/                  # Utilities
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── server/                          # Node.js Backend
│   ├── index.js                    # Local dev entry point (port 3001)
│   ├── lambda.js                   # AWS Lambda handler (serverless-http)
│   ├── app.js                      # Express app factory
│   ├── src/
│   │   ├── controllers/            # Route handlers
│   │   │   ├── authController.js
│   │   │   ├── companyController.js
│   │   │   ├── planningController.js
│   │   │   ├── contextController.js
│   │   │   ├── peopleController.js
│   │   │   ├── riskController.js
│   │   │   ├── changeController.js
│   │   │   ├── trainingController.js
│   │   │   ├── resourceController.js
│   │   │   ├── operationsController.js
│   │   │   ├── supportController.js
│   │   │   └── dashboardController.js
│   │   ├── services/               # Business logic
│   │   │   ├── auth/
│   │   │   ├── planning/
│   │   │   ├── context/
│   │   │   ├── people/
│   │   │   ├── risk/
│   │   │   ├── change/
│   │   │   ├── training/
│   │   │   ├── resource/
│   │   │   ├── operations/
│   │   │   ├── support/
│   │   │   └── dashboard/
│   │   ├── models/                 # Data access (Repository pattern)
│   │   │   ├── BaseRepository.js   # Generic CRUD operations
│   │   │   └── ... (31 repositories)
│   │   ├── validators/             # Joi validation schemas
│   │   ├── middleware/             # Express middleware
│   │   │   ├── auth.js             # JWT verification
│   │   │   ├── rateLimiter.js      # Rate limiting
│   │   │   └── errorHandler.js     # Global error handling
│   │   ├── routes/                 # Route definitions (v1)
│   │   ├── config/                 # DB, S3, logger config
│   │   └── utils/                  # Response formatting, errors, sanitisation
│   └── package.json
│
├── terraform/                       # Infrastructure as Code
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   ├── terraform.tfvars
│   └── modules/
│       ├── dynamodb/
│       ├── s3/
│       ├── lambda/
│       ├── api_gateway/
│       ├── cloudfront/
│       ├── iam/
│       └── deployment/
│
├── database/
│   ├── schema.sql                  # SQLite schema (40+ tables)
│   └── eziso.db                    # SQLite database file
│
├── scripts/
│   ├── deploy-frontend.sh
│   └── deploy-backend.sh
│
└── docs/                           # Additional documentation
```

---

## Backend Architecture

### Layered Design

```
HTTP Request
    │
    ▼
┌─────────────────┐
│   Middleware     │  Auth, CORS, Helmet, Rate Limiting, Body Parsing
├─────────────────┤
│   Routes        │  URL → Controller mapping
├─────────────────┤
│   Controllers   │  Request parsing, response formatting
├─────────────────┤
│   Services      │  Business logic, orchestration
├─────────────────┤
│   Repositories  │  Data access (DynamoDB / SQLite)
└─────────────────┘
```

### Middleware Stack (in order)

1. **Helmet** — Security headers (XSS, clickjacking, MIME-sniffing protection)
2. **CORS** — Whitelist-based origin validation
3. **Body Parser** — JSON and URL-encoded parsing (10 MB limit)
4. **Request Context** — Generates unique request ID, creates child logger
5. **Authentication** — JWT verification on protected routes
6. **Rate Limiting** — Endpoint-specific rate limits (in-memory store)
7. **Upload** — Multer for multipart/form-data (single file, 50 MB)
8. **Validation** — Joi schema validation
9. **Error Handler** — Global error handling with structured responses

### Repository Pattern

All data access goes through repository classes extending `BaseRepository`, which provides:

```
getById(id)                        — Get by primary key
getByCompanyId(companyId)          — Get single record per company
queryByCompanyId(companyId, opts)  — List items for company (paginated)
create(item)                       — Insert new item (auto timestamps)
update(id, updates)                — Update by ID (auto updated_at)
updateByCompanyId(companyId, data) — Update by company
upsertByCompanyId(companyId, data) — Create or update
delete(id)                         — Delete by ID
```

**31 repository classes** cover all data entities (users, companies, risks, orders, documents, etc.).

### Error Handling

Custom error classes with HTTP status codes:

| Error Class | Status | Usage |
|------------|--------|-------|
| `ValidationError` | 400 | Schema validation failures with field details |
| `UnauthorizedError` | 401 | Authentication failures |
| `ForbiddenError` | 403 | Authorisation failures |
| `NotFoundError` | 404 | Resource not found |
| `ConflictError` | 409 | Duplicate records |
| `TooManyRequestsError` | 429 | Rate limit exceeded |
| `DatabaseError` | 500 | Database operation failures |

### Response Format

**Success:**
```json
{
  "success": true,
  "data": { }
}
```

**Paginated:**
```json
{
  "success": true,
  "data": [ ],
  "meta": {
    "pagination": {
      "limit": 50,
      "nextToken": "<base64-encoded-cursor>",
      "hasMore": true
    }
  }
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "message": "error message",
    "details": [{ "field": "email", "message": "invalid format" }],
    "requestId": "uuid"
  }
}
```

---

## API Endpoints

**Base URL:** `/api/v1`

### Authentication — `/auth`
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/register` | Register company + admin user | No (rate limited: 3/15min) |
| POST | `/login` | Login with email/password | No (rate limited: 5/15min) |
| GET | `/me` | Get current user | Yes |

### Company — `/company`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Get company info |
| PUT | `/` | Update company info |

### Dashboard — `/dashboard`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/stats` | KPI statistics |
| GET | `/recent-orders` | Recent orders list |
| GET | `/notifications` | Notifications |

### Planning — `/planning`
| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/qms-scope` | QMS scope |
| GET/POST | `/quality-policy` | Quality policy |
| GET/POST | `/swot` | SWOT analysis entries |
| GET/POST | `/pestle` | PESTLE analysis entries |
| GET/POST | `/info` | Planning information |

### Context — `/context`
| Method | Path | Description |
|--------|------|-------------|
| GET/POST/DELETE | `/interested-parties` | Interested parties |
| GET/POST | `/info` | Context information |
| GET/POST | `/leadership` | Leadership information |

### People — `/people`
| Method | Path | Description |
|--------|------|-------------|
| GET/POST/PUT/DELETE | `/staff` | Staff register |
| GET/POST | `/organization` | Organisation structure |
| GET | `/users` | Company users |

### Risk — `/risk`
| Method | Path | Description |
|--------|------|-------------|
| GET/POST/PUT/DELETE | `/risks` | Risk register (paginated) |
| GET/POST/PUT/DELETE | `/objectives` | Quality objectives (paginated) |
| GET/POST/PUT/DELETE | `/opportunities` | Opportunities (paginated) |

### Change — `/change`
| Method | Path | Description |
|--------|------|-------------|
| GET/POST/PUT/DELETE | `/` | Change requests (paginated) |

### Training — `/training`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/matrix` | Training matrix |
| GET/POST | `/records` | Training records (paginated) |

### Resource — `/resource`
| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/equipment` | Equipment register (paginated) |
| GET | `/equipment/:id/calibrations` | Equipment calibration history |
| POST | `/calibrations` | Create calibration record |

### Operations — `/operations`
| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/orders` | Orders (paginated) |
| GET | `/orders/:id` | Order detail |
| PUT | `/orders/:id/steps/:stepRecordId` | Complete/update order step |
| GET | `/products` | Products (paginated) |
| GET | `/workflows` | Workflows (paginated) |
| GET | `/workflows/:id/steps` | Workflow steps |
| GET/POST | `/non-conformances` | Non-conformances (paginated) |
| GET/POST/PUT | `/actions` | Actions/CAPA (paginated) |

### Support — `/support`
| Method | Path | Description |
|--------|------|-------------|
| GET/POST/PUT/DELETE | `/documents` | Document control (paginated) |
| GET | `/documents/:id/download` | Presigned download URL |
| GET/POST | `/suppliers` | Suppliers (paginated) |
| GET/POST | `/audits` | Audits (paginated) |

### Health — `/health`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Health check |

---

## Frontend Architecture

### Routing

React Router v7 with protected routes via `AuthContext`. Public routes: `/`, `/login`, `/register`. All other routes require authentication.

**Route structure mirrors ISO sections:**
- `/dashboard` — Main dashboard
- `/documents` — Document control (Section 0)
- `/section-{1-10}` — ISO section landing pages
- `/section-{N}/{feature}` — Sub-features (e.g., `/section-6/risks`, `/section-8/orders/:id`)
- Shortcut routes: `/orders`, `/training`, `/calibration`, `/risks`, `/actions`

### State Management

- **AuthContext** (React Context API) — Authentication state (user, token, login/register/logout)
- **localStorage** — Token and user object persistence
- **Component-level state** — Form data, loading states, API responses (via `useState` / `useEffect`)
- **Zustand** — Available but lightly used; primarily Context API

### API Service Layer

Centralised Axios instance (`services/api.js`):
- Base URL configurable via `VITE_API_URL` env var (default: `http://localhost:3001/api`)
- **Request interceptor** — Automatically attaches `Authorization: Bearer <token>` header
- **Response interceptor** — Unwraps `{ success: true, data: {...} }` envelope, returns `data` directly
- Named export functions for every API call (e.g., `getDashboardStats()`, `createOrder()`, `getRisks()`)

### Component Patterns

- **SectionContainer** — Reusable wrapper for all ISO section pages (section number, title, description, ISO clause reference, action buttons, breadcrumbs)
- **DocumentList** — Reusable document display with search, type filtering, and download
- **Layout** — App shell with collapsible sidebar navigation, mobile hamburger menu, user info footer
- **Modal forms** — Create/edit dialogs for orders, suppliers, audits, risks, documents, etc.
- **Inline forms** — Direct editing for company info, staff, training records

### Styling

Tailwind CSS with custom component layer classes:
- `.btn-primary`, `.btn-secondary` — Button styles
- `.card` — White container with shadow and border
- `.input`, `.label` — Form element styles
- `.badge`, `.badge-{color}` — Status badges (green, yellow, red, blue, gray)
- Primary colour palette: sky blue (50–900 shades)

---

## Database Design

### Development: SQLite (40+ tables)

All tables include:
- `id` — Primary key (integer autoincrement or UUID)
- `company_id` — Foreign key for multi-tenant isolation
- `created_at`, `updated_at` — Timestamps

**Key tables by ISO section:**

| Section | Tables |
|---------|--------|
| Core | `companies`, `users` |
| Section 1 | `company_info` |
| Section 2 | `qms_scope` |
| Section 3 | `quality_policy` |
| Section 4 | `swot_analysis`, `pestle_analysis`, `interested_parties`, `context_information` |
| Section 5 | `leadership_information`, `staff_register`, `organization_structure` |
| Section 6 | `risks`, `opportunities`, `objectives`, `change_requests`, `planning_information` |
| Section 7 | `documents`, `document_history`, `training_matrix`, `training_records`, `equipment`, `calibration_records` |
| Section 8 | `workflows`, `workflow_steps`, `products`, `suppliers`, `orders`, `order_step_records`, `inspection_records`, `materials`, `material_batches` |
| Section 9 | `audits`, `audit_findings`, `management_reviews` |
| Section 10 | `non_conformances`, `corrective_actions`, `actions` |

### Production: DynamoDB (12+ tables)

Table naming convention: `${TABLE_PREFIX}-${tableName}` (e.g., `eziso-prod-users`)

**Features:**
- On-demand billing (no capacity provisioning)
- Point-in-time recovery (35-day backups)
- Server-side encryption (AES-256)
- Global Secondary Indexes (GSI) on `company_id` for multi-tenant queries
- Email GSI on users table for login lookups
- Token-based pagination using `LastEvaluatedKey` (encoded as base64 `nextToken`)

---

## Authentication & Security

### Authentication Flow

1. User submits email/password to `POST /api/v1/auth/login`
2. Server validates credentials against bcryptjs hash (12 salt rounds)
3. Server issues JWT with payload: `{ userId, companyId, role, email }`
4. Token stored in `localStorage` on the client
5. All subsequent API requests include `Authorization: Bearer <token>`
6. Server middleware verifies token on every protected route

### Security Measures

| Layer | Mechanism |
|-------|-----------|
| **Authentication** | JWT with configurable expiry (default 24h) |
| **Password Storage** | bcryptjs with 12 salt rounds |
| **Rate Limiting** | Per-endpoint limits (login: 5/15min, register: 3/15min), in-memory store with periodic cleanup |
| **Account Lockout** | 15-minute lockout after max failed attempts |
| **Input Validation** | Joi schemas on all request bodies |
| **Input Sanitisation** | HTML entity encoding, SQL injection pattern removal, email normalisation |
| **Security Headers** | Helmet.js (XSS protection, clickjacking prevention, MIME-sniffing) |
| **CORS** | Whitelist-based origin validation |
| **Encryption at Rest** | S3 AES-256 server-side encryption, DynamoDB encryption |
| **Encryption in Transit** | TLS 1.2+ enforced via CloudFront |
| **Multi-Tenant Isolation** | All queries filtered by `company_id` from JWT; S3 keys prefixed by company |
| **DDoS Protection** | CloudFront edge protection |

### Password Requirements

- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (`@$!%*?&`)

---

## File Storage

### S3 Structure

```
eziso-prod-files/
└── {companyId}/
    ├── documents/{year}/{month}/{documentId}_{timestamp}_{hash}_{filename}
    ├── training/...
    ├── calibration/...
    └── audits/...
```

### File Operations

- **Upload** — Multer (memory storage) → S3 PutObject with AES-256 encryption
- **Download** — Presigned GET URLs with 1-hour expiry
- **Delete** — S3 DeleteObject when document is removed
- **Allowed types** — PDF, Word (.doc/.docx), Excel (.xls/.xlsx), PowerPoint (.ppt/.pptx), Images (.jpg/.png/.gif), Text (.txt/.csv)
- **Max size** — 50 MB per file
- **Isolation** — Company ID prefix ensures cross-tenant access is impossible

---

## Infrastructure (Terraform)

### AWS Resources

| Resource | Configuration |
|----------|--------------|
| **Lambda** | Node.js 20.x runtime, 256 MB memory, 30s timeout |
| **API Gateway** | HTTP API with CORS configuration |
| **CloudFront** | Global CDN, OAC for S3 origin, custom error pages (SPA routing) |
| **S3 (Frontend)** | Static website hosting, CloudFront OAC access only |
| **S3 (Files)** | Private bucket, AES-256 encryption, lifecycle policies |
| **DynamoDB** | On-demand billing, PITR enabled, encryption at rest |
| **IAM** | Least-privilege roles for Lambda → DynamoDB + S3 |
| **CloudWatch** | Log groups with 14-day retention |

### Deployment

**Frontend:**
```bash
cd client && npm run build
# Upload dist/ to S3 frontend bucket
# Invalidate CloudFront cache
./scripts/deploy-frontend.sh
```

**Backend:**
```bash
cd server && npm ci --production
# Zip and upload to Lambda
# Update Lambda function code
./scripts/deploy-backend.sh
```

### Cost Model

Estimated **$20–50/month** for small-medium usage:
- Lambda: Pay-per-invocation (~$0.20/million requests)
- DynamoDB: On-demand read/write (~$1.25/million reads)
- S3: ~$0.023/GB storage
- CloudFront: ~$0.085/GB transfer
- API Gateway: ~$1.00/million requests

---

## Logging & Monitoring

### Application Logging (Pino)

- Structured JSON output for CloudWatch compatibility
- Log levels: trace, debug, info, warn, error, fatal
- Each request gets a child logger with `requestId`, HTTP method, and path
- Logged events: authentication, CRUD operations, file uploads, rate limiting, errors
- Stack traces included in development mode only

### AWS Monitoring

- **CloudWatch Logs** — Lambda execution logs (14-day retention)
- **CloudWatch Metrics** — Lambda invocations, duration, errors, throttles
- **DynamoDB Metrics** — Read/write capacity, throttled requests
- **API Gateway Metrics** — Request count, latency, 4xx/5xx errors

---

## Environment Variables

### Backend

```
NODE_ENV=production|development
PORT=3001
AWS_REGION=eu-west-2
DYNAMODB_TABLE_PREFIX=eziso-prod
FILE_STORAGE_BUCKET=eziso-prod-files
JWT_SECRET=<random-secret-key>
JWT_EXPIRY=24h
LOG_LEVEL=info
FRONTEND_URL=https://d2ljubskzocxbb.cloudfront.net
```

### Frontend

```
VITE_API_URL=https://<api-gateway-url>/api
```

---

## Local Development

### Backend
```bash
cd server
npm install
node index.js          # Starts Express on http://localhost:3001
```
Uses SQLite database at `database/eziso.db`. Auto-selects SQLite when `NODE_ENV !== 'production'`.

### Frontend
```bash
cd client
npm install
npm run dev            # Starts Vite dev server on http://localhost:5173
```

### Demo Credentials
- **Email:** `admin@nca.com`
- **Password:** `admin123`

### CORS (Development)
Whitelisted origins: `localhost:5173`, `localhost:3000`

---

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| **Serverless (Lambda)** | Low cost at low-medium traffic, zero server management, auto-scaling |
| **DynamoDB over RDS** | On-demand pricing, no connection pooling needed in Lambda, scales to zero |
| **SQLite for development** | Zero setup, portable, schema mirrors production tables |
| **Repository pattern** | Abstracts DynamoDB/SQLite differences behind a common interface |
| **JWT (stateless auth)** | No session store needed, works naturally with Lambda's ephemeral compute |
| **Presigned URLs for files** | Offloads file transfer to S3, reduces Lambda execution time and memory |
| **Multi-tenant via company_id** | Simple, effective isolation without separate databases per tenant |
| **Terraform IaC** | Reproducible infrastructure, version-controlled, supports multiple environments |
| **Vite over CRA** | Faster builds, better dev experience, modern ESM-first tooling |
| **Tailwind CSS** | Rapid UI development, consistent design system, small production bundle |
