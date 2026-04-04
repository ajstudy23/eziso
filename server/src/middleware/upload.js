/**
 * File Upload Middleware using Multer
 * Handles multipart/form-data for file uploads
 */

const multer = require('multer');
const { ValidationError } = require('../utils/errors');

// Configure multer for memory storage (we'll upload to S3)
const storage = multer.memoryStorage();

// File filter
const fileFilter = (req, file, cb) => {
  // Allowed MIME types
  const allowedMimeTypes = [
    // Documents
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    // Images
    'image/jpeg',
    'image/png',
    'image/gif',
    // Text
    'text/plain',
    'text/csv',
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ValidationError(`File type ${file.mimetype} not allowed. Allowed: PDF, Word, Excel, PowerPoint, Images`), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max file size
    files: 1, // Max 1 file per request
  },
  fileFilter: fileFilter,
});

// Export middleware
module.exports = {
  uploadSingle: upload.single('file'),
  uploadMultiple: upload.array('files', 10), // Max 10 files
};
