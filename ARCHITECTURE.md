# EZISO Solution Architecture

Complete architecture documentation for the EZISO ISO 9001:2015 QMS serverless application on AWS.

## Table of Contents

1. [High-Level Architecture](#high-level-architecture)
2. [Detailed Component Architecture](#detailed-component-architecture)
3. [Data Flow Diagrams](#data-flow-diagrams)
4. [Security Architecture](#security-architecture)
5. [Deployment Architecture](#deployment-architecture)
6. [Database Schema](#database-schema)
7. [API Architecture](#api-architecture)

---

## High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Users[Users/Browsers]
        Mobile[Mobile Devices]
    end

    subgraph "AWS Global Edge - CloudFront CDN"
        CF[CloudFront Distribution<br/>- SSL/TLS Termination<br/>- Global Caching<br/>- DDoS Protection<br/>- WAF Optional]
    end

    subgraph "AWS Region - eu-west-2"
        subgraph "Presentation Layer"
            S3Frontend[S3 Bucket - Frontend<br/>- React SPA<br/>- Static Assets<br/>- Versioned<br/>- Encrypted]
        end

        subgraph "API Layer"
            APIGW[API Gateway HTTP API<br/>- RESTful Endpoints<br/>- CORS Enabled<br/>- Throttling<br/>- CloudWatch Logs]
        end

        subgraph "Compute Layer"
            Lambda[Lambda Function<br/>- Node.js 20<br/>- 512MB Memory<br/>- 30s Timeout<br/>- Auto-scaling]
        end

        subgraph "Data Layer"
            DynamoDB[(DynamoDB<br/>12 Tables<br/>- Multi-tenant<br/>- On-demand billing<br/>- PITR enabled<br/>- Encrypted)]
            S3Files[S3 Bucket - Files<br/>- ISO Documents<br/>- User Uploads<br/>- Versioned<br/>- Lifecycle Policies]
        end

        subgraph "Monitoring"
            CWLogs[CloudWatch Logs<br/>- Lambda Logs<br/>- API Gateway Logs<br/>- 14-day Retention]
            CWMetrics[CloudWatch Metrics<br/>- Invocations<br/>- Errors<br/>- Duration<br/>- Throttles]
        end

        subgraph "Security"
            IAM[IAM Roles<br/>- Lambda Execution<br/>- CloudFront OAC<br/>- GitHub Actions]
            Secrets[Environment Variables<br/>- JWT_SECRET<br/>- Table Names<br/>- Bucket Names]
        end
    end

    Users --> CF
    Mobile --> CF
    CF -->|Static Content| S3Frontend
    CF -->|/api/* requests| APIGW
    APIGW --> Lambda
    Lambda --> DynamoDB
    Lambda --> S3Files
    Lambda --> CWLogs
    Lambda -.Metrics.-> CWMetrics
    IAM -.Permissions.-> Lambda
    IAM -.Permissions.-> S3Frontend
    Secrets -.Config.-> Lambda

    style CF fill:#FF9900
    style S3Frontend fill:#569A31
    style S3Files fill:#569A31
    style APIGW fill:#FF4F8B
    style Lambda fill:#FF9900
    style DynamoDB fill:#4053D6
    style CWLogs fill:#FF4F8B
    style CWMetrics fill:#FF4F8B
```

---

## Detailed Component Architecture

### Frontend Architecture

```mermaid
graph LR
    subgraph "React Application"
        Router[React Router<br/>- Section Navigation<br/>- Protected Routes<br/>- Auth Guards]

        subgraph "State Management"
            Context[React Context<br/>- Auth State<br/>- User Data<br/>- Company Data]
            LocalStorage[Local Storage<br/>- JWT Token<br/>- User Preferences]
        end

        subgraph "Pages - ISO Sections"
            Sec1[Section 1<br/>Company Info]
            Sec2[Section 2<br/>Scope]
            Sec3[Section 3<br/>Quality Policy]
            Sec4[Section 4<br/>Context<br/>- SWOT<br/>- PESTLE<br/>- Stakeholders]
            Sec5[Section 5<br/>Leadership<br/>- Org Chart<br/>- Staff]
            Sec6[Section 6<br/>Planning<br/>- Risks<br/>- Opportunities<br/>- Objectives<br/>- Changes]
        end

        subgraph "Components"
            Layout[Layout Components<br/>- Header<br/>- Sidebar<br/>- Footer]
            Forms[Form Components<br/>- Input Fields<br/>- Validation<br/>- Error Handling]
            Tables[Data Tables<br/>- Sorting<br/>- Filtering<br/>- Pagination]
        end

        subgraph "Services"
            API[API Service<br/>- axios instance<br/>- JWT interceptor<br/>- Error handling]
            Auth[Auth Service<br/>- Login/Logout<br/>- Token refresh<br/>- Role checks]
        end
    end

    Router --> Sec1 & Sec2 & Sec3 & Sec4 & Sec5 & Sec6
    Sec1 & Sec2 & Sec3 & Sec4 & Sec5 & Sec6 --> Forms & Tables
    Forms & Tables --> API
    API --> Auth
    Auth --> Context
    Context --> LocalStorage

    style Router fill:#61DAFB
    style Context fill:#764ABC
    style API fill:#FF6C37
    style Sec6 fill:#00D084
```

### Backend API Architecture

```mermaid
graph TB
    subgraph "API Gateway"
        APIGW[HTTP API Gateway]
        Routes[Routes<br/>GET /api/*<br/>POST /api/*<br/>PUT /api/*<br/>DELETE /api/*]
        CORS[CORS Handler<br/>Origins: *<br/>Methods: All<br/>Headers: All]
    end

    subgraph "Lambda Handler"
        Handler[Main Handler<br/>index.handler]

        subgraph "Middleware"
            AuthMiddleware[Authentication<br/>- JWT Validation<br/>- Token Decode<br/>- User/Company ID]
            ErrorMiddleware[Error Handler<br/>- Try/Catch<br/>- Status Codes<br/>- Error Messages]
        end

        subgraph "Route Controllers"
            AuthController[Auth Controller<br/>- /api/auth/login<br/>- /api/auth/register<br/>- /api/auth/me]

            UserController[User Controller<br/>- GET /api/users<br/>- POST /api/users<br/>- PUT /api/users/:id<br/>- DELETE /api/users/:id]

            Section4Controller[Section 4 APIs<br/>- Context Info<br/>- SWOT<br/>- PESTLE<br/>- Stakeholders]

            Section5Controller[Section 5 APIs<br/>- Leadership<br/>- Org Chart<br/>- Staff]

            Section6Controller[Section 6 APIs<br/>- Risks CRUD<br/>- Opportunities CRUD<br/>- Objectives CRUD<br/>- Change Requests CRUD<br/>- Planning Info]
        end

        subgraph "Data Access Layer"
            DynamoClient[DynamoDB Client<br/>- AWS SDK v3<br/>- Query/Scan<br/>- Batch Operations]
            S3Client[S3 Client<br/>- Upload/Download<br/>- Presigned URLs<br/>- Delete]
        end

        subgraph "Business Logic"
            RiskCalc[Risk Calculations<br/>Likelihood × Consequences<br/>= Risk Score 1-25]
            OppCalc[Opportunity Scoring<br/>Cost + Time + Risk<br/>= Score 3-15]
            JWT[JWT Service<br/>- Sign Tokens<br/>- Verify Tokens<br/>- Extract Claims]
        end
    end

    APIGW --> Routes
    Routes --> CORS
    CORS --> Handler
    Handler --> AuthMiddleware
    AuthMiddleware --> ErrorMiddleware
    ErrorMiddleware --> AuthController & UserController & Section4Controller & Section5Controller & Section6Controller

    Section6Controller --> RiskCalc & OppCalc
    AuthController --> JWT

    AuthController & UserController & Section4Controller & Section5Controller & Section6Controller --> DynamoClient & S3Client

    style APIGW fill:#FF4F8B
    style Handler fill:#FF9900
    style AuthMiddleware fill:#DD344C
    style Section6Controller fill:#00D084
    style DynamoClient fill:#4053D6
    style S3Client fill:#569A31
```

### Database Architecture

```mermaid
erDiagram
    COMPANIES ||--o{ USERS : has
    COMPANIES ||--o{ CONTEXT_INFO : has
    COMPANIES ||--o{ INTERESTED_PARTIES : has
    COMPANIES ||--o{ LEADERSHIP_INFO : has
    COMPANIES ||--o{ RISKS : has
    COMPANIES ||--o{ OPPORTUNITIES : has
    COMPANIES ||--o{ OBJECTIVES : has
    COMPANIES ||--o{ CHANGE_REQUESTS : has
    COMPANIES ||--o{ PLANNING_INFO : has
    COMPANIES ||--o{ NON_CONFORMANCES : has
    COMPANIES ||--o{ ACTIONS : has

    RISKS ||--o{ OBJECTIVES : "linked to"
    OPPORTUNITIES ||--o{ OBJECTIVES : "linked to"

    COMPANIES {
        string id PK
        string company_name
        string industry
        string address
        datetime created_at
        datetime updated_at
    }

    USERS {
        string id PK
        string company_id FK
        string email GSI
        string password_hash
        string first_name
        string last_name
        string role
        datetime created_at
        datetime updated_at
    }

    RISKS {
        string id PK
        string company_id FK "GSI"
        string source_of_risk
        date date_identified
        string identified_hazard_risk
        string current_controls
        number likelihood "1-5"
        number consequences "1-5"
        number risk_score "auto: likelihood × consequences"
        string risk_level "auto: Very Low to Very High"
        string will_risk_be_pursued "Yes/No"
        string objective
        date date_set
        string plan_to_achieve_objective
        string required_resources
        string responsibility
        date to_be_completed_by
        string verification_of_completion
        date completion_date
        string status
        datetime created_at
        datetime updated_at
    }

    OPPORTUNITIES {
        string id PK
        string company_id FK "GSI"
        string source_of_opportunity
        date date_identified
        string identified_opportunity
        number cost_involved "1-5"
        number time_involved "1-5"
        number possible_risk_associated "1-5"
        number overall_risk_score "auto: sum of 3"
        string will_opportunity_be_pursued "Yes/No"
        string objective
        date date_set
        string plan_to_achieve_objective
        string required_resources
        string responsibility
        date to_be_completed_by
        string verification_of_completion
        string status
        datetime created_at
        datetime updated_at
    }

    OBJECTIVES {
        string id PK
        string company_id FK "GSI"
        string linked_to_id
        string linked_to_type "risk/opportunity"
        string objective_description
        string target
        date deadline
        number progress "0-100"
        string status
        datetime created_at
        datetime updated_at
    }

    CHANGE_REQUESTS {
        string id PK
        string company_id FK "GSI"
        string title
        string type
        date date
        string version
        string processes_affected
        string change_requested_by
        string reason_for_change
        string proposed_changes
        string impact_assessment
        string decision "APPROVED/REJECTED/MODIFIED"
        string rejection_reason
        string modified_by_process_owners
        string implementation_plan "JSON array"
        string request_prepared_by
        string request_prepared_position
        string request_agreed_by
        string request_agreed_position
        date request_agreed_date
        string completed_by
        string completed_position
        date completion_date
        datetime created_at
        datetime updated_at
    }

    PLANNING_INFO {
        string company_id PK
        string risk_opportunity_approach
        string objectives_approach
        string change_management_approach
        string planning_overview
        datetime created_at
        datetime updated_at
    }

    CONTEXT_INFO {
        string company_id PK
        string internal_issues
        string external_issues
        string qms_scope
        string processes
        datetime created_at
        datetime updated_at
    }

    INTERESTED_PARTIES {
        string id PK
        string company_id FK "GSI"
        string party_name
        string party_type
        string requirements
        string how_addressed
        datetime created_at
        datetime updated_at
    }

    LEADERSHIP_INFO {
        string company_id PK
        string quality_policy
        string leadership_commitment
        string customer_focus
        string roles_responsibilities
        datetime created_at
        datetime updated_at
    }

    NON_CONFORMANCES {
        string id PK
        string company_id FK "GSI"
        string ncr_number
        date date_raised
        string description
        string severity
        string raised_by
        string status
        datetime created_at
        datetime updated_at
    }

    ACTIONS {
        string id PK
        string company_id FK "GSI"
        string action_type "corrective/preventive"
        string description
        string root_cause
        string action_plan
        string assigned_to
        date due_date
        string status
        datetime created_at
        datetime updated_at
    }
```

---

## Data Flow Diagrams

### User Login Flow

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant CloudFront
    participant S3
    participant APIGateway
    participant Lambda
    participant DynamoDB

    User->>Browser: Enter credentials
    Browser->>CloudFront: POST /api/auth/login
    CloudFront->>APIGateway: Forward request
    APIGateway->>Lambda: Invoke handler
    Lambda->>DynamoDB: Query users by email (GSI)
    DynamoDB-->>Lambda: User record
    Lambda->>Lambda: Verify password (bcrypt)
    Lambda->>Lambda: Generate JWT token
    Lambda-->>APIGateway: {token, user}
    APIGateway-->>CloudFront: 200 OK
    CloudFront-->>Browser: Response
    Browser->>Browser: Store JWT in localStorage
    Browser->>Browser: Redirect to dashboard
    Browser-->>User: Show dashboard
```

### Risk Creation Flow (Section 6)

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant CloudFront
    participant APIGateway
    participant Lambda
    participant DynamoDB

    User->>Frontend: Fill risk form
    User->>Frontend: Select Likelihood: 4
    User->>Frontend: Select Consequences: 5
    Frontend->>Frontend: Calculate preview<br/>Score = 4 × 5 = 20<br/>Level = High
    User->>Frontend: Click "Create Risk"

    Frontend->>CloudFront: POST /api/risks<br/>Authorization: Bearer {JWT}
    CloudFront->>APIGateway: Forward request
    APIGateway->>Lambda: Invoke with payload

    Lambda->>Lambda: Verify JWT
    Lambda->>Lambda: Extract company_id & user_id
    Lambda->>Lambda: Calculate risk_score = 4 × 5 = 20
    Lambda->>Lambda: Determine risk_level = "High"

    Lambda->>DynamoDB: PutItem to risks table
    Note over Lambda,DynamoDB: Triggers auto-calculate risk_score & risk_level
    DynamoDB-->>Lambda: Success

    Lambda-->>APIGateway: {id, risk_score, risk_level}
    APIGateway-->>CloudFront: 200 OK
    CloudFront-->>Frontend: Response
    Frontend->>Frontend: Update risks list
    Frontend-->>User: Show success message
```

### File Upload Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant CloudFront
    participant APIGateway
    participant Lambda
    participant S3Files
    participant DynamoDB

    User->>Frontend: Select file to upload
    Frontend->>CloudFront: POST /api/files/presigned-url<br/>filename, contentType
    CloudFront->>APIGateway: Forward
    APIGateway->>Lambda: Invoke

    Lambda->>Lambda: Verify JWT
    Lambda->>Lambda: Generate unique filename<br/>{company_id}/{timestamp}_{filename}
    Lambda->>S3Files: Generate presigned POST URL
    S3Files-->>Lambda: Presigned URL (15 min expiry)
    Lambda-->>APIGateway: {uploadUrl, fields}
    APIGateway-->>CloudFront: Response
    CloudFront-->>Frontend: Presigned URL

    Frontend->>S3Files: POST multipart/form-data<br/>Direct upload (bypasses Lambda)
    S3Files-->>Frontend: 204 Success

    Frontend->>CloudFront: POST /api/documents<br/>{filename, fileKey, metadata}
    CloudFront->>APIGateway: Forward
    APIGateway->>Lambda: Invoke
    Lambda->>DynamoDB: PutItem to documents table
    DynamoDB-->>Lambda: Success
    Lambda-->>Frontend: {documentId}

    Frontend-->>User: Upload complete
```

### Multi-Tenant Data Isolation

```mermaid
sequenceDiagram
    participant CompanyA User
    participant CompanyB User
    participant Lambda
    participant DynamoDB

    Note over CompanyA User,DynamoDB: Company A User Request
    CompanyA User->>Lambda: GET /api/risks<br/>JWT: {userId: 1, companyId: "A"}
    Lambda->>Lambda: Decode JWT<br/>Extract companyId = "A"
    Lambda->>DynamoDB: Query risks<br/>WHERE company_id = "A"
    DynamoDB-->>Lambda: Risks for Company A only
    Lambda-->>CompanyA User: Company A risks

    Note over CompanyB User,DynamoDB: Company B User Request (Concurrent)
    CompanyB User->>Lambda: GET /api/risks<br/>JWT: {userId: 5, companyId: "B"}
    Lambda->>Lambda: Decode JWT<br/>Extract companyId = "B"
    Lambda->>DynamoDB: Query risks<br/>WHERE company_id = "B"
    DynamoDB-->>Lambda: Risks for Company B only
    Lambda-->>CompanyB User: Company B risks

    Note over CompanyA User,DynamoDB: Data Isolation Enforced<br/>Company A never sees Company B data
```

---

## Security Architecture

### Authentication & Authorization Flow

```mermaid
graph TB
    subgraph "Client Side"
        User[User]
        Browser[Browser/App]
        LocalStorage[Local Storage<br/>JWT Token]
    end

    subgraph "Edge Security"
        CloudFront[CloudFront<br/>- HTTPS Only<br/>- TLS 1.2+]
        WAF[AWS WAF Optional<br/>- Rate Limiting<br/>- SQL Injection<br/>- XSS Protection]
    end

    subgraph "API Security"
        APIGW[API Gateway<br/>- Throttling 2000/sec<br/>- CORS Configured]
        Lambda[Lambda<br/>Auth Middleware]

        subgraph "JWT Validation"
            JWTVerify[Verify JWT Signature]
            JWTDecode[Decode Payload]
            JWTExpiry[Check Expiration]
        end
    end

    subgraph "Data Security"
        CompanyCheck[Verify company_id<br/>from JWT matches<br/>requested resource]
        RoleCheck[Check user role<br/>admin/user permissions]
    end

    subgraph "Data Layer Security"
        DynamoDB[(DynamoDB<br/>- Encryption at Rest<br/>- VPC Endpoints Optional)]
        S3[(S3<br/>- Encryption at Rest<br/>- Bucket Policies<br/>- No Public Access)]
        IAM[IAM Roles<br/>- Least Privilege<br/>- No Hardcoded Credentials]
    end

    User --> Browser
    Browser --> LocalStorage
    Browser -->|HTTPS| CloudFront
    CloudFront --> WAF
    WAF --> APIGW
    APIGW --> Lambda
    Lambda --> JWTVerify
    JWTVerify --> JWTDecode
    JWTDecode --> JWTExpiry
    JWTExpiry --> CompanyCheck
    CompanyCheck --> RoleCheck
    RoleCheck --> DynamoDB & S3
    IAM -.Permissions.-> Lambda
    IAM -.Permissions.-> DynamoDB
    IAM -.Permissions.-> S3

    style CloudFront fill:#FF9900
    style WAF fill:#DD344C
    style JWTVerify fill:#00D084
    style CompanyCheck fill:#00D084
    style DynamoDB fill:#4053D6
    style S3 fill:#569A31
    style IAM fill:#FF9900
```

### Security Layers

```mermaid
graph LR
    subgraph "Layer 1: Network Security"
        HTTPS[HTTPS/TLS 1.2+]
        CloudFrontSSL[CloudFront SSL]
        VPC[VPC Optional]
    end

    subgraph "Layer 2: Edge Protection"
        WAF2[AWS WAF]
        DDoS[Shield Standard]
        RateLimit[Rate Limiting]
    end

    subgraph "Layer 3: Authentication"
        JWT2[JWT Tokens]
        BcryptPass[Bcrypt Passwords]
        TokenExpiry[Token Expiration]
    end

    subgraph "Layer 4: Authorization"
        RoleBasedAccess[Role-Based Access]
        CompanyIsolation[Multi-Tenant Isolation]
        ResourceOwnership[Resource Ownership]
    end

    subgraph "Layer 5: Data Protection"
        EncryptRest[Encryption at Rest]
        EncryptTransit[Encryption in Transit]
        Versioning[S3 Versioning]
        PITR[DynamoDB PITR]
    end

    subgraph "Layer 6: Audit & Monitoring"
        CloudWatchLogs2[CloudWatch Logs]
        CloudTrail[CloudTrail Optional]
        Alarms[CloudWatch Alarms]
    end

    HTTPS --> JWT2
    CloudFrontSSL --> WAF2
    WAF2 --> RoleBasedAccess
    JWT2 --> CompanyIsolation
    RoleBasedAccess --> EncryptRest
    CompanyIsolation --> CloudWatchLogs2

    style HTTPS fill:#00D084
    style WAF2 fill:#DD344C
    style JWT2 fill:#00D084
    style CompanyIsolation fill:#00D084
    style EncryptRest fill:#4053D6
```

---

## Deployment Architecture

### CI/CD Pipeline

```mermaid
graph LR
    subgraph "Development"
        Dev[Developer]
        Git[Git Commit]
        GitHub[GitHub Repository]
    end

    subgraph "CI/CD - GitHub Actions Optional"
        Trigger[Push to main]
        BuildFE[Build Frontend<br/>npm run build]
        BuildBE[Package Backend<br/>zip function]
        Tests[Run Tests<br/>npm test]
    end

    subgraph "Deployment"
        S3Deploy[Deploy to S3<br/>aws s3 sync]
        LambdaDeploy[Deploy to Lambda<br/>aws lambda update]
        CFInvalidate[Invalidate CloudFront<br/>aws cloudfront create-invalidation]
    end

    subgraph "AWS Production"
        S3Bucket[S3 Frontend Bucket]
        LambdaFunc[Lambda Function]
        CloudFrontDist[CloudFront Distribution]
    end

    subgraph "Verification"
        HealthCheck[Health Check<br/>/api/health]
        E2ETests[E2E Tests Optional]
        Rollback[Rollback if Failed]
    end

    Dev --> Git
    Git --> GitHub
    GitHub --> Trigger
    Trigger --> BuildFE & BuildBE & Tests
    Tests -->|Pass| S3Deploy & LambdaDeploy
    S3Deploy --> S3Bucket
    LambdaDeploy --> LambdaFunc
    S3Bucket --> CFInvalidate
    CFInvalidate --> CloudFrontDist
    CloudFrontDist --> HealthCheck
    HealthCheck -->|Fail| Rollback
    HealthCheck -->|Pass| E2ETests

    style Tests fill:#00D084
    style HealthCheck fill:#00D084
    style Rollback fill:#DD344C
```

### Infrastructure as Code Flow

```mermaid
graph TB
    subgraph "Terraform Configuration"
        TFMain[main.tf<br/>Root Module]
        TFVars[terraform.tfvars<br/>Configuration]

        subgraph "Modules"
            ModDynamo[DynamoDB Module<br/>12 Tables]
            ModS3[S3 Module<br/>3 Buckets]
            ModLambda[Lambda Module<br/>API Function]
            ModAPI[API Gateway Module]
            ModCF[CloudFront Module]
            ModIAM[IAM Module]
        end
    end

    subgraph "Terraform State"
        TFState[terraform.tfstate<br/>Local or S3 Backend]
        TFLock[DynamoDB Lock Optional]
    end

    subgraph "AWS Resources"
        DynamoTables[DynamoDB Tables]
        S3Buckets[S3 Buckets]
        LambdaFunctions[Lambda Functions]
        APIGateway[API Gateway]
        CloudFront[CloudFront]
        IAMRoles[IAM Roles]
    end

    subgraph "Operations"
        Plan[terraform plan]
        Apply[terraform apply]
        Destroy[terraform destroy]
    end

    TFMain --> ModDynamo & ModS3 & ModLambda & ModAPI & ModCF & ModIAM
    TFVars -.Config.-> TFMain

    Plan --> TFState
    TFState --> Apply
    Apply --> DynamoTables & S3Buckets & LambdaFunctions & APIGateway & CloudFront & IAMRoles

    Destroy -.Delete.-> DynamoTables & S3Buckets & LambdaFunctions & APIGateway & CloudFront & IAMRoles

    TFLock -.Lock.-> TFState

    style Plan fill:#844FBA
    style Apply fill:#00D084
    style Destroy fill:#DD344C
    style TFState fill:#4053D6
```

---

## API Architecture

### RESTful API Endpoints

```mermaid
graph TB
    subgraph "Authentication"
        Login[POST /api/auth/login]
        Register[POST /api/auth/register]
        Me[GET /api/auth/me]
    end

    subgraph "User Management"
        GetUsers[GET /api/users]
        CreateUser[POST /api/users]
        UpdateUser[PUT /api/users/:id]
        DeleteUser[DELETE /api/users/:id]
    end

    subgraph "Section 4 - Context"
        GetContext[GET /api/context-information]
        UpdateContext[PUT /api/context-information]
        GetStakeholders[GET /api/interested-parties]
        CreateStakeholder[POST /api/interested-parties]
    end

    subgraph "Section 5 - Leadership"
        GetLeadership[GET /api/leadership-information]
        UpdateLeadership[PUT /api/leadership-information]
    end

    subgraph "Section 6 - Planning"
        direction TB

        subgraph "Risks - SS-6A"
            GetRisks[GET /api/risks]
            CreateRisk[POST /api/risks<br/>Auto-calc: risk_score<br/>Auto-calc: risk_level]
            UpdateRisk[PUT /api/risks/:id]
            DeleteRisk[DELETE /api/risks/:id]
        end

        subgraph "Opportunities - SS-6B"
            GetOpps[GET /api/opportunities]
            CreateOpp[POST /api/opportunities<br/>Auto-calc: overall_risk_score]
            UpdateOpp[PUT /api/opportunities/:id]
            DeleteOpp[DELETE /api/opportunities/:id]
        end

        subgraph "Objectives"
            GetObjectives[GET /api/objectives]
            CreateObjective[POST /api/objectives<br/>Link to risk/opportunity]
            UpdateObjective[PUT /api/objectives/:id]
            DeleteObjective[DELETE /api/objectives/:id]
        end

        subgraph "Change Requests - REC-6A"
            GetChanges[GET /api/change-requests]
            CreateChange[POST /api/change-requests]
            UpdateChange[PUT /api/change-requests/:id]
            DeleteChange[DELETE /api/change-requests/:id]
        end

        GetPlanningInfo[GET /api/planning-information]
        UpdatePlanningInfo[PUT /api/planning-information]
    end

    style CreateRisk fill:#FF9900
    style CreateOpp fill:#FF9900
    style CreateObjective fill:#FF9900
    style CreateChange fill:#FF9900
```

### Request/Response Flow

```mermaid
sequenceDiagram
    participant Client
    participant CloudFront
    participant APIGateway
    participant Lambda
    participant DynamoDB

    Note over Client,DynamoDB: Successful Request Flow

    Client->>CloudFront: POST /api/risks<br/>Headers: Authorization, Content-Type<br/>Body: {risk data}
    CloudFront->>APIGateway: Forward with headers
    APIGateway->>Lambda: Invoke with event:<br/>{httpMethod, path, headers, body}

    Lambda->>Lambda: 1. Parse event
    Lambda->>Lambda: 2. Authenticate (verify JWT)
    Lambda->>Lambda: 3. Extract company_id from JWT
    Lambda->>Lambda: 4. Validate request body
    Lambda->>Lambda: 5. Calculate risk_score & risk_level

    Lambda->>DynamoDB: PutItem with auto-calculated fields
    DynamoDB-->>Lambda: {Item created, id: "123"}

    Lambda->>Lambda: Format response
    Lambda-->>APIGateway: {statusCode: 200, body: {id, risk_score, risk_level}}
    APIGateway-->>CloudFront: Response
    CloudFront-->>Client: 200 OK {id: "123", risk_score: 20, risk_level: "High"}

    Note over Client,DynamoDB: Error Handling Flow

    Client->>CloudFront: POST /api/risks<br/>Invalid JWT
    CloudFront->>APIGateway: Forward
    APIGateway->>Lambda: Invoke
    Lambda->>Lambda: Verify JWT → FAIL
    Lambda-->>APIGateway: {statusCode: 401, body: {error: "Invalid token"}}
    APIGateway-->>CloudFront: Response
    CloudFront-->>Client: 401 Unauthorized
```

---

## Scaling & Performance Architecture

### Auto-Scaling Components

```mermaid
graph TB
    subgraph "Traffic Load"
        LowTraffic[Low Traffic<br/>10 req/min]
        MediumTraffic[Medium Traffic<br/>100 req/min]
        HighTraffic[High Traffic<br/>1000 req/min]
        SpikeTraffic[Spike Traffic<br/>10000 req/min]
    end

    subgraph "CloudFront Scaling"
        CF[CloudFront<br/>Auto-scales globally<br/>225+ Edge Locations]
        CFCache[Cache Hit Ratio<br/>80-90%<br/>Reduces backend load]
    end

    subgraph "Lambda Scaling"
        Lambda1[Lambda Instance 1]
        Lambda2[Lambda Instance 2]
        Lambda3[Lambda Instance 3]
        LambdaN[Lambda Instance N<br/>Up to 1000 concurrent]
    end

    subgraph "DynamoDB Scaling"
        DynamoOnDemand[DynamoDB On-Demand<br/>Auto-scales Read/Write<br/>No provisioning needed]
        DynamoCache[DAX Optional<br/>Microsecond latency<br/>In-memory cache]
    end

    subgraph "Performance Metrics"
        P50[P50: < 50ms]
        P95[P95: < 200ms]
        P99[P99: < 500ms]
    end

    LowTraffic --> CF --> Lambda1 --> DynamoOnDemand
    MediumTraffic --> CF --> Lambda1 & Lambda2 --> DynamoOnDemand
    HighTraffic --> CF --> Lambda1 & Lambda2 & Lambda3 --> DynamoOnDemand
    SpikeTraffic --> CF --> Lambda1 & Lambda2 & Lambda3 & LambdaN --> DynamoOnDemand

    CF --> CFCache
    DynamoOnDemand -.Optional.-> DynamoCache

    Lambda1 & Lambda2 & Lambda3 & LambdaN -.Metrics.-> P50 & P95 & P99

    style CF fill:#FF9900
    style DynamoOnDemand fill:#4053D6
    style P50 fill:#00D084
    style P95 fill:#00D084
    style P99 fill:#00D084
```

### Caching Strategy

```mermaid
graph LR
    subgraph "Client Side"
        BrowserCache[Browser Cache<br/>Static Assets: 1 year<br/>index.html: No cache]
    end

    subgraph "Edge Cache - CloudFront"
        CFCache[CloudFront Cache<br/>Static: 24 hours<br/>API: No cache<br/>TTL configurable]
    end

    subgraph "Application Cache Optional"
        LambdaCache[Lambda Container Reuse<br/>DB connections<br/>JWT public key]
        DAX[DynamoDB DAX<br/>Microsecond reads<br/>Optional]
    end

    subgraph "Database"
        DynamoDB[(DynamoDB<br/>Single-digit ms<br/>No caching)]
    end

    BrowserCache -->|Cache Miss| CFCache
    CFCache -->|Cache Miss| LambdaCache
    LambdaCache --> DAX
    DAX -->|Cache Miss| DynamoDB

    style BrowserCache fill:#61DAFB
    style CFCache fill:#FF9900
    style DAX fill:#4053D6
    style DynamoDB fill:#4053D6
```

---

## Disaster Recovery Architecture

```mermaid
graph TB
    subgraph "Production Environment"
        ProdData[(Production Data<br/>DynamoDB Tables<br/>S3 Files)]
    end

    subgraph "Backup Mechanisms"
        PITR[Point-in-Time Recovery<br/>DynamoDB<br/>35 days continuous backups]
        S3Versioning[S3 Versioning<br/>All file versions retained<br/>Can restore any version]
        TFState[Terraform State<br/>Infrastructure as Code<br/>Version controlled]
    end

    subgraph "Backup Schedule"
        OnDemandBackup[On-Demand Backups<br/>Manual snapshots<br/>Retain indefinitely]
        AutoBackup[Automated Backups<br/>Daily snapshots<br/>30-day retention]
    end

    subgraph "Recovery Scenarios"
        TableRestore[Table Restore<br/>Restore to any point<br/>in last 35 days]
        FileRestore[File Restore<br/>Restore deleted files<br/>from versions]
        InfraRestore[Infrastructure Restore<br/>terraform apply<br/>from git history]
    end

    subgraph "Monitoring & Alerts"
        CWAlarms[CloudWatch Alarms<br/>- Lambda errors<br/>- DynamoDB throttles<br/>- API 5xx errors]
        SNS[SNS Notifications<br/>Email/SMS alerts]
    end

    ProdData --> PITR
    ProdData --> S3Versioning
    ProdData --> OnDemandBackup
    ProdData --> AutoBackup

    PITR --> TableRestore
    S3Versioning --> FileRestore
    TFState --> InfraRestore

    ProdData --> CWAlarms
    CWAlarms --> SNS

    style PITR fill:#00D084
    style S3Versioning fill:#00D084
    style TFState fill:#844FBA
    style CWAlarms fill:#FF4F8B
```

---

## Cost Architecture

```mermaid
graph TB
    subgraph "Monthly Cost Breakdown - Small Usage"
        DynamoCost[DynamoDB<br/>On-Demand<br/>~$5-10/month<br/>25GB free tier]

        LambdaCost[Lambda<br/>1M requests free<br/>~$5-15/month<br/>400,000 GB-seconds free]

        S3Cost[S3 Storage<br/>~$1-5/month<br/>5GB free tier first year]

        CFCost[CloudFront<br/>~$5-20/month<br/>1TB free tier first year]

        APICost[API Gateway<br/>~$3-10/month<br/>1M requests free tier]

        LogsCost[CloudWatch<br/>~$1-3/month<br/>5GB ingestion free]
    end

    subgraph "Cost Optimization Strategies"
        OnDemand[DynamoDB On-Demand<br/>Pay per request<br/>No idle costs]

        S3Lifecycle[S3 Lifecycle Policies<br/>Old versions → Glacier<br/>Auto-delete after 1 year]

        LogRetention[Log Retention 14 days<br/>Auto-delete old logs<br/>Reduce storage costs]

        CFPriceClass[CloudFront PriceClass_100<br/>North America + Europe<br/>Lower cost than global]

        LambdaOptimize[Lambda Optimization<br/>512MB memory<br/>30s timeout<br/>Right-sized]
    end

    subgraph "Total Monthly Cost"
        SmallUsage[< 10 companies<br/>< 100 users<br/>$20-50/month]

        MediumUsage[10-50 companies<br/>100-500 users<br/>$60-165/month]

        LargeUsage[> 50 companies<br/>> 500 users<br/>$165-500/month]
    end

    DynamoCost & LambdaCost & S3Cost & CFCost & APICost & LogsCost --> SmallUsage
    OnDemand & S3Lifecycle & LogRetention & CFPriceClass & LambdaOptimize -.Optimizes.-> SmallUsage
    SmallUsage -.Scales to.-> MediumUsage -.Scales to.-> LargeUsage

    style OnDemand fill:#00D084
    style S3Lifecycle fill:#00D084
    style LogRetention fill:#00D084
    style SmallUsage fill:#00D084
```

---

## Summary

This architecture provides:

✅ **Serverless & Scalable** - Auto-scales from 1 to 1M+ users
✅ **Cost-Optimized** - Pay only for what you use ($20-50/month for small usage)
✅ **Highly Available** - Multi-AZ, 99.99% uptime SLA
✅ **Secure** - Multi-layer security, encryption, JWT auth, multi-tenant isolation
✅ **ISO Compliant** - Supports ISO 9001:2015 requirements
✅ **Multi-Tenant** - Complete data isolation between companies
✅ **Production-Ready** - Terraform IaC, automated deployments, monitoring
✅ **Disaster Recovery** - PITR backups, S3 versioning, infrastructure as code

**Total AWS Services Used:** 8 core services
**Total Resources Created:** ~70 resources via Terraform
**Deployment Time:** 15 minutes
**Global Availability:** 225+ CloudFront edge locations

