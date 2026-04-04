/**
 * File Service - S3 or Local Filesystem Storage
 *
 * Respects STORAGE_TYPE env var:
 *   STORAGE_TYPE=local  → writes to server/uploads/ on the local filesystem
 *   STORAGE_TYPE=s3     → uploads to AWS S3 (default for production)
 *
 * S3 key structure (also used as relative path for local storage):
 *   {companyId}/{category}/{year}/{month}/{prefix}_{basename}{ext}
 */

const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const logger = require('../../config/logger');
const { ValidationError } = require('../../utils/errors');

const STORAGE_TYPE = (process.env.STORAGE_TYPE || 's3').toLowerCase();
const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../../../uploads');
const SERVER_BASE_URL = process.env.SERVER_BASE_URL || 'http://localhost:3001';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
  'image/gif',
  'text/plain',
  'text/csv',
];

// Lazy-load S3 dependencies only when needed
let s3Client, FILE_STORAGE_BUCKET, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand, getSignedUrl;
if (STORAGE_TYPE === 's3') {
  ({ s3Client, FILE_STORAGE_BUCKET } = require('../../config/s3'));
  ({ PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } = require('@aws-sdk/client-s3'));
  ({ getSignedUrl } = require('@aws-sdk/s3-request-presigner'));
}

class FileService {
  generateS3Key(companyId, category, filename, documentId = null) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const timestamp = now.getTime();
    const randomStr = crypto.randomBytes(8).toString('hex');

    const sanitized = filename.replace(/[^a-z0-9.-]/gi, '_');
    const ext = path.extname(sanitized);
    const basename = path.basename(sanitized, ext);

    const prefix = documentId
      ? `${documentId}_${timestamp}_${randomStr}`
      : `${timestamp}_${randomStr}`;

