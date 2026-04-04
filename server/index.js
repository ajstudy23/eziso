const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'eziso-secret-key-change-in-production';

// Database abstraction - automatically uses DynamoDB in production, SQLite in development
const db = require('./db');

// Middleware - CORS configuration for Lambda/API Gateway
const allowedOrigins = [
  'https://dkokpj3d1v5em.cloudfront.net',
  'http://localhost:5173',
  'http://localhost:3000'
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH', 'HEAD'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

app.use(express.json());

// File upload configuration with multi-tenant support
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const companyId = req.user.companyId;
        const uploadPath = path.join(__dirname, 'uploads', `company_${companyId}`);

        // Create company directory if it doesn't exist
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        // Generate unique filename: timestamp-originalname
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const nameWithoutExt = path.basename(file.originalname, ext);
        cb(null, `${nameWithoutExt}-${uniqueSuffix}${ext}`);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB limit
    },
    fileFilter: function (req, file, cb) {
        // Allowed file types for ISO documents
        const allowedTypes = /pdf|doc|docx|xls|xlsx|ppt|pptx|txt|jpg|jpeg|png/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            return cb(null, true);
        } else {
            cb(new Error('Only document and image files are allowed (PDF, Word, Excel, PowerPoint, TXT, JPG, PNG)'));
        }
    }
});

// Database is initialized in db.js
// Automatically uses DynamoDB in production (AWS Lambda) or SQLite locally
console.log('Database connection initialized');

// Authentication middleware
const authenticate = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid token' });
    }
};

// Serve uploaded files with authentication and company segregation
app.use('/uploads', authenticate, (req, res, next) => {
    const companyId = req.user.companyId;
    const requestedPath = req.path;

    // Ensure user can only access their company's files
    if (!requestedPath.startsWith(`/company_${companyId}/`)) {
        return res.status(403).json({ error: 'Access denied' });
    }

    next();
}, express.static(path.join(__dirname, 'uploads')));

// ============================================
// AUTHENTICATION ROUTES
// ============================================

app.post('/api/auth/register', async (req, res) => {
    const { companyName, email, password, firstName, lastName, industry } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create company
        db.run(
            'INSERT INTO companies (company_name, industry) VALUES (?, ?)',
            [companyName, industry],
            function(err) {
                if (err) {
                    return res.status(500).json({ error: 'Failed to create company' });
                }

                const companyId = this.lastID;

                // Create admin user
                db.run(
                    'INSERT INTO users (company_id, email, password_hash, first_name, last_name, role) VALUES (?, ?, ?, ?, ?, ?)',
                    [companyId, email, hashedPassword, firstName, lastName, 'admin'],
                    function(err) {
                        if (err) {
                            return res.status(500).json({ error: 'Failed to create user' });
                        }

                        const token = jwt.sign(
                            { userId: this.lastID, companyId, role: 'admin' },
                            JWT_SECRET
                        );

                        res.json({
                            token,
                            user: {
                                id: this.lastID,
                                email,
                                firstName,
                                lastName,
                                role: 'admin',
                                companyId,
                                companyName
                            }
                        });
                    }
                );
            }
        );
    } catch (error) {
        res.status(500).json({ error: 'Registration failed' });
    }
});

app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;

    db.get(
        `SELECT u.*, c.company_name
         FROM users u
         JOIN companies c ON u.company_id = c.id
         WHERE u.email = ?`,
        [email],
        async (err, user) => {
            if (err || !user) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const validPassword = await bcrypt.compare(password, user.password_hash);

            if (!validPassword) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const token = jwt.sign(
                { userId: user.id, companyId: user.company_id, role: user.role },
                JWT_SECRET
            );

            res.json({
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    role: user.role,
                    companyId: user.company_id,
                    companyName: user.company_name
                }
            });
        }
    );
});

// ============================================
// DASHBOARD ROUTES
// ============================================

app.get('/api/dashboard/stats', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    const stats = {};

    // Get orders count
    db.get('SELECT COUNT(*) as count FROM orders WHERE company_id = ? AND status != "completed"',
        [companyId], (err, result) => {
        stats.activeOrders = result?.count || 0;

        // Get overdue calibrations
        db.get(`SELECT COUNT(*) as count FROM equipment
                WHERE company_id = ? AND status = 'overdue'`,
            [companyId], (err, result) => {
            stats.overdueCalibrations = result?.count || 0;

            // Get open actions
            db.get('SELECT COUNT(*) as count FROM actions WHERE company_id = ? AND status != "completed"',
                [companyId], (err, result) => {
                stats.openActions = result?.count || 0;

                // Get training due
                db.get(`SELECT COUNT(*) as count FROM training_matrix
                        WHERE company_id = ? AND required = 1 AND completed = 0`,
                    [companyId], (err, result) => {
                    stats.trainingDue = result?.count || 0;

                    res.json(stats);
                });
            });
        });
    });
});

app.get('/api/dashboard/recent-orders', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT o.*, p.product_name, w.workflow_name,
                (SELECT step_name FROM workflow_steps WHERE id = o.current_step_id) as current_step
         FROM orders o
         LEFT JOIN products p ON o.product_id = p.id
         LEFT JOIN workflows w ON o.workflow_id = w.id
         WHERE o.company_id = ?
         ORDER BY o.created_at DESC
         LIMIT 10`,
        [companyId],
        (err, orders) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch orders' });
            }
            res.json(orders || []);
        }
    );
});

app.get('/api/dashboard/notifications', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const userId = req.user.userId;

    db.all(
        `SELECT * FROM notifications
         WHERE company_id = ? AND (user_id IS NULL OR user_id = ?)
         ORDER BY sent_at DESC
         LIMIT 20`,
        [companyId, userId],
        (err, notifications) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch notifications' });
            }
            res.json(notifications || []);
        }
    );
});

// ============================================
// SECTION 1: COMPANY INTRODUCTION
// ============================================

// GET company info
app.get('/api/company-info', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.get(
        'SELECT * FROM company_info WHERE company_id = ?',
        [companyId],
        (err, info) => {
            if (err) {
                console.error('Error fetching company info:', err);
                return res.status(500).json({ error: 'Failed to fetch company information' });
            }
            res.json(info || {});
        }
    );
});

// UPDATE/CREATE company info (upsert)
app.put('/api/company-info', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const userId = req.user.userId;
    const {
        companyName,
        industry,
        location,
        employees,
        yearEstablished,
        productsServices,
        keyCustomers,
        facilitiesDescription,
        certifications
    } = req.body;

    // First check if record exists
    db.get(
        'SELECT id FROM company_info WHERE company_id = ?',
        [companyId],
        (err, existing) => {
            if (err) {
                console.error('Error checking company info:', err);
                return res.status(500).json({ error: 'Failed to check company information' });
            }

            if (existing) {
                // Update existing record
                db.run(
                    `UPDATE company_info
                     SET company_name = ?, industry = ?, location = ?, employees = ?,
                         year_established = ?, products_services = ?, key_customers = ?,
                         facilities_description = ?, certifications = ?, updated_by = ?,
                         updated_at = CURRENT_TIMESTAMP
                     WHERE company_id = ?`,
                    [
                        companyName,
                        industry,
                        location,
                        employees,
                        yearEstablished,
                        productsServices,
                        keyCustomers,
                        facilitiesDescription,
                        certifications,
                        userId,
                        companyId
                    ],
                    function(err) {
                        if (err) {
                            console.error('Error updating company info:', err);
                            return res.status(500).json({ error: 'Failed to update company information' });
                        }
                        res.json({ message: 'Company information updated successfully' });
                    }
                );
            } else {
                // Insert new record
                db.run(
                    `INSERT INTO company_info
                     (company_id, company_name, industry, location, employees, year_established,
                      products_services, key_customers, facilities_description, certifications, updated_by)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        companyId,
                        companyName,
                        industry,
                        location,
                        employees,
                        yearEstablished,
                        productsServices,
                        keyCustomers,
                        facilitiesDescription,
                        certifications,
                        userId
                    ],
                    function(err) {
                        if (err) {
                            console.error('Error creating company info:', err);
                            return res.status(500).json({ error: 'Failed to create company information' });
                        }
                        res.json({ message: 'Company information created successfully', id: this.lastID });
                    }
                );
            }
        }
    );
});

// ============================================
// SECTION 2: QMS SCOPE
// ============================================

// GET QMS scope
app.get('/api/qms-scope', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.get(
        'SELECT * FROM qms_scope WHERE company_id = ?',
        [companyId],
        (err, scope) => {
            if (err) {
                console.error('Error fetching QMS scope:', err);
                return res.status(500).json({ error: 'Failed to fetch QMS scope' });
            }
            res.json(scope || {});
        }
    );
});

