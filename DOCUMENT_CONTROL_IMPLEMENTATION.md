# Document Control Implementation Guide

## ✅ Completed

1. **S3 File Service** (`/server/src/services/support/fileService.js`)
   - Multi-tenant security (company isolation)
   - Secure S3 structure: `{companyId}/{category}/{year}/{month}/{filename}`
   - File validation (size, MIME types)
   - Upload/download with presigned URLs
   - Server-side encryption (AES256)
   - Max file size: 50MB
   - Allowed types: PDF, Word, Excel, PowerPoint, Images, Text

2. **Enhanced Document Validator** (`/server/src/validators/supportValidator.js`)
   - Complete ISO 9001:2015 schema
   - Document reference validation (SOP-4A format)
   - Version control
   - Multi-section support
   - Status workflow
   - Date validations

## 🔄 Next Steps

### Backend Updates Needed:

1. **Install AWS SDK dependencies**:
   ```bash
   cd /Users/admin/Dropbox/EZISO_App/server
   npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner multer
   ```

2. **Update supportService.js** to use fileService for S3 operations

3. **Add file upload middleware** (multer) to routes

4. **Update supportController.js** with:
   - `uploadDocument` - Handle file upload
   - `downloadDocument` - Generate download URL
   - Update `createDocument` to integrate with S3
   - Update `deleteDocument` to delete from S3

### Frontend Updates Needed:

1. **Create production-grade Documents.jsx** with:
   - File upload with drag & drop
   - Progress indicators
   - Document filtering (type, section, status)
   - Search functionality
   - Sortable table
   - Bulk actions
   - Export to Excel
   - Document preview
   - Version history

2. **Features to implement**:
   - Advanced filters (date range, author, approver)
   - Document lifecycle workflow
   - Review reminders
   - Approval workflow
   - Document linking (related documents)
   - Audit trail

## S3 Structure

```
eziso-prod-files/
├── {companyId-1}/
│   ├── documents/
│   │   ├── 2025/
│   │   │   ├── 10/
│   │   │   │   ├── {docId}_{timestamp}_{random}_filename.pdf
│   │   │   └── 11/
│   ├── training/
│   ├── calibration/
│   └── audits/
├── {companyId-2}/
    └── ... (same structure, completely isolated)
```

## Security Features

✅ Company isolation (prefix-based access control)
✅ Presigned URLs (time-limited, 1 hour)
✅ Server-side encryption (AES256)
✅ MIME type validation
✅ File size limits
✅ Access logging
✅ Multi-tenant data separation

## Document Types (from ISO 2025)

- **SOP**: Standard Operating Procedures
- **WI**: Work Instructions
- **FORM**: Forms
- **POLICY**: Policies
- **PROCEDURE**: Procedures
- **FLOWCHART**: Flowcharts (FC-)
- **SPREADSHEET**: Spreadsheets (SS-)
- **RECORD**: Records (REC-)
- **TEMPLATE**: Templates
- **DOC**: Documents (DOC-)
- **OTHER**: Other types

## ISO Sections

- 0: Master Document Register
- 1: Company Introduction
- 2: Definitions and References
- 3: Certification Information
- 4: Organizational Context
- 5: Leadership
- 6: Planning
- 7: Support
- 8: Operation
- 9: Performance Evaluation
- 10: Improvement

## Next Command to Run

```bash
cd /Users/admin/Dropbox/EZISO_App/server
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner multer
```
