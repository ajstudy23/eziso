/**
 * Creates all DynamoDB tables for local development.
 * Uses DynamoDB Local running at http://localhost:8000.
 * Safe to run multiple times — skips tables that already exist.
 *
 * Usage: npm run db:init
 */

require('dotenv').config();

const { DynamoDBClient, CreateTableCommand } = require('@aws-sdk/client-dynamodb');

const TABLE_PREFIX = process.env.DYNAMODB_TABLE_PREFIX || 'eziso-dev';
const ENDPOINT = process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000';
const REGION = process.env.AWS_REGION || 'eu-west-2';

const client = new DynamoDBClient({
  region: REGION,
  endpoint: ENDPOINT,
  credentials: { accessKeyId: 'local', secretAccessKey: 'local' },
});

// Tables with company_id as the primary key (single-record-per-company tables).
// These use getByCompanyId() / upsertByCompanyId() which do GetItem with Key: { company_id }.
const SPECIAL_KEYS = {
  'company-info':           { hashKey: 'company_id', hashType: 'S' },
  'context-information':    { hashKey: 'company_id', hashType: 'S' },
  'leadership-information': { hashKey: 'company_id', hashType: 'S' },
  'planning-information':   { hashKey: 'company_id', hashType: 'S' },
  'qms-scope':              { hashKey: 'company_id', hashType: 'S' },
  'quality-policy':         { hashKey: 'company_id', hashType: 'S' },
  'swot-analysis':          { hashKey: 'company_id', hashType: 'S' },
  'pestle-analysis':        { hashKey: 'company_id', hashType: 'S' },
  'training-matrix':        { hashKey: 'company_id', hashType: 'S' },
};

// Tables that need additional GSIs beyond the standard CompanyIndex.
// Key = table name, value = array of extra GSI definitions (AttributeDefinitions included separately).
const EXTRA_GSIS = {
  tokens: {
    attributeDefs: [
      { AttributeName: 'user_id', AttributeType: 'S' },
      { AttributeName: 'type', AttributeType: 'S' },
    ],
    indexes: [
      {
        IndexName: 'UserIndex',
        KeySchema: [{ AttributeName: 'user_id', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
      },
      {
        IndexName: 'TypeIndex',
        KeySchema: [{ AttributeName: 'type', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
  },
  'audit-findings': {
    attributeDefs: [{ AttributeName: 'audit_id', AttributeType: 'S' }],
    indexes: [
      {
        IndexName: 'AuditIndex',
        KeySchema: [{ AttributeName: 'audit_id', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
  },
  users: {
    attributeDefs: [{ AttributeName: 'email', AttributeType: 'S' }],
    indexes: [
      {
        IndexName: 'EmailIndex',
        KeySchema: [{ AttributeName: 'email', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
  },
};

// All 46 tables used by EZISO
const TABLE_NAMES = [
  'tokens',
  'actions',
  'audit-findings',
  'companies',
  'audits',
  'calibration-records',
  'certificates',
  'change-requests',
  'communications',
  'company-info',
  'context-information',
  'corrective-actions',
  'document-history',
  'documents',
  'equipment',
  'inspection-records',
  'interested-parties',
  'customer-feedback',
  'audit-programme',
  'objective-readings',
  'scars',
  'leadership-information',
  'management-reviews',
  'material-batches',
  'materials',
  'non-conformances',
  'notifications',
  'objectives',
  'opportunities',
  'order-materials',
  'order-step-records',
  'orders',
  'organization-structure',
  'pestle-analysis',
  'planning-information',
  'products',
  'purchase-orders',
  'qms-scope',
  'quality-policy',
  'risks',
  'staff-register',
  'suppliers',
  'swot-analysis',
  'training-matrix',
  'training-records',
  'users',
  'workflows',
  'workflow-steps',
];

async function createTable(tableName) {
  const fullName = `${TABLE_PREFIX}-${tableName}`;
  const extra = EXTRA_GSIS[tableName] || { attributeDefs: [], indexes: [] };
  const specialKey = SPECIAL_KEYS[tableName];

  // For tables whose primary key IS company_id, skip CompanyIndex (it would be a duplicate key).
  const hashKey = specialKey ? specialKey.hashKey : 'id';
  const hashType = specialKey ? specialKey.hashType : 'S';

  const attributeDefinitions = [{ AttributeName: hashKey, AttributeType: hashType }];
  const gsis = [];

  if (!specialKey) {
    // Standard tables: add company_id as a GSI
    attributeDefinitions.push({ AttributeName: 'company_id', AttributeType: 'S' });
    gsis.push({
      IndexName: 'CompanyIndex',
      KeySchema: [{ AttributeName: 'company_id', KeyType: 'HASH' }],
      Projection: { ProjectionType: 'ALL' },
    });
  }

  // Extra GSIs (e.g. AuditIndex on audit-findings)
  for (const def of extra.attributeDefs) {
    if (!attributeDefinitions.find((a) => a.AttributeName === def.AttributeName)) {
      attributeDefinitions.push(def);
    }
  }
  gsis.push(...(extra.indexes || []));

  const command = new CreateTableCommand({
    TableName: fullName,
    KeySchema: [{ AttributeName: hashKey, KeyType: 'HASH' }],
    AttributeDefinitions: attributeDefinitions,
    ...(gsis.length > 0 && { GlobalSecondaryIndexes: gsis }),
    BillingMode: 'PAY_PER_REQUEST',
  });

  try {
    await client.send(command);
    console.log(`  Created: ${fullName}`);
  } catch (err) {
    if (err.name === 'ResourceInUseException') {
      console.log(`  Exists:  ${fullName}`);
    } else {
      throw err;
    }
  }
}

async function main() {
  console.log(`Initialising DynamoDB tables at ${ENDPOINT} with prefix "${TABLE_PREFIX}"\n`);

  for (const name of TABLE_NAMES) {
    await createTable(name);
  }

  console.log(`\nDone. ${TABLE_NAMES.length} tables ready.`);
}

main().catch((err) => {
  console.error('Failed to initialise tables:', err.message);
  process.exit(1);
});