// UPDATE/CREATE QMS scope (upsert)
app.put('/api/qms-scope', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const userId = req.user.userId;
    const {
        qmsScope,
        applicableStandards,
        certificationScope,
        inclusions,
        exclusions,
        exclusionJustification,
        geographicScope,
        productServiceScope,
        processesIncluded,
        boundariesLimitations
    } = req.body;

    // First check if record exists
    db.get(
        'SELECT id FROM qms_scope WHERE company_id = ?',
        [companyId],
        (err, existing) => {
            if (err) {
                console.error('Error checking QMS scope:', err);
                return res.status(500).json({ error: 'Failed to check QMS scope' });
            }

            if (existing) {
                // Update existing record
                db.run(
                    `UPDATE qms_scope
                     SET qms_scope = ?, applicable_standards = ?, certification_scope = ?,
                         inclusions = ?, exclusions = ?, exclusion_justification = ?,
                         geographic_scope = ?, product_service_scope = ?, processes_included = ?,
                         boundaries_limitations = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP
                     WHERE company_id = ?`,
                    [
                        qmsScope,
                        applicableStandards,
                        certificationScope,
                        inclusions,
                        exclusions,
                        exclusionJustification,
                        geographicScope,
                        productServiceScope,
                        processesIncluded,
                        boundariesLimitations,
                        userId,
                        companyId
                    ],
                    function(err) {
                        if (err) {
                            console.error('Error updating QMS scope:', err);
                            return res.status(500).json({ error: 'Failed to update QMS scope' });
                        }
                        res.json({ message: 'QMS scope updated successfully' });
                    }
                );
            } else {
                // Insert new record
                db.run(
                    `INSERT INTO qms_scope
                     (company_id, qms_scope, applicable_standards, certification_scope, inclusions,
                      exclusions, exclusion_justification, geographic_scope, product_service_scope,
                      processes_included, boundaries_limitations, updated_by)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        companyId,
                        qmsScope,
                        applicableStandards,
                        certificationScope,
                        inclusions,
                        exclusions,
                        exclusionJustification,
                        geographicScope,
                        productServiceScope,
                        processesIncluded,
                        boundariesLimitations,
                        userId
                    ],
                    function(err) {
                        if (err) {
                            console.error('Error creating QMS scope:', err);
                            return res.status(500).json({ error: 'Failed to create QMS scope' });
                        }
                        res.json({ message: 'QMS scope created successfully', id: this.lastID });
                    }
                );
            }
        }
    );
});

// ============================================
// SECTION 3: QUALITY POLICY
// ============================================

// GET quality policy
app.get('/api/quality-policy', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.get(
        'SELECT * FROM quality_policy WHERE company_id = ?',
        [companyId],
        (err, policy) => {
            if (err) {
                console.error('Error fetching quality policy:', err);
                return res.status(500).json({ error: 'Failed to fetch quality policy' });
            }
            res.json(policy || {});
        }
    );
});

// UPDATE/CREATE quality policy (upsert)
app.put('/api/quality-policy', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const userId = req.user.userId;
    const {
        policyStatement,
        commitments,
        objectives,
        customerFocus,
        continuousImprovement,
        complianceCommitment,
        version,
        approvedBy,
        approvalDate,
        reviewDate,
        nextReviewDate,
        status
    } = req.body;

    // First check if record exists
    db.get(
        'SELECT id FROM quality_policy WHERE company_id = ?',
        [companyId],
        (err, existing) => {
            if (err) {
                console.error('Error checking quality policy:', err);
                return res.status(500).json({ error: 'Failed to check quality policy' });
            }

            if (existing) {
                // Update existing record
                db.run(
                    `UPDATE quality_policy
                     SET policy_statement = ?, commitments = ?, objectives = ?,
                         customer_focus = ?, continuous_improvement = ?, compliance_commitment = ?,
                         version = ?, approved_by = ?, approval_date = ?, review_date = ?,
                         next_review_date = ?, status = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP
                     WHERE company_id = ?`,
                    [
                        policyStatement,
                        commitments,
                        objectives,
                        customerFocus,
                        continuousImprovement,
                        complianceCommitment,
                        version,
                        approvedBy,
                        approvalDate,
                        reviewDate,
                        nextReviewDate,
                        status,
                        userId,
                        companyId
                    ],
                    function(err) {
                        if (err) {
                            console.error('Error updating quality policy:', err);
                            return res.status(500).json({ error: 'Failed to update quality policy' });
                        }
                        res.json({ message: 'Quality policy updated successfully' });
                    }
                );
            } else {
                // Insert new record
                db.run(
                    `INSERT INTO quality_policy
                     (company_id, policy_statement, commitments, objectives, customer_focus,
                      continuous_improvement, compliance_commitment, version, approved_by,
                      approval_date, review_date, next_review_date, status, updated_by)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        companyId,
                        policyStatement,
                        commitments,
                        objectives,
                        customerFocus,
                        continuousImprovement,
                        complianceCommitment,
                        version,
                        approvedBy,
                        approvalDate,
                        reviewDate,
                        nextReviewDate,
                        status,
                        userId
                    ],
                    function(err) {
                        if (err) {
                            console.error('Error creating quality policy:', err);
                            return res.status(500).json({ error: 'Failed to create quality policy' });
                        }
                        res.json({ message: 'Quality policy created successfully', id: this.lastID });
                    }
                );
            }
        }
    );
});

// ============================================
// SECTION 4: CONTEXT
// ============================================

app.get('/api/swot', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.get(
        'SELECT * FROM swot_analysis WHERE company_id = ? ORDER BY year DESC LIMIT 1',
        [companyId],
        (err, swot) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch SWOT analysis' });
            }

            if (swot) {
                swot.strengths = JSON.parse(swot.strengths || '[]');
                swot.weaknesses = JSON.parse(swot.weaknesses || '[]');
                swot.opportunities = JSON.parse(swot.opportunities || '[]');
                swot.threats = JSON.parse(swot.threats || '[]');
            }

            res.json(swot || null);
        }
    );
});

app.post('/api/swot', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { year, strengths, weaknesses, opportunities, threats } = req.body;

    // Check if SWOT analysis exists for this year
    db.get(
        'SELECT id FROM swot_analysis WHERE company_id = ? AND year = ?',
        [companyId, year],
        (err, existing) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }

            if (existing) {
                // UPDATE existing record
                db.run(
                    `UPDATE swot_analysis
                     SET strengths = ?, weaknesses = ?, opportunities = ?, threats = ?, updated_at = CURRENT_TIMESTAMP
                     WHERE company_id = ? AND year = ?`,
                    [
                        JSON.stringify(strengths),
                        JSON.stringify(weaknesses),
                        JSON.stringify(opportunities),
                        JSON.stringify(threats),
                        companyId,
                        year
                    ],
                    function(err) {
                        if (err) {
                            console.error('Error updating SWOT:', err);
                            return res.status(500).json({ error: 'Failed to update SWOT analysis' });
                        }
                        res.json({ id: existing.id, message: 'SWOT analysis updated successfully' });
                    }
                );
            } else {
                // INSERT new record
                db.run(
                    `INSERT INTO swot_analysis (company_id, year, strengths, weaknesses, opportunities, threats, created_by)
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        companyId,
                        year,
                        JSON.stringify(strengths),
                        JSON.stringify(weaknesses),
                        JSON.stringify(opportunities),
                        JSON.stringify(threats),
                        req.user.userId
                    ],
                    function(err) {
                        if (err) {
                            console.error('Error creating SWOT:', err);
                            return res.status(500).json({ error: 'Failed to create SWOT analysis' });
                        }
                        res.json({ id: this.lastID, message: 'SWOT analysis created successfully' });
                    }
                );
            }
        }
    );
});

// PESTLE Analysis
app.get('/api/pestle', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.get(
        'SELECT * FROM pestle_analysis WHERE company_id = ? ORDER BY year DESC LIMIT 1',
        [companyId],
        (err, pestle) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch PESTLE analysis' });
            }

            if (pestle) {
                pestle.political = JSON.parse(pestle.political || '[]');
                pestle.economic = JSON.parse(pestle.economic || '[]');
                pestle.social = JSON.parse(pestle.social || '[]');
                pestle.technological = JSON.parse(pestle.technological || '[]');
                pestle.legal = JSON.parse(pestle.legal || '[]');
                pestle.environmental = JSON.parse(pestle.environmental || '[]');
            }

            res.json(pestle || null);
        }
    );
});

app.post('/api/pestle', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { year, political, economic, social, technological, legal, environmental } = req.body;

    // Check if PESTLE analysis exists for this year
    db.get(
        'SELECT id FROM pestle_analysis WHERE company_id = ? AND year = ?',
        [companyId, year],
        (err, existing) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }

            if (existing) {
                // UPDATE existing record
                db.run(
                    `UPDATE pestle_analysis
                     SET political = ?, economic = ?, social = ?, technological = ?, legal = ?, environmental = ?, updated_at = CURRENT_TIMESTAMP
                     WHERE company_id = ? AND year = ?`,
                    [
                        JSON.stringify(political),
                        JSON.stringify(economic),
                        JSON.stringify(social),
                        JSON.stringify(technological),
                        JSON.stringify(legal),
                        JSON.stringify(environmental),
                        companyId,
                        year
                    ],
                    function(err) {
                        if (err) {
                            console.error('Error updating PESTLE:', err);
                            return res.status(500).json({ error: 'Failed to update PESTLE analysis' });
                        }
                        res.json({ id: existing.id, message: 'PESTLE analysis updated successfully' });
                    }
                );
            } else {
                // INSERT new record
                db.run(
                    `INSERT INTO pestle_analysis (company_id, year, political, economic, social, technological, legal, environmental)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        companyId,
                        year,
                        JSON.stringify(political),
                        JSON.stringify(economic),
                        JSON.stringify(social),
                        JSON.stringify(technological),
                        JSON.stringify(legal),
                        JSON.stringify(environmental)
                    ],
                    function(err) {
                        if (err) {
                            console.error('Error creating PESTLE:', err);
                            return res.status(500).json({ error: 'Failed to create PESTLE analysis' });
                        }
                        res.json({ id: this.lastID, message: 'PESTLE analysis created successfully' });
                    }
                );
            }
        }
    );
});