    return `${companyId}/${category}/${year}/${month}/${prefix}_${basename}${ext}`;
  }

  validateFile(file) {
    if (!file) throw new ValidationError('No file provided');
    if (file.size > MAX_FILE_SIZE) {
      throw new ValidationError(`File size exceeds maximum allowed size of ${MAX_FILE_SIZE / 1024 / 1024}MB`);
    }
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new ValidationError(`File type ${file.mimetype} is not allowed. Allowed types: PDF, Word, Excel, PowerPoint, images`);
    }
    if (!file.originalname || file.originalname.length > 255) {
      throw new ValidationError('Invalid filename');
    }
    return true;
  }

  // ─── Local filesystem methods ────────────────────────────────────────────────

  async _localUpload(companyId, category, file, documentId = null) {
    this.validateFile(file);
    const key = this.generateS3Key(companyId, category, file.originalname, documentId);
    const localPath = path.join(LOCAL_UPLOADS_DIR, key);
    fs.mkdirSync(path.dirname(localPath), { recursive: true });
    fs.writeFileSync(localPath, file.buffer);
    logger.info({ companyId, category, key, size: file.size }, 'File saved to local storage');
    return {
      s3Key: key,
      fileName: file.originalname,
      fileSize: file.size,
      mimeType: file.mimetype,
      uploadedAt: new Date().toISOString(),
    };
  }

  async _localGetDownloadUrl(companyId, s3Key) {
    if (!s3Key.startsWith(`${companyId}/`)) {
      throw new ValidationError('Access denied: File does not belong to your company');
    }
    // In local mode, downloads are streamed via the authenticated /documents/:id/download endpoint.
    // This URL is a fallback placeholder — not used for browser navigation.
    return `${SERVER_BASE_URL}/api/v1/support/files/${encodeURIComponent(s3Key)}`;
  }

  async _localDeleteFile(companyId, s3Key) {
    if (!s3Key.startsWith(`${companyId}/`)) {
      throw new ValidationError('Access denied: File does not belong to your company');
    }
    const localPath = path.join(LOCAL_UPLOADS_DIR, s3Key);
    if (fs.existsSync(localPath)) {
      fs.unlinkSync(localPath);
      logger.info({ companyId, s3Key }, 'File deleted from local storage');
    }
    return true;
  }

  // Read a locally-stored file (used by the /files/:key serve endpoint)
  readLocalFile(s3Key) {
    const localPath = path.join(LOCAL_UPLOADS_DIR, s3Key);
    if (!fs.existsSync(localPath)) return null;
    return { buffer: fs.readFileSync(localPath), localPath };
  }

  // ─── S3 methods ──────────────────────────────────────────────────────────────

  async _s3Upload(companyId, category, file, documentId = null) {
    this.validateFile(file);
    const s3Key = this.generateS3Key(companyId, category, file.originalname, documentId);
    const command = new PutObjectCommand({
      Bucket: FILE_STORAGE_BUCKET,
      Key: s3Key,
      Body: file.buffer,
      ContentType: file.mimetype,
      Metadata: {
        originalFilename: file.originalname,
        companyId,
        category,
        uploadedAt: new Date().toISOString(),
      },
      ServerSideEncryption: 'AES256',
    });
    await s3Client.send(command);
    logger.info({ companyId, category, s3Key, size: file.size }, 'File uploaded to S3');
    return {
      s3Key,
      fileName: file.originalname,
      fileSize: file.size,
      mimeType: file.mimetype,
      uploadedAt: new Date().toISOString(),
    };
  }

  async _s3GetDownloadUrl(companyId, s3Key) {
    if (!s3Key.startsWith(`${companyId}/`)) {
      throw new ValidationError('Access denied: File does not belong to your company');
    }
    const command = new GetObjectCommand({ Bucket: FILE_STORAGE_BUCKET, Key: s3Key });
    return getSignedUrl(s3Client, command, { expiresIn: 3600 });
  }

  async _s3DeleteFile(companyId, s3Key) {
    if (!s3Key.startsWith(`${companyId}/`)) {
      throw new ValidationError('Access denied: File does not belong to your company');
    }
    const command = new DeleteObjectCommand({ Bucket: FILE_STORAGE_BUCKET, Key: s3Key });
    await s3Client.send(command);
    logger.info({ companyId, s3Key }, 'File deleted from S3');
    return true;
  }

  // ─── Public API (delegates based on STORAGE_TYPE) ────────────────────────────

  async uploadFile(companyId, category, file, documentId = null) {
    try {
      return STORAGE_TYPE === 'local'
        ? await this._localUpload(companyId, category, file, documentId)
        : await this._s3Upload(companyId, category, file, documentId);
    } catch (error) {
      logger.error({ error, companyId, category }, 'File upload failed');
      throw error;
    }
  }

  async getDownloadUrl(companyId, s3Key) {
    try {
      return STORAGE_TYPE === 'local'
        ? await this._localGetDownloadUrl(companyId, s3Key)
        : await this._s3GetDownloadUrl(companyId, s3Key);
    } catch (error) {
      logger.error({ error, companyId, s3Key }, 'Failed to generate download URL');
      throw error;
    }
  }

  async deleteFile(companyId, s3Key) {
    try {
      return STORAGE_TYPE === 'local'
        ? await this._localDeleteFile(companyId, s3Key)
        : await this._s3DeleteFile(companyId, s3Key);
    } catch (error) {
      logger.error({ error, companyId, s3Key }, 'Failed to delete file');
      throw error;
    }
  }

  async getFileMetadata(companyId, s3Key) {
    if (STORAGE_TYPE === 'local') {
      if (!s3Key.startsWith(`${companyId}/`)) {
        throw new ValidationError('Access denied');
      }
      const localPath = path.join(LOCAL_UPLOADS_DIR, s3Key);
      if (!fs.existsSync(localPath)) return null;
      const stat = fs.statSync(localPath);
      return { contentLength: stat.size, lastModified: stat.mtime };
    }
    // S3
    if (!s3Key.startsWith(`${companyId}/`)) {
      throw new ValidationError('Access denied: File does not belong to your company');
    }
    const command = new HeadObjectCommand({ Bucket: FILE_STORAGE_BUCKET, Key: s3Key });
    const response = await s3Client.send(command);
    return {
      contentType: response.ContentType,
      contentLength: response.ContentLength,
      lastModified: response.LastModified,
      metadata: response.Metadata,
    };
  }
}

module.exports = new FileService();
