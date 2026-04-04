const { S3Client } = require('@aws-sdk/client-s3');

const FILE_STORAGE_BUCKET = process.env.FILE_STORAGE_BUCKET || 'eziso-prod-files';

// Create S3 client
// Lambda provides credentials via execution role
const s3Client = new S3Client({
  region: 'eu-west-2',
});

module.exports = {
  s3Client,
  FILE_STORAGE_BUCKET,
};