// Interested Parties
app.get('/api/interested-parties', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        'SELECT * FROM interested_parties WHERE company_id = ?',
        [companyId],
        (err, parties) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch interested parties' });
            }

            parties = parties.map(p => ({
                ...p,
                needs: JSON.parse(p.needs || '[]'),
                expectations: JSON.parse(p.expectations || '[]')
            }));

            res.json(parties || []);
        }
    );
});

app.post('/api/interested-parties', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { party_name, party_type, needs, expectations, importance } = req.body;

    db.run(
        `INSERT INTO interested_parties (company_id, party_name, party_type, needs, expectations, importance)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
            companyId,
            party_name,
            party_type,
            JSON.stringify(needs || []),
            JSON.stringify(expectations || []),
            importance
        ],
        function(err) {
            if (err) {
                console.error('Error creating interested party:', err);
                return res.status(500).json({ error: 'Failed to create interested party' });
            }
            res.json({ id: this.lastID, message: 'Interested party created successfully' });
        }
    );
});

app.delete('/api/interested-parties/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const partyId = req.params.id;

    db.run(
        'DELETE FROM interested_parties WHERE id = ? AND company_id = ?',
        [partyId, companyId],
        function(err) {
            if (err) {
                console.error('Error deleting interested party:', err);
                return res.status(500).json({ error: 'Failed to delete interested party' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Interested party not found' });
            }
            res.json({ message: 'Interested party deleted successfully' });
        }
    );
});

// Context Information (Section 4 main info)
app.get('/api/context-information', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.get(
        'SELECT * FROM context_information WHERE company_id = ?',
        [companyId],
        (err, contextInfo) => {
            if (err) {
                console.error('Error fetching context information:', err);
                return res.status(500).json({ error: 'Failed to fetch context information' });
            }
            res.json(contextInfo || {});
        }
    );
});

app.put('/api/context-information', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { internal_issues, interested_parties, qms_scope, processes } = req.body;

    // Check if record exists
    db.get(
        'SELECT id FROM context_information WHERE company_id = ?',
        [companyId],
        (err, existing) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }

            if (existing) {
                // UPDATE
                db.run(
                    `UPDATE context_information
                     SET internal_issues = ?, interested_parties = ?, qms_scope = ?, processes = ?, updated_at = CURRENT_TIMESTAMP
                     WHERE company_id = ?`,
                    [internal_issues, interested_parties, qms_scope, processes, companyId],
                    function(err) {
                        if (err) {
                            console.error('Error updating context information:', err);
                            return res.status(500).json({ error: 'Failed to update context information' });
                        }
                        res.json({ message: 'Context information updated successfully' });
                    }
                );
            } else {
                // INSERT
                db.run(
                    `INSERT INTO context_information (company_id, internal_issues, interested_parties, qms_scope, processes)
                     VALUES (?, ?, ?, ?, ?)`,
                    [companyId, internal_issues, interested_parties, qms_scope, processes],
                    function(err) {
                        if (err) {
                            console.error('Error creating context information:', err);
                            return res.status(500).json({ error: 'Failed to create context information' });
                        }
                        res.json({ id: this.lastID, message: 'Context information created successfully' });
                    }
                );
            }
        }
    );
});

// ============================================
// SECTION 5: LEADERSHIP
// ============================================

// Leadership Information (Section 5 main info: 5.1, 5.2, 5.3)
app.get('/api/leadership-information', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.get(
        'SELECT * FROM leadership_information WHERE company_id = ?',
        [companyId],
        (err, leadershipInfo) => {
            if (err) {
                console.error('Error fetching leadership information:', err);
                return res.status(500).json({ error: 'Failed to fetch leadership information' });
            }
            res.json(leadershipInfo || {});
        }
    );
});

app.put('/api/leadership-information', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { leadership_commitment, quality_policy_ref, roles_responsibilities } = req.body;

    // Check if record exists
    db.get(
        'SELECT id FROM leadership_information WHERE company_id = ?',
        [companyId],
        (err, existing) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }

            if (existing) {
                // UPDATE
                db.run(
                    `UPDATE leadership_information
                     SET leadership_commitment = ?, quality_policy_ref = ?, roles_responsibilities = ?, updated_at = CURRENT_TIMESTAMP
                     WHERE company_id = ?`,
                    [leadership_commitment, quality_policy_ref, roles_responsibilities, companyId],
                    function(err) {
                        if (err) {
                            console.error('Error updating leadership information:', err);
                            return res.status(500).json({ error: 'Failed to update leadership information' });
                        }
                        res.json({ message: 'Leadership information updated successfully' });
                    }
                );
            } else {
                // INSERT
                db.run(
                    `INSERT INTO leadership_information (company_id, leadership_commitment, quality_policy_ref, roles_responsibilities)
                     VALUES (?, ?, ?, ?)`,
                    [companyId, leadership_commitment, quality_policy_ref, roles_responsibilities],
                    function(err) {
                        if (err) {
                            console.error('Error creating leadership information:', err);
                            return res.status(500).json({ error: 'Failed to create leadership information' });
                        }
                        res.json({ id: this.lastID, message: 'Leadership information created successfully' });
                    }
                );
            }
        }
    );
});

// Staff Register - DOC-5B
app.get('/api/staff-register', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT sr.*,
                u.email as user_email,
                manager.employee_name as reports_to_name,
                manager.position as reports_to_position
         FROM staff_register sr
         LEFT JOIN users u ON sr.user_id = u.id
         LEFT JOIN staff_register manager ON sr.reports_to_staff_id = manager.id
         WHERE sr.company_id = ?
         ORDER BY sr.position, sr.employee_name`,
        [companyId],
        (err, staffMembers) => {
            if (err) {
                console.error('Error fetching staff register:', err);
                return res.status(500).json({ error: 'Failed to fetch staff register' });
            }
            res.json(staffMembers || []);
        }
    );
});

app.post('/api/staff-register', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { user_id, employee_name, position, reports_to_staff_id, start_date, end_date, duties_description, responsibilities, leadership_responsibilities } = req.body;

    db.run(
        `INSERT INTO staff_register (company_id, user_id, employee_name, position, reports_to_staff_id, start_date, end_date, duties_description, responsibilities, leadership_responsibilities)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [companyId, user_id || null, employee_name, position, reports_to_staff_id || null, start_date, end_date || null, duties_description, responsibilities, leadership_responsibilities || null],
        function(err) {
            if (err) {
                console.error('Error creating staff member:', err);
                return res.status(500).json({ error: 'Failed to create staff member' });
            }
            res.json({ id: this.lastID, message: 'Staff member created successfully' });
        }
    );
});

app.put('/api/staff-register/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const staffId = req.params.id;
    const { user_id, employee_name, position, reports_to_staff_id, start_date, end_date, duties_description, responsibilities, leadership_responsibilities } = req.body;

    console.log('UPDATE staff-register - Received data:', {
        staffId,
        reports_to_staff_id,
        employee_name,
        position
    });

    db.run(
        `UPDATE staff_register
         SET user_id = ?, employee_name = ?, position = ?, reports_to_staff_id = ?, start_date = ?, end_date = ?,
             duties_description = ?, responsibilities = ?, leadership_responsibilities = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND company_id = ?`,
        [user_id || null, employee_name, position, reports_to_staff_id || null, start_date, end_date || null, duties_description, responsibilities, leadership_responsibilities || null, staffId, companyId],
        function(err) {
            if (err) {
                console.error('Error updating staff member:', err);
                return res.status(500).json({ error: 'Failed to update staff member' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Staff member not found' });
            }
            console.log('UPDATE staff-register - Success, rows changed:', this.changes);
            res.json({ message: 'Staff member updated successfully' });
        }
    );
});

app.delete('/api/staff-register/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const staffId = req.params.id;

    db.run(
        'DELETE FROM staff_register WHERE id = ? AND company_id = ?',
        [staffId, companyId],
        function(err) {
            if (err) {
                console.error('Error deleting staff member:', err);
                return res.status(500).json({ error: 'Failed to delete staff member' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Staff member not found' });
            }
            res.json({ message: 'Staff member deleted successfully' });
        }
    );
});

// Organization Structure - FC-5A
app.get('/api/organization-structure', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT os.*,
                u.first_name || ' ' || u.last_name as user_name,
                sr.employee_name as staff_name,
                parent.role_title as reports_to_title
         FROM organization_structure os
         LEFT JOIN users u ON os.user_id = u.id
         LEFT JOIN staff_register sr ON os.staff_register_id = sr.id
         LEFT JOIN organization_structure parent ON os.reports_to = parent.id
         WHERE os.company_id = ?
         ORDER BY os.id`,
        [companyId],
        (err, structure) => {
            if (err) {
                console.error('Error fetching organization structure:', err);
                return res.status(500).json({ error: 'Failed to fetch organization structure' });
            }
            res.json(structure || []);
        }
    );
});

