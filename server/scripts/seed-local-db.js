/**
 * Seeds DynamoDB Local with sample NCA company data for development.
 * Creates an admin user and representative records across key tables.
 *
 * Login: admin@nca.com / Admin123!
 *
 * Usage: npm run db:seed
 */

require('dotenv').config();

const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const TABLE_PREFIX = process.env.DYNAMODB_TABLE_PREFIX || 'eziso-dev';
const ENDPOINT = process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000';
const REGION = process.env.AWS_REGION || 'eu-west-2';

const client = new DynamoDBClient({
  region: REGION,
  endpoint: ENDPOINT,
  credentials: { accessKeyId: 'local', secretAccessKey: 'local' },
});

const db = DynamoDBDocumentClient.from(client, {
  marshallOptions: { removeUndefinedValues: true },
});

const COMPANY_ID = 'nca-001';
const now = new Date().toISOString();

function id() {
  return crypto.randomUUID();
}

function table(name) {
  return `${TABLE_PREFIX}-${name}`;
}

async function put(tableName, item) {
  await db.send(new PutCommand({ TableName: table(tableName), Item: item }));
}

async function seed() {
  console.log(`Seeding DynamoDB at ${ENDPOINT} with prefix "${TABLE_PREFIX}"\n`);

  // ── Company (top-level tenant record used by auth) ─────────────────────────
  await put('companies', {
    id: COMPANY_ID,
    name: 'NCA Ltd',
    industry: 'Manufacturing',
    created_at: now,
    updated_at: now,
  });
  console.log('  Seeded: companies (NCA Ltd)');

  // ── Users ──────────────────────────────────────────────────────────────────
  const passwordHash = await bcrypt.hash('Admin123!', 12);
  const adminId = id();

  await put('users', {
    id: adminId,
    company_id: COMPANY_ID,
    email: 'admin@nca.com',
    password_hash: passwordHash,
    first_name: 'Admin',
    last_name: 'User',
    role: 'admin',
    is_active: true,
    created_at: now,
    updated_at: now,
  });
  console.log('  Seeded: admin@nca.com (admin)');

  await put('users', {
    id: id(),
    company_id: COMPANY_ID,
    email: 'quality@nca.com',
    password_hash: await bcrypt.hash('Admin123!', 12),
    first_name: 'Quality',
    last_name: 'Manager',
    role: 'quality_manager',
    is_active: true,
    created_at: now,
    updated_at: now,
  });
  console.log('  Seeded: quality@nca.com (quality_manager)');

  // ── Company Info ───────────────────────────────────────────────────────────
  await put('company-info', {
    company_id: COMPANY_ID,
    company_name: 'NCA Ltd',
    registration_number: 'NCA-123456',
    address: '1 Quality Street, Manchester, M1 1QA',
    phone: '+44 161 000 0000',
    email: 'info@nca.com',
    website: 'https://www.nca.com',
    industry: 'Manufacturing',
    description: 'Specialist manufacturer of high-quality ISO-certified components.',
    created_at: now,
    updated_at: now,
  });
  console.log('  Seeded: company-info');

  // ── Quality Policy ─────────────────────────────────────────────────────────
  await put('quality-policy', {
    company_id: COMPANY_ID,
    policy_statement: 'NCA Ltd is committed to delivering products that consistently meet customer and regulatory requirements through continual improvement of our Quality Management System.',
    version: '1.0',
    approved_by: 'Admin User',
    approved_date: '2025-01-01',
    review_date: '2026-01-01',
    created_at: now,
    updated_at: now,
  });
  console.log('  Seeded: quality-policy');

  // ── Staff Register ─────────────────────────────────────────────────────────
  const staffData = [
    { name: 'John Smith', job_title: 'Production Manager', department: 'Operations', email: 'john.smith@nca.com' },
    { name: 'Sarah Jones', job_title: 'Quality Manager', department: 'Quality', email: 'sarah.jones@nca.com' },
    { name: 'Mike Brown', job_title: 'Production Operative', department: 'Operations', email: 'mike.brown@nca.com' },
  ];
  for (const s of staffData) {
    await put('staff-register', {
      id: id(),
      company_id: COMPANY_ID,
      ...s,
      start_date: '2020-01-01',
      status: 'active',
      created_at: now,
      updated_at: now,
    });
  }
  console.log('  Seeded: 3 staff members');

  // ── Risks ──────────────────────────────────────────────────────────────────
  const risks = [
    { title: 'Supplier Delivery Delays', description: 'Key raw material suppliers may fail to deliver on time', category: 'supply_chain', probability: 3, impact: 4 },
    { title: 'Equipment Failure', description: 'Critical production equipment breakdown causing downtime', category: 'operational', probability: 2, impact: 5 },
    { title: 'Regulatory Non-Compliance', description: 'Changes to ISO 9001 requirements not captured in time', category: 'compliance', probability: 1, impact: 5 },
  ];
  for (const r of risks) {
    await put('risks', {
      id: id(),
      company_id: COMPANY_ID,
      ...r,
      risk_score: r.probability * r.impact,
      status: 'open',
      owner: 'Quality Manager',
      created_at: now,
      updated_at: now,
    });
  }
  console.log('  Seeded: 3 risks');

  // ── Suppliers ──────────────────────────────────────────────────────────────
  const suppliers = [
    { name: 'Acme Polymers Ltd', contact_name: 'Dave Clarke', email: 'dave@acme-polymers.com', phone: '+44 161 111 1111', category: 'raw_materials', status: 'approved' },
    { name: 'ProPack Solutions', contact_name: 'Emma White', email: 'emma@propack.com', phone: '+44 161 222 2222', category: 'packaging', status: 'approved' },
  ];
  for (const s of suppliers) {
    await put('suppliers', {
      id: id(),
      company_id: COMPANY_ID,
      ...s,
      quality_rating: 4,
      delivery_rating: 4,
      created_at: now,
      updated_at: now,
    });
  }
  console.log('  Seeded: 2 suppliers');

  // ── Non-Conformances ───────────────────────────────────────────────────────
  const ncrs = [
    { title: 'Casting Defect Batch NCA-2024-001', description: 'Surface voids found on 3 units from casting batch NCA-2024-001 during final inspection', type: 'internal', severity: 'major' },
    { title: 'Incorrect Label on Delivery', description: 'Customer reported wrong product label on delivery note for order ORD-2024-055', type: 'customer_complaint', severity: 'minor' },
  ];
  for (const n of ncrs) {
    await put('non-conformances', {
      id: id(),
      company_id: COMPANY_ID,
      ...n,
      status: 'open',
      reported_by: 'Quality Manager',
      reported_date: now,
      created_at: now,
      updated_at: now,
    });
  }
  console.log('  Seeded: 2 non-conformances');

  // ── Audits ─────────────────────────────────────────────────────────────────
  await put('audits', {
    id: id(),
    company_id: COMPANY_ID,
    title: 'Internal Audit - Section 7 Support',
    audit_type: 'internal',
    status: 'planned',
    scheduled_date: '2025-03-15',
    auditor: 'Quality Manager',
    scope: 'Section 7: Support — calibration, training, communications',
    created_at: now,
    updated_at: now,
  });
  console.log('  Seeded: 1 audit');

  // ── Products ───────────────────────────────────────────────────────────────
  const products = [
    { name: 'Standard Lens', sku: 'LENS-STD-001', description: 'Standard optical lens component', category: 'lens', unit: 'each' },
    { name: 'Premium Lens', sku: 'LENS-PRE-002', description: 'Premium grade optical lens', category: 'lens', unit: 'each' },
  ];
  for (const p of products) {
    await put('products', {
      id: id(),
      company_id: COMPANY_ID,
      ...p,
      status: 'active',
      created_at: now,
      updated_at: now,
    });
  }
  console.log('  Seeded: 2 products');

  console.log(`\nSeed complete. Login: admin@nca.com / Admin123!`);
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