app.post('/api/organization-structure', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { user_id, staff_register_id, role_title, reports_to, responsibilities } = req.body;

    db.run(
        `INSERT INTO organization_structure (company_id, user_id, staff_register_id, role_title, reports_to, responsibilities)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [companyId, user_id || null, staff_register_id || null, role_title, reports_to || null, JSON.stringify(responsibilities || [])],
        function(err) {
            if (err) {
                console.error('Error creating organization structure node:', err);
                return res.status(500).json({ error: 'Failed to create organization structure' });
            }
            res.json({ id: this.lastID, message: 'Organization structure created successfully' });
        }
    );
});

app.put('/api/organization-structure/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const structureId = req.params.id;
    const { user_id, staff_register_id, role_title, reports_to, responsibilities } = req.body;

    db.run(
        `UPDATE organization_structure
         SET user_id = ?, staff_register_id = ?, role_title = ?, reports_to = ?, responsibilities = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND company_id = ?`,
        [user_id || null, staff_register_id || null, role_title, reports_to || null, JSON.stringify(responsibilities || []), structureId, companyId],
        function(err) {
            if (err) {
                console.error('Error updating organization structure:', err);
                return res.status(500).json({ error: 'Failed to update organization structure' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Organization structure not found' });
            }
            res.json({ message: 'Organization structure updated successfully' });
        }
    );
});

app.delete('/api/organization-structure/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const structureId = req.params.id;

    db.run(
        'DELETE FROM organization_structure WHERE id = ? AND company_id = ?',
        [structureId, companyId],
        function(err) {
            if (err) {
                console.error('Error deleting organization structure:', err);
                return res.status(500).json({ error: 'Failed to delete organization structure' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Organization structure not found' });
            }
            res.json({ message: 'Organization structure deleted successfully' });
        }
    );
});

// ============================================
// SECTION 6: PLANNING
// ============================================

// Risks - SS-6A Risk and Objective Register
app.get('/api/risks', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT * FROM risks
         WHERE company_id = ?
         ORDER BY created_at DESC`,
        [companyId],
        (err, risks) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch risks' });
            }
            res.json(risks || []);
        }
    );
});

app.post('/api/risks', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const {
        source_of_risk,
        date_identified,
        identified_hazard_risk,
        current_controls,
        likelihood,
        consequences,
        will_risk_be_pursued,
        objective,
        date_set,
        plan_to_achieve_objective,
        required_resources,
        responsibility,
        to_be_completed_by,
        verification_of_completion,
        completion_date,
        status
    } = req.body;

    db.run(
        `INSERT INTO risks (
            company_id, source_of_risk, date_identified, identified_hazard_risk, current_controls,
            likelihood, consequences, will_risk_be_pursued, objective, date_set,
            plan_to_achieve_objective, required_resources, responsibility, to_be_completed_by,
            verification_of_completion, completion_date, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            companyId, source_of_risk, date_identified, identified_hazard_risk, current_controls,
            likelihood, consequences, will_risk_be_pursued || '', objective, date_set,
            plan_to_achieve_objective, required_resources, responsibility, to_be_completed_by,
            verification_of_completion, completion_date, status
        ],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create risk' });
            }
            res.json({ id: this.lastID, message: 'Risk created successfully' });
        }
    );
});

app.put('/api/risks/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const riskId = req.params.id;
    const {
        source_of_risk,
        date_identified,
        identified_hazard_risk,
        current_controls,
        likelihood,
        consequences,
        will_risk_be_pursued,
        objective,
        date_set,
        plan_to_achieve_objective,
        required_resources,
        responsibility,
        to_be_completed_by,
        verification_of_completion,
        completion_date,
        status
    } = req.body;

    db.run(
        `UPDATE risks SET
            source_of_risk = ?, date_identified = ?, identified_hazard_risk = ?, current_controls = ?,
            likelihood = ?, consequences = ?, will_risk_be_pursued = ?, objective = ?, date_set = ?,
            plan_to_achieve_objective = ?, required_resources = ?, responsibility = ?, to_be_completed_by = ?,
            verification_of_completion = ?, completion_date = ?, status = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND company_id = ?`,
        [
            source_of_risk, date_identified, identified_hazard_risk, current_controls,
            likelihood, consequences, will_risk_be_pursued, objective, date_set,
            plan_to_achieve_objective, required_resources, responsibility, to_be_completed_by,
            verification_of_completion, completion_date, status, riskId, companyId
        ],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to update risk' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Risk not found' });
            }
            res.json({ message: 'Risk updated successfully' });
        }
    );
});

app.delete('/api/risks/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const riskId = req.params.id;

    db.run(
        `DELETE FROM risks WHERE id = ? AND company_id = ?`,
        [riskId, companyId],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to delete risk' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Risk not found' });
            }
            res.json({ message: 'Risk deleted successfully' });
        }
    );
});

// Objectives
app.get('/api/objectives', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT o.*, u.first_name || ' ' || u.last_name as owner_name
         FROM objectives o
         LEFT JOIN users u ON o.owner_id = u.id
         WHERE o.company_id = ?
         ORDER BY o.created_at DESC`,
        [companyId],
        (err, objectives) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch objectives' });
            }
            res.json(objectives || []);
        }
    );
});

app.post('/api/objectives', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { linked_to_id, linked_to_type, objective_description, target, deadline, owner_id, progress, status } = req.body;

    db.run(
        `INSERT INTO objectives (company_id, linked_to_id, linked_to_type, objective_description, target, deadline, owner_id, progress, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [companyId, linked_to_id || null, linked_to_type || null, objective_description, target, deadline, owner_id || null, progress || 0, status || 'active'],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create objective' });
            }
            res.json({ id: this.lastID, message: 'Objective created successfully' });
        }
    );
});

app.put('/api/objectives/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const objectiveId = req.params.id;
    const { linked_to_id, linked_to_type, objective_description, target, deadline, owner_id, progress, status } = req.body;

    db.run(
        `UPDATE objectives
         SET linked_to_id = ?, linked_to_type = ?, objective_description = ?, target = ?, deadline = ?,
             owner_id = ?, progress = ?, status = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND company_id = ?`,
        [linked_to_id || null, linked_to_type || null, objective_description, target, deadline, owner_id || null, progress, status, objectiveId, companyId],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to update objective' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Objective not found' });
            }
            res.json({ message: 'Objective updated successfully' });
        }
    );
});

app.delete('/api/objectives/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const objectiveId = req.params.id;

    db.run(
        `DELETE FROM objectives WHERE id = ? AND company_id = ?`,
        [objectiveId, companyId],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to delete objective' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Objective not found' });
            }
            res.json({ message: 'Objective deleted successfully' });
        }
    );
});

// Opportunities - SS-6B Opportunity and Objective Register
app.get('/api/opportunities', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT * FROM opportunities
         WHERE company_id = ?
         ORDER BY created_at DESC`,
        [companyId],
        (err, opportunities) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch opportunities' });
            }
            res.json(opportunities || []);
        }
    );
});

app.post('/api/opportunities', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const {
        source_of_opportunity,
        date_identified,
        identified_opportunity,
        cost_involved,
        time_involved,
        possible_risk_associated,
        will_opportunity_be_pursued,
        objective,
        date_set,
        plan_to_achieve_objective,
        required_resources,
        responsibility,
        to_be_completed_by,
        verification_of_completion,
        status
    } = req.body;

    db.run(
        `INSERT INTO opportunities (
            company_id, source_of_opportunity, date_identified, identified_opportunity, cost_involved,
            time_involved, possible_risk_associated, will_opportunity_be_pursued, objective, date_set,
            plan_to_achieve_objective, required_resources, responsibility, to_be_completed_by,
            verification_of_completion, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            companyId, source_of_opportunity, date_identified, identified_opportunity, cost_involved,
            time_involved, possible_risk_associated, will_opportunity_be_pursued || '', objective, date_set,
            plan_to_achieve_objective, required_resources, responsibility, to_be_completed_by,
            verification_of_completion, status
        ],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create opportunity' });
            }
            res.json({ id: this.lastID, message: 'Opportunity created successfully' });
        }
    );
});

app.put('/api/opportunities/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const opportunityId = req.params.id;
    const {
        source_of_opportunity,
        date_identified,
        identified_opportunity,
        cost_involved,
        time_involved,
        possible_risk_associated,
        will_opportunity_be_pursued,
        objective,
        date_set,
        plan_to_achieve_objective,
        required_resources,
        responsibility,
        to_be_completed_by,
        verification_of_completion,
        status
    } = req.body;

    db.run(
        `UPDATE opportunities SET
            source_of_opportunity = ?, date_identified = ?, identified_opportunity = ?, cost_involved = ?,
            time_involved = ?, possible_risk_associated = ?, will_opportunity_be_pursued = ?, objective = ?, date_set = ?,
            plan_to_achieve_objective = ?, required_resources = ?, responsibility = ?, to_be_completed_by = ?,
            verification_of_completion = ?, status = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND company_id = ?`,
        [
            source_of_opportunity, date_identified, identified_opportunity, cost_involved,
            time_involved, possible_risk_associated, will_opportunity_be_pursued, objective, date_set,
            plan_to_achieve_objective, required_resources, responsibility, to_be_completed_by,
            verification_of_completion, status, opportunityId, companyId
        ],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to update opportunity' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Opportunity not found' });
            }
            res.json({ message: 'Opportunity updated successfully' });
        }
    );
});

app.delete('/api/opportunities/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const opportunityId = req.params.id;

    db.run(
        `DELETE FROM opportunities WHERE id = ? AND company_id = ?`,
        [opportunityId, companyId],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to delete opportunity' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Opportunity not found' });
            }
            res.json({ message: 'Opportunity deleted successfully' });
        }
    );
});

// Change Requests - REC-6A Change Request Form
app.get('/api/change-requests', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT * FROM change_requests
         WHERE company_id = ?
         ORDER BY created_at DESC`,
        [companyId],
        (err, changeRequests) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch change requests' });
            }
            res.json(changeRequests || []);
        }
    );
});

app.post('/api/change-requests', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const {
        title,
        type,
        date,
        version,
        processes_affected,
        change_requested_by,
        reason_for_change,
        proposed_changes,
        impact_assessment,
        decision,
        rejection_reason,
        modified_by_process_owners,
        implementation_plan,
        request_prepared_by,
        request_prepared_position,
        request_agreed_by,
        request_agreed_position,
        request_agreed_date,
        completed_by,
        completed_position,
        completion_date
    } = req.body;

    db.run(
        `INSERT INTO change_requests (
            company_id, title, type, date, version, processes_affected, change_requested_by,
            reason_for_change, proposed_changes, impact_assessment, decision, rejection_reason,
            modified_by_process_owners, implementation_plan, request_prepared_by, request_prepared_position,
            request_agreed_by, request_agreed_position, request_agreed_date, completed_by,
            completed_position, completion_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            companyId, title, type, date, version, processes_affected, change_requested_by,
            reason_for_change, proposed_changes, impact_assessment, decision || '', rejection_reason,
            modified_by_process_owners, implementation_plan, request_prepared_by, request_prepared_position,
            request_agreed_by, request_agreed_position, request_agreed_date, completed_by,
            completed_position, completion_date
        ],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create change request' });
            }
            res.json({ id: this.lastID, message: 'Change request created successfully' });
        }
    );
});

app.put('/api/change-requests/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const changeRequestId = req.params.id;
    const {
        title,
        type,
        date,
        version,
        processes_affected,
        change_requested_by,
        reason_for_change,
        proposed_changes,
        impact_assessment,
        decision,
        rejection_reason,
        modified_by_process_owners,
        implementation_plan,
        request_prepared_by,
        request_prepared_position,
        request_agreed_by,
        request_agreed_position,
        request_agreed_date,
        completed_by,
        completed_position,
        completion_date
    } = req.body;

    db.run(
        `UPDATE change_requests SET
            title = ?, type = ?, date = ?, version = ?, processes_affected = ?, change_requested_by = ?,
            reason_for_change = ?, proposed_changes = ?, impact_assessment = ?, decision = ?, rejection_reason = ?,
            modified_by_process_owners = ?, implementation_plan = ?, request_prepared_by = ?, request_prepared_position = ?,
            request_agreed_by = ?, request_agreed_position = ?, request_agreed_date = ?, completed_by = ?,
            completed_position = ?, completion_date = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND company_id = ?`,
        [
            title, type, date, version, processes_affected, change_requested_by,
            reason_for_change, proposed_changes, impact_assessment, decision, rejection_reason,
            modified_by_process_owners, implementation_plan, request_prepared_by, request_prepared_position,
            request_agreed_by, request_agreed_position, request_agreed_date, completed_by,
            completed_position, completion_date, changeRequestId, companyId
        ],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to update change request' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Change request not found' });
            }
            res.json({ message: 'Change request updated successfully' });
        }
    );
});

app.delete('/api/change-requests/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const changeRequestId = req.params.id;

    db.run(
        `DELETE FROM change_requests WHERE id = ? AND company_id = ?`,
        [changeRequestId, companyId],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to delete change request' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Change request not found' });
            }
            res.json({ message: 'Change request deleted successfully' });
        }
    );
});

// Planning Information (Section 6 main page content)
app.get('/api/planning-information', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.get(
        'SELECT * FROM planning_information WHERE company_id = ?',
        [companyId],
        (err, planningInfo) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch planning information' });
            }
            res.json(planningInfo || {});
        }
    );
});

app.put('/api/planning-information', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { risk_opportunity_approach, objectives_approach, change_management_approach, planning_overview } = req.body;

    // Check if record exists
    db.get(
        'SELECT id FROM planning_information WHERE company_id = ?',
        [companyId],
        (err, existing) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }

            if (existing) {
                // Update existing record
                db.run(
                    `UPDATE planning_information
                     SET risk_opportunity_approach = ?, objectives_approach = ?, change_management_approach = ?, planning_overview = ?, updated_at = CURRENT_TIMESTAMP
                     WHERE company_id = ?`,
                    [risk_opportunity_approach, objectives_approach, change_management_approach, planning_overview, companyId],
                    (err) => {
                        if (err) {
                            return res.status(500).json({ error: 'Failed to update planning information' });
                        }
                        res.json({ message: 'Planning information updated successfully' });
                    }
                );
            } else {
                // Insert new record
                db.run(
                    `INSERT INTO planning_information (company_id, risk_opportunity_approach, objectives_approach, change_management_approach, planning_overview)
                     VALUES (?, ?, ?, ?, ?)`,
                    [companyId, risk_opportunity_approach, objectives_approach, change_management_approach, planning_overview],
                    (err) => {
                        if (err) {
                            return res.status(500).json({ error: 'Failed to create planning information' });
                        }
                        res.json({ message: 'Planning information created successfully' });
                    }
                );
            }
        }
    );
});

// ============================================
// SECTION 7: SUPPORT - Training
// ============================================

app.get('/api/training/matrix', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT tm.*, u.first_name || ' ' || u.last_name as user_name
         FROM training_matrix tm
         JOIN users u ON tm.user_id = u.id
         WHERE tm.company_id = ?
         ORDER BY u.last_name, tm.training_name`,
        [companyId],
        (err, matrix) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch training matrix' });
            }
            res.json(matrix || []);
        }
    );
});

app.get('/api/training/records', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT tr.*, u.first_name || ' ' || u.last_name as user_name
         FROM training_records tr
         JOIN users u ON tr.user_id = u.id
         WHERE tr.company_id = ?
         ORDER BY tr.training_date DESC`,
        [companyId],
        (err, records) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch training records' });
            }
            res.json(records || []);
        }
    );
});

app.post('/api/training/records', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { user_id, training_name, training_date, trainer_id, duration_hours, evaluation_result, notes } = req.body;

    db.run(
        `INSERT INTO training_records (company_id, user_id, training_name, training_date, trainer_id, duration_hours, evaluation_result, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [companyId, user_id, training_name, training_date, trainer_id, duration_hours, evaluation_result, notes],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create training record' });
            }

            // Update training matrix
            db.run(
                `UPDATE training_matrix SET completed = 1, completion_date = ?
                 WHERE company_id = ? AND user_id = ? AND training_name = ?`,
                [training_date, companyId, user_id, training_name]
            );

            res.json({ id: this.lastID, message: 'Training record created successfully' });
        }
    );
});

// ============================================
// SECTION 7: SUPPORT - Calibration
// ============================================

app.get('/api/equipment', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT e.*, u.first_name || ' ' || u.last_name as responsible_person
         FROM equipment e
         LEFT JOIN users u ON e.responsible_person_id = u.id
         WHERE e.company_id = ?
         ORDER BY e.next_calibration_date`,
        [companyId],
        (err, equipment) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch equipment' });
            }
            res.json(equipment || []);
        }
    );
});

app.post('/api/equipment', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { equipment_id, equipment_name, equipment_type, calibration_frequency, last_calibration_date, location, responsible_person_id } = req.body;

    // Calculate next calibration date
    const nextDate = new Date(last_calibration_date);
    nextDate.setDate(nextDate.getDate() + calibration_frequency);

    db.run(
        `INSERT INTO equipment (company_id, equipment_id, equipment_name, equipment_type, calibration_frequency, last_calibration_date, next_calibration_date, location, responsible_person_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [companyId, equipment_id, equipment_name, equipment_type, calibration_frequency, last_calibration_date, nextDate.toISOString().split('T')[0], location, responsible_person_id],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create equipment' });
            }
            res.json({ id: this.lastID, message: 'Equipment created successfully' });
        }
    );
});

app.get('/api/equipment/:id/calibrations', authenticate, (req, res) => {
    const equipmentId = req.params.id;

    db.all(
        `SELECT cr.*, u.first_name || ' ' || u.last_name as calibrated_by_name
         FROM calibration_records cr
         LEFT JOIN users u ON cr.calibrated_by = u.id
         WHERE cr.equipment_id = ?
         ORDER BY cr.calibration_date DESC`,
        [equipmentId],
        (err, calibrations) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch calibration records' });
            }
            res.json(calibrations || []);
        }
    );
});

app.post('/api/calibrations', authenticate, (req, res) => {
    const { equipment_id, calibration_date, calibrated_by, calibration_type, result, next_due_date, notes } = req.body;

    db.run(
        `INSERT INTO calibration_records (equipment_id, calibration_date, calibrated_by, calibration_type, result, next_due_date, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [equipment_id, calibration_date, calibrated_by, calibration_type, result, next_due_date, notes],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create calibration record' });
            }

            // Update equipment status
            const status = result === 'pass' ? 'calibrated' : 'out_of_service';
            db.run(
                `UPDATE equipment
                 SET last_calibration_date = ?, next_calibration_date = ?, status = ?
                 WHERE id = ?`,
                [calibration_date, next_due_date, status, equipment_id]
            );

            res.json({ id: this.lastID, message: 'Calibration record created successfully' });
        }
    );
});

// ============================================
// SECTION 8: OPERATIONS - Orders
// ============================================

app.get('/api/orders', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const status = req.query.status;

    let query = `
        SELECT o.*,
               p.product_name,
               w.workflow_name,
               ws.step_name as current_step_name,
               u.first_name || ' ' || u.last_name as created_by_name
        FROM orders o
        LEFT JOIN products p ON o.product_id = p.id
        LEFT JOIN workflows w ON o.workflow_id = w.id
        LEFT JOIN workflow_steps ws ON o.current_step_id = ws.id
        LEFT JOIN users u ON o.created_by = u.id
        WHERE o.company_id = ?
    `;

    const params = [companyId];

    if (status) {
        query += ' AND o.status = ?';
        params.push(status);
    }

    query += ' ORDER BY o.created_at DESC';

    db.all(query, params, (err, orders) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch orders' });
        }
        res.json(orders || []);
    });
});

app.post('/api/orders', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { order_number, customer_name, customer_po, product_id, quantity, order_date, due_date, priority, notes } = req.body;

    // Get workflow and first step
    db.get('SELECT workflow_id FROM products WHERE id = ?', [product_id], (err, product) => {
        if (err || !product) {
            return res.status(500).json({ error: 'Product not found' });
        }

        const workflowId = product.workflow_id;

        // Get first step
        db.get(
            'SELECT id FROM workflow_steps WHERE workflow_id = ? ORDER BY step_order LIMIT 1',
            [workflowId],
            (err, firstStep) => {
                if (err || !firstStep) {
                    return res.status(500).json({ error: 'Workflow not configured properly' });
                }

                db.run(
                    `INSERT INTO orders (company_id, order_number, customer_name, customer_po, product_id, workflow_id, current_step_id, quantity, order_date, due_date, priority, notes, created_by, status)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [companyId, order_number, customer_name, customer_po, product_id, workflowId, firstStep.id, quantity, order_date, due_date, priority, notes, req.user.userId, 'in_progress'],
                    function(err) {
                        if (err) {
                            return res.status(500).json({ error: 'Failed to create order' });
                        }

                        const orderId = this.lastID;

                        // Create step records for all workflow steps
                        db.all(
                            'SELECT * FROM workflow_steps WHERE workflow_id = ? ORDER BY step_order',
                            [workflowId],
                            (err, steps) => {
                                if (err) {
                                    return res.status(500).json({ error: 'Failed to create step records' });
                                }

                                const stmt = db.prepare(
                                    'INSERT INTO order_step_records (order_id, step_id, step_order, status) VALUES (?, ?, ?, ?)'
                                );

                                steps.forEach((step, index) => {
                                    const status = index === 0 ? 'in_progress' : 'pending';
                                    stmt.run([orderId, step.id, step.step_order, status]);
                                });

                                stmt.finalize();

                                res.json({ id: orderId, message: 'Order created successfully' });
                            }
                        );
                    }
                );
            }
        );
    });
});

app.get('/api/orders/:id', authenticate, (req, res) => {
    const orderId = req.params.id;
    const companyId = req.user.companyId;

    db.get(
        `SELECT o.*,
                p.product_name,
                p.product_type,
                w.workflow_name
         FROM orders o
         LEFT JOIN products p ON o.product_id = p.id
         LEFT JOIN workflows w ON o.workflow_id = w.id
         WHERE o.id = ? AND o.company_id = ?`,
        [orderId, companyId],
        (err, order) => {
            if (err || !order) {
                return res.status(404).json({ error: 'Order not found' });
            }

            // Get step records
            db.all(
                `SELECT osr.*, ws.step_name, ws.description, ws.requires_inspection,
                        u.first_name || ' ' || u.last_name as completed_by_name
                 FROM order_step_records osr
                 JOIN workflow_steps ws ON osr.step_id = ws.id
                 LEFT JOIN users u ON osr.completed_by = u.id
                 WHERE osr.order_id = ?
                 ORDER BY osr.step_order`,
                [orderId],
                (err, steps) => {
                    if (err) {
                        return res.status(500).json({ error: 'Failed to fetch order steps' });
                    }

                    order.steps = steps.map(s => ({
                        ...s,
                        form_data: s.form_data ? JSON.parse(s.form_data) : null,
                        attachments: s.attachments ? JSON.parse(s.attachments) : []
                    }));

                    res.json(order);
                }
            );
        }
    );
});

app.put('/api/orders/:id/step/:stepRecordId', authenticate, (req, res) => {
    const { stepRecordId } = req.params;
    const { form_data, notes, attachments } = req.body;
    const userId = req.user.userId;

    db.run(
        `UPDATE order_step_records
         SET status = 'completed',
             completed_at = CURRENT_TIMESTAMP,
             completed_by = ?,
             form_data = ?,
             notes = ?,
             attachments = ?
         WHERE id = ?`,
        [userId, JSON.stringify(form_data), notes, JSON.stringify(attachments), stepRecordId],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to complete step' });
            }

            // Get the order and move to next step
            db.get(
                'SELECT order_id, step_order FROM order_step_records WHERE id = ?',
                [stepRecordId],
                (err, currentStep) => {
                    if (err || !currentStep) {
                        return res.status(500).json({ error: 'Step not found' });
                    }

                    // Find next step
                    db.get(
                        `SELECT osr.id, ws.id as step_id
                         FROM order_step_records osr
                         JOIN workflow_steps ws ON osr.step_id = ws.id
                         WHERE osr.order_id = ? AND osr.step_order = ?`,
                        [currentStep.order_id, currentStep.step_order + 1],
                        (err, nextStep) => {
                            if (nextStep) {
                                // Mark next step as in_progress
                                db.run(
                                    'UPDATE order_step_records SET status = ?, started_at = CURRENT_TIMESTAMP WHERE id = ?',
                                    ['in_progress', nextStep.id]
                                );

                                // Update order current step
                                db.run(
                                    'UPDATE orders SET current_step_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                                    [nextStep.step_id, currentStep.order_id]
                                );
                            } else {
                                // No more steps, mark order as completed
                                db.run(
                                    'UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                                    ['completed', currentStep.order_id]
                                );
                            }

                            res.json({ message: 'Step completed successfully' });
                        }
                    );
                }
            );
        }
    );
});

// ============================================
// SECTION 8: Products & Workflows
// ============================================

app.get('/api/products', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT p.*, w.workflow_name
         FROM products p
         LEFT JOIN workflows w ON p.workflow_id = w.id
         WHERE p.company_id = ? AND p.is_active = 1
         ORDER BY p.product_name`,
        [companyId],
        (err, products) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch products' });
            }
            res.json(products || []);
        }
    );
});

app.get('/api/workflows', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        'SELECT * FROM workflows WHERE company_id = ? AND is_active = 1 ORDER BY workflow_name',
        [companyId],
        (err, workflows) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch workflows' });
            }
            res.json(workflows || []);
        }
    );
});

app.get('/api/workflows/:id/steps', authenticate, (req, res) => {
    const workflowId = req.params.id;

    db.all(
        `SELECT ws.*, d.title as sop_title
         FROM workflow_steps ws
         LEFT JOIN documents d ON ws.sop_document_id = d.id
         WHERE ws.workflow_id = ?
         ORDER BY ws.step_order`,
        [workflowId],
        (err, steps) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch workflow steps' });
            }

            steps = steps.map(s => ({
                ...s,
                form_template: s.form_template ? JSON.parse(s.form_template) : null
            }));

            res.json(steps || []);
        }
    );
});

// ============================================
// SECTION 10: IMPROVEMENT - NCR & Actions
// ============================================

app.get('/api/non-conformances', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT nc.*,
                o.order_number,
                u.first_name || ' ' || u.last_name as detected_by_name
         FROM non_conformances nc
         LEFT JOIN orders o ON nc.order_id = o.id
         LEFT JOIN users u ON nc.detected_by = u.id
         WHERE nc.company_id = ?
         ORDER BY nc.detected_date DESC`,
        [companyId],
        (err, ncs) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch non-conformances' });
            }

            ncs = ncs.map(nc => ({
                ...nc,
                photos: nc.photos ? JSON.parse(nc.photos) : []
            }));

            res.json(ncs || []);
        }
    );
});

app.post('/api/non-conformances', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { ncr_number, nc_type, source, order_id, description, detected_date, product_on_hold, photos } = req.body;

    db.run(
        `INSERT INTO non_conformances (company_id, ncr_number, nc_type, source, order_id, description, detected_by, detected_date, product_on_hold, photos)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [companyId, ncr_number, nc_type, source, order_id, description, req.user.userId, detected_date, product_on_hold, JSON.stringify(photos)],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create non-conformance' });
            }

            // If product on hold, update order status
            if (product_on_hold && order_id) {
                db.run('UPDATE orders SET status = ? WHERE id = ?', ['on_hold', order_id]);
            }

            res.json({ id: this.lastID, message: 'Non-conformance created successfully' });
        }
    );
});

app.get('/api/actions', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const status = req.query.status;

    let query = `
        SELECT a.*, u.first_name || ' ' || u.last_name as assigned_to_name
        FROM actions a
        LEFT JOIN users u ON a.assigned_to = u.id
        WHERE a.company_id = ?
    `;

    const params = [companyId];

    if (status) {
        query += ' AND a.status = ?';
        params.push(status);
    }

    query += ' ORDER BY a.due_date ASC';

    db.all(query, params, (err, actions) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch actions' });
        }
        res.json(actions || []);
    });
});

app.post('/api/actions', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { action_number, source_type, source_id, description, assigned_to, due_date, priority } = req.body;

    db.run(
        `INSERT INTO actions (company_id, action_number, source_type, source_id, description, assigned_to, due_date, priority)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [companyId, action_number, source_type, source_id, description, assigned_to, due_date, priority],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create action' });
            }
            res.json({ id: this.lastID, message: 'Action created successfully' });
        }
    );
});

app.put('/api/actions/:id', authenticate, (req, res) => {
    const actionId = req.params.id;
    const { status, completion_notes } = req.body;

    const completion_date = status === 'completed' ? new Date().toISOString().split('T')[0] : null;

    db.run(
        `UPDATE actions SET status = ?, completion_date = ?, completion_notes = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [status, completion_date, completion_notes, actionId],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to update action' });
            }
            res.json({ message: 'Action updated successfully' });
        }
    );
});

// ============================================
// USERS ROUTES
// ============================================

app.get('/api/users', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        'SELECT id, email, first_name, last_name, role, is_active FROM users WHERE company_id = ?',
        [companyId],
        (err, users) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch users' });
            }
            res.json(users || []);
        }
    );
});

// ============================================
// SECTION 6: Opportunities
// ============================================

app.get('/api/opportunities', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT o.*, u.first_name || ' ' || u.last_name as owner_name
         FROM opportunities o
         LEFT JOIN users u ON o.owner_id = u.id
         WHERE o.company_id = ?
         ORDER BY o.created_at DESC`,
        [companyId],
        (err, opportunities) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch opportunities' });
            }
            res.json(opportunities || []);
        }
    );
});

app.post('/api/opportunities', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { description, category, impact, probability, action_plan, owner_id } = req.body;

    db.run(
        `INSERT INTO opportunities (company_id, opportunity_description, opportunity_category, potential_benefit, feasibility, owner_id, status)
         VALUES (?, ?, ?, ?, ?, ?, 'identified')`,
        [companyId, description, category, impact, probability, owner_id],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create opportunity' });
            }
            res.json({ id: this.lastID, message: 'Opportunity created successfully' });
        }
    );
});

// ============================================
// SECTION 7.5: Document Control
// ============================================

app.get('/api/documents', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const sectionFilter = req.query.section; // Optional: filter by section

    let query = `SELECT d.*, u.first_name || ' ' || u.last_name as owner_name
         FROM documents d
         LEFT JOIN users u ON d.approved_by = u.id
         WHERE d.company_id = ?`;

    const params = [companyId];

    // Filter by section if provided
    if (sectionFilter) {
        // Check both primary section and sections array
        query += ` AND (d.section = ? OR d.sections LIKE ?)`;
        params.push(sectionFilter, `%"${sectionFilter}"%`);
    }

    query += ` ORDER BY d.doc_reference`;

    db.all(query, params, (err, documents) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch documents' });
        }

        // Map database fields to frontend expected fields
        const mappedDocs = (documents || []).map(doc => ({
            id: doc.id,
            doc_reference: doc.doc_reference,
            doc_type: doc.doc_type,
            section: doc.section,
            sections: doc.sections ? JSON.parse(doc.sections) : [doc.section],
            title: doc.title,
            description: doc.description,
            version: doc.version,
            status: doc.status,
            file_url: doc.file_url,
            file_path: doc.file_path,
            owner_name: doc.owner_name || 'Managing Director',
            approved_date: doc.approved_date,
            review_date: doc.review_date,
            next_review_date: doc.next_review_date,
            updated_at: doc.updated_at,
            created_at: doc.created_at
        }));

        res.json(mappedDocs);
    });
});

app.post('/api/documents', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const userId = req.user.userId;
    const { doc_reference, doc_type, section, sections, title, description, version, status } = req.body;

    // Ensure sections is an array and includes the primary section
    const sectionsArray = sections || [section];
    const sectionsJSON = JSON.stringify(sectionsArray);

    db.run(
        `INSERT INTO documents (company_id, doc_reference, doc_type, section, sections, title, description, version, status, approved_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [companyId, doc_reference, doc_type, section, sectionsJSON, title, description, version || '1', status || 'draft', userId],
        function(err) {
            if (err) {
                console.error('Document creation error:', err);
                return res.status(500).json({ error: 'Failed to create document' });
            }
            res.json({ id: this.lastID, message: 'Document created successfully' });
        }
    );
});

app.post('/api/documents/upload', authenticate, upload.single('file'), (req, res) => {
    const companyId = req.user.companyId;
    const documentId = req.body.documentId;

    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    if (!documentId) {
        return res.status(400).json({ error: 'Document ID is required' });
    }

    // Store relative file path for multi-tenant access
    const filePath = `/uploads/company_${companyId}/${req.file.filename}`;
    const fileSize = req.file.size;
    const mimeType = req.file.mimetype;
    const originalName = req.file.originalname;

    // Update document record with file information
    db.run(
        `UPDATE documents
         SET file_path = ?, file_size = ?, mime_type = ?, original_filename = ?
         WHERE id = ? AND company_id = ?`,
        [filePath, fileSize, mimeType, originalName, documentId, companyId],
        function(err) {
            if (err) {
                console.error('Failed to update document with file info:', err);
                // Delete the uploaded file if database update fails
                fs.unlinkSync(req.file.path);
                return res.status(500).json({ error: 'Failed to update document' });
            }

            if (this.changes === 0) {
                // Document not found or doesn't belong to this company
                fs.unlinkSync(req.file.path);
                return res.status(404).json({ error: 'Document not found' });
            }

            res.json({
                message: 'File uploaded successfully',
                file: {
                    path: filePath,
                    size: fileSize,
                    mimeType: mimeType,
                    originalName: originalName
                }
            });
        }
    );
});

// Download document file
app.get('/api/documents/:id/download', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const documentId = req.params.id;

    db.get(
        `SELECT file_path, original_filename, mime_type
         FROM documents
         WHERE id = ? AND company_id = ?`,
        [documentId, companyId],
        (err, doc) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch document' });
            }

            if (!doc || !doc.file_path) {
                return res.status(404).json({ error: 'Document file not found' });
            }

            const filePath = path.join(__dirname, doc.file_path);

            // Check if file exists
            if (!fs.existsSync(filePath)) {
                return res.status(404).json({ error: 'File not found on server' });
            }

            // Set headers for download
            res.setHeader('Content-Type', doc.mime_type);
            res.setHeader('Content-Disposition', `attachment; filename="${doc.original_filename}"`);

            // Stream file to response
            const fileStream = fs.createReadStream(filePath);
            fileStream.pipe(res);
        }
    );
});

// Update document
app.put('/api/documents/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const documentId = req.params.id;
    const { doc_reference, doc_type, section, sections, title, description, version, status } = req.body;

    // Ensure sections is an array and includes the primary section
    const sectionsArray = sections || [section];
    const sectionsJSON = JSON.stringify(sectionsArray);

    db.run(
        `UPDATE documents
         SET doc_reference = ?, doc_type = ?, section = ?, sections = ?,
             title = ?, description = ?, version = ?, status = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND company_id = ?`,
        [doc_reference, doc_type, section, sectionsJSON, title, description, version, status, documentId, companyId],
        function(err) {
            if (err) {
                console.error('Document update error:', err);
                return res.status(500).json({ error: 'Failed to update document' });
            }

            if (this.changes === 0) {
                return res.status(404).json({ error: 'Document not found' });
            }

            res.json({ message: 'Document updated successfully' });
        }
    );
});

// Delete document
app.delete('/api/documents/:id', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const documentId = req.params.id;

    // First get the file path to delete the file
    db.get(
        `SELECT file_path FROM documents WHERE id = ? AND company_id = ?`,
        [documentId, companyId],
        (err, doc) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch document' });
            }

            // Delete the document record
            db.run(
                `DELETE FROM documents WHERE id = ? AND company_id = ?`,
                [documentId, companyId],
                function(err) {
                    if (err) {
                        return res.status(500).json({ error: 'Failed to delete document' });
                    }

                    if (this.changes === 0) {
                        return res.status(404).json({ error: 'Document not found' });
                    }

                    // Delete the file if it exists
                    if (doc && doc.file_path) {
                        const filePath = path.join(__dirname, doc.file_path);
                        if (fs.existsSync(filePath)) {
                            fs.unlinkSync(filePath);
                        }
                    }

                    res.json({ message: 'Document deleted successfully' });
                }
            );
        }
    );
});

// ============================================
// SECTION 8: Suppliers
// ============================================

app.get('/api/suppliers', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT * FROM suppliers
         WHERE company_id = ?
         ORDER BY supplier_name`,
        [companyId],
        (err, suppliers) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch suppliers' });
            }

            // Map database fields to frontend expected fields
            const mappedSuppliers = (suppliers || []).map(s => ({
                id: s.id,
                supplier_name: s.supplier_name,
                contact_person: s.contact_person,
                email: s.email,
                phone: s.phone,
                address: s.address,
                products_supplied: s.supplier_code, // Using supplier_code as placeholder
                quality_rating: s.performance_rating || 'good',
                on_time_delivery: 100, // Default value
                notes: '',
                created_at: s.created_at
            }));

            res.json(mappedSuppliers);
        }
    );
});

app.post('/api/suppliers', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { supplier_name, contact_person, email, phone, address, products_supplied, quality_rating, on_time_delivery, notes } = req.body;

    db.run(
        `INSERT INTO suppliers (company_id, supplier_name, supplier_code, contact_person, email, phone, address, performance_rating, approval_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'approved')`,
        [companyId, supplier_name, products_supplied, contact_person, email, phone, address, quality_rating],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create supplier' });
            }
            res.json({ id: this.lastID, message: 'Supplier created successfully' });
        }
    );
});

// ============================================
// SECTION 9: Audits
// ============================================

app.get('/api/audits', authenticate, (req, res) => {
    const companyId = req.user.companyId;

    db.all(
        `SELECT a.*, u.first_name || ' ' || u.last_name as auditor_name,
         (SELECT COUNT(*) FROM audit_findings WHERE audit_id = a.id) as findings_count
         FROM audits a
         LEFT JOIN users u ON a.auditor_id = u.id
         WHERE a.company_id = ?
         ORDER BY a.audit_date DESC`,
        [companyId],
        (err, audits) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch audits' });
            }

            // Map database fields to frontend expected fields
            const mappedAudits = (audits || []).map(a => ({
                id: a.id,
                audit_type: a.audit_type,
                scope: a.audit_scope,
                planned_date: a.audit_date,
                auditor_id: a.auditor_id,
                auditor_name: a.auditor_name,
                audit_areas: a.audit_criteria,
                status: a.status,
                findings_count: a.findings_count || 0,
                created_at: a.created_at
            }));

            res.json(mappedAudits);
        }
    );
});

app.post('/api/audits', authenticate, (req, res) => {
    const companyId = req.user.companyId;
    const { audit_type, scope, planned_date, auditor_id, audit_areas, status } = req.body;

    db.run(
        `INSERT INTO audits (company_id, audit_type, audit_date, auditor_id, audit_scope, audit_criteria, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [companyId, audit_type, planned_date, auditor_id, scope, audit_areas, status],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create audit' });
            }
            res.json({ id: this.lastID, message: 'Audit created successfully' });
        }
    );
});

// ============================================
// INITIALIZE SAMPLE DATA
// ============================================

function initializeSampleData() {
    // Check if we already have sample data
    db.get('SELECT COUNT(*) as count FROM companies', async (err, result) => {
        if (err || result.count > 0) return;

        console.log('📝 Creating sample data...');

        const hashedPassword = await bcrypt.hash('admin123', 10);

        // Create sample company
        db.run(
            `INSERT INTO companies (company_name, industry, employee_count)
             VALUES ('Northern Cast Acrylics', 'Manufacturing', '11-50')`,
            function() {
                const companyId = this.lastID;

                // Create users
                const users = [
                    ['admin@nca.com', 'Christopher', 'Marmion', 'admin'],
                    ['quality@nca.com', 'Dan', 'Farrow', 'quality_manager'],
                    ['casting@nca.com', 'Kevin', 'Lamborn', 'production']
                ];

                const userStmt = db.prepare(
                    'INSERT INTO users (company_id, email, password_hash, first_name, last_name, role) VALUES (?, ?, ?, ?, ?, ?)'
                );

                let userId1, userId2, userId3;

                userStmt.run([companyId, users[0][0], hashedPassword, users[0][1], users[0][2], users[0][3]], function() { userId1 = this.lastID; });
                userStmt.run([companyId, users[1][0], hashedPassword, users[1][1], users[1][2], users[1][3]], function() { userId2 = this.lastID; });
                userStmt.run([companyId, users[2][0], hashedPassword, users[2][1], users[2][2], users[2][3]], function() {
                    userId3 = this.lastID;
                    userStmt.finalize();

                    // Create workflow
                    db.run(
                        `INSERT INTO workflows (company_id, workflow_name, workflow_type, description)
                         VALUES (?, 'Chromatography Production', 'production', '15-step manufacturing process for chromatography columns')`,
                        [companyId],
                        function() {
                            const workflowId = this.lastID;

                            // Create workflow steps
                            const steps = [
                                [1, 'Material Receipt', 'Receive and inspect raw materials'],
                                [2, 'Casting Room Prep', 'Prepare casting room and equipment'],
                                [3, 'Sifting', 'Sift polymer materials'],
                                [4, 'Weighing', 'Weigh materials on calibrated scales'],
                                [5, 'Mixing', 'Mix monomer and polymer'],
                                [6, 'Casting', 'Cast mixture into molds', 1],
                                [7, 'Loading Autoclave', 'Load molds into autoclave'],
                                [8, 'Unloading Autoclave', 'Unload after polymerization'],
                                [9, 'Visual Inspection', 'Check for visual defects', 1],
                                [10, 'Rough Machining', 'Initial machining to rough dimensions', 1],
                                [11, 'Annealing', 'Heat treatment for stress relief'],
                                [12, 'Finish Machining', 'Final machining to specifications', 1],
                                [13, 'Polishing', 'Polish to final surface finish'],
                                [14, 'Final Annealing', 'Second annealing cycle'],
                                [15, 'Final Validation', 'Complete final inspection and validation', 1],
                                [16, 'Pack & Dispatch', 'Package and ship to customer']
                            ];

                            const stepStmt = db.prepare(
                                `INSERT INTO workflow_steps (workflow_id, step_order, step_name, description, requires_inspection)
                                 VALUES (?, ?, ?, ?, ?)`
                            );

                            steps.forEach(step => {
                                stepStmt.run([workflowId, step[0], step[1], step[2], step[3] || 0]);
                            });

                            stepStmt.finalize();

                            // Create product
                            db.run(
                                `INSERT INTO products (company_id, product_code, product_name, product_type, workflow_id, requires_validation_pack)
                                 VALUES (?, 'CHROM-001', 'Chromatography Column', 'traceable', ?, 1)`,
                                [companyId, workflowId]
                            );

                            // Create sample equipment
                            const equipmentData = [
                                ['VER-001', 'Vernier Caliper #1', 'measurement', 365, '2024-03-15'],
                                ['MIC-001', 'Micrometer #1', 'measurement', 365, '2024-03-15'],
                                ['DEP-001', 'Depth Gauge', 'measurement', 365, '2024-03-15']
                            ];

                            const eqStmt = db.prepare(
                                `INSERT INTO equipment (company_id, equipment_id, equipment_name, equipment_type, calibration_frequency, last_calibration_date, next_calibration_date, status, responsible_person_id)
                                 VALUES (?, ?, ?, ?, ?, ?, date(?, '+' || ? || ' days'), 'calibrated', ?)`
                            );

                            equipmentData.forEach(eq => {
                                eqStmt.run([companyId, eq[0], eq[1], eq[2], eq[3], eq[4], eq[4], eq[3], userId2]);
                            });

                            eqStmt.finalize();

                            console.log('✅ Sample data created successfully');
                            console.log('📧 Login credentials:');
                            console.log('   Email: admin@nca.com');
                            console.log('   Password: admin123');
                        }
                    );
                });
            }
        );
    });
}

// Export app for Lambda
module.exports = app;

// Start server only if not running in Lambda
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`🚀 EZISO Server running on http://localhost:${PORT}`);
    });
}
