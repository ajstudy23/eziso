const documentRepository = require('../../models/DocumentRepository');
const supplierRepository = require('../../models/SupplierRepository');
const auditRepository = require('../../models/AuditRepository');
const auditFindingRepository = require('../../models/AuditFindingRepository');
const managementReviewRepository = require('../../models/ManagementReviewRepository');
const communicationRepository = require('../../models/CommunicationRepository');
const scarRepository = require('../../models/ScarRepository');
const customerFeedbackRepository = require('../../models/CustomerFeedbackRepository');
const auditProgrammeRepository = require('../../models/AuditProgrammeRepository');
const fileService = require('./fileService');
const logger = require('../../config/logger');
const { NotFoundError } = require('../../utils/errors');

class SupportService {
  // Documents
  async getAllDocuments(companyId, options = {}) {
    const result = await documentRepository.queryByCompanyId(companyId, options);

    // Add download URLs for documents with files
    if (result.items && result.items.length > 0) {
      result.items = await Promise.all(
        result.items.map(async (doc) => {
          if (doc.s3Key) {
            try {
              doc.downloadUrl = await fileService.getDownloadUrl(companyId, doc.s3Key);
            } catch (error) {
              logger.warn({ error, documentId: doc.id }, 'Failed to generate download URL');
            }
          }
          return doc;
        })
      );
    }

    return result;
  }

  async createDocument(companyId, data, file = null) {
    // If file is provided, upload to S3
    if (file) {
      const uploadResult = await fileService.uploadFile(
        companyId,
        'documents',
        file,
        data.docReference // Use doc reference as part of filename
      );

      // Add file metadata to document data
      data.s3Key = uploadResult.s3Key;
      data.fileName = uploadResult.fileName;
      data.fileSize = uploadResult.fileSize;
      data.mimeType = uploadResult.mimeType;
      data.uploadedAt = uploadResult.uploadedAt;
    }

    // Add company_id to document data
    const documentData = {
      ...data,
      company_id: companyId,
    };

    const document = await documentRepository.create(documentData);

    logger.info(
      {
        companyId,
        documentId: document.id,
        docReference: data.docReference,
        hasFile: !!file,
      },
      'Document created'
    );

    return document;
  }

  async updateDocument(id, companyId, data, file = null) {
    // Get existing document
    const existingDoc = await documentRepository.getById(id);
    if (!existingDoc || existingDoc.company_id !== companyId) {
      throw new NotFoundError('Document', id);
    }

    // If new file is provided, upload to S3 and delete old file
    if (file) {
      // Upload new file
      const uploadResult = await fileService.uploadFile(
        companyId,
        'documents',
        file,
        data.docReference || existingDoc.docReference
      );

      // Delete old file if exists
      if (existingDoc.s3Key) {
        try {
          await fileService.deleteFile(companyId, existingDoc.s3Key);
        } catch (error) {
          logger.warn({ error, s3Key: existingDoc.s3Key }, 'Failed to delete old file');
        }
      }

      // Update file metadata
      data.s3Key = uploadResult.s3Key;
      data.fileName = uploadResult.fileName;
      data.fileSize = uploadResult.fileSize;
      data.mimeType = uploadResult.mimeType;
      data.uploadedAt = uploadResult.uploadedAt;
    }

    const document = await documentRepository.update(id, data);

    logger.info(
      {
        companyId,
        documentId: id,
        hasNewFile: !!file,
      },
      'Document updated'
    );

    return document;
  }

  async deleteDocument(id, companyId) {
    // Get document to find S3 key
    const document = await documentRepository.getById(id);
    if (!document || document.company_id !== companyId) {
      throw new NotFoundError('Document', id);
    }

    // Delete file from S3 if exists
    if (document.s3Key) {
      try {
        await fileService.deleteFile(companyId, document.s3Key);
      } catch (error) {
        logger.warn({ error, s3Key: document.s3Key }, 'Failed to delete file from S3');
      }
    }

    // Delete document from database
    await documentRepository.delete(id);

    logger.info(
      {
        companyId,
        documentId: id,
        hadFile: !!document.s3Key,
      },
      'Document deleted'
    );

    return { message: 'Document deleted successfully' };
  }

  async getDocumentById(id, companyId) {
    const document = await documentRepository.getById(id);

    if (!document || document.company_id !== companyId) {
      throw new NotFoundError('Document', id);
    }

    // Add download URL if file exists
    if (document.s3Key) {
      try {
        document.downloadUrl = await fileService.getDownloadUrl(companyId, document.s3Key);
      } catch (error) {
        logger.warn({ error, documentId: id }, 'Failed to generate download URL');
      }
    }

    return document;
  }

  async getDocumentDownloadUrl(id, companyId) {
    const document = await documentRepository.getById(id);

    if (!document || document.company_id !== companyId) {
      throw new NotFoundError('Document', id);
    }

    if (!document.s3Key) {
      throw new NotFoundError('File', 'No file attached to this document');
    }

    const downloadUrl = await fileService.getDownloadUrl(companyId, document.s3Key);

    return {
      downloadUrl,
      fileName: document.fileName,
      fileSize: document.fileSize,
      mimeType: document.mimeType,
    };
  }

  // Suppliers
  async getAllSuppliers(companyId, options = {}) {
    return supplierRepository.queryByCompanyId(companyId, options);
  }

  async createSupplier(companyId, data) {
    const supplierData = {
      ...data,
      company_id: companyId,
    };
    return supplierRepository.create(supplierData);
  }

  async updateSupplier(id, companyId, data) {
    const existing = await supplierRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Supplier', id);
    }
    return supplierRepository.update(id, data);
  }

  async deleteSupplier(id, companyId) {
    const existing = await supplierRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Supplier', id);
    }
    await supplierRepository.delete(id);
    logger.info({ companyId, supplierId: id }, 'Supplier deleted');
    return { message: 'Supplier deleted successfully' };
  }

  // Audits
  async getAllAudits(companyId, options = {}) {
    return auditRepository.queryByCompanyId(companyId, options);
  }

  async createAudit(companyId, data) {
    const auditData = {
      ...data,
      company_id: companyId,
    };
    return auditRepository.create(auditData);
  }

  async updateAudit(id, companyId, data) {
    const existing = await auditRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Audit', id);
    }
    const audit = await auditRepository.update(id, data);
    logger.info({ companyId, auditId: id }, 'Audit updated');
    return audit;
  }

  async deleteAudit(id, companyId) {
    const existing = await auditRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Audit', id);
    }
    await auditRepository.delete(id);
    logger.info({ companyId, auditId: id }, 'Audit deleted');
    return { message: 'Audit deleted successfully' };
  }

  // Audit Findings
  async getAuditFindings(auditId, companyId, options = {}) {
    // Verify audit belongs to this company
    const audit = await auditRepository.getById(auditId);
    if (!audit || audit.company_id !== companyId) {
      throw new NotFoundError('Audit', auditId);
    }
    return auditFindingRepository.queryByAuditId(auditId, options);
  }

  async createAuditFinding(auditId, companyId, data) {
    // Verify audit belongs to this company
    const audit = await auditRepository.getById(auditId);
    if (!audit || audit.company_id !== companyId) {
      throw new NotFoundError('Audit', auditId);
    }
    const findingData = {
      ...data,
      audit_id: auditId,
      company_id: companyId,
    };
    const finding = await auditFindingRepository.create(findingData);
    logger.info({ companyId, auditId, findingId: finding.id }, 'Audit finding created');
    return finding;
  }

  // Management Reviews
  async getAllManagementReviews(companyId, options = {}) {
    return managementReviewRepository.queryByCompanyId(companyId, options);
  }

  async createManagementReview(companyId, data) {
    const reviewData = {
      ...data,
      company_id: companyId,
    };
    return managementReviewRepository.create(reviewData);
  }

  async updateManagementReview(id, companyId, data) {
    const existing = await managementReviewRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('ManagementReview', id);
    }
    const review = await managementReviewRepository.update(id, data);
    logger.info({ companyId, reviewId: id }, 'Management review updated');
    return review;
  }
  // Communications
  async getAllCommunications(companyId, options = {}) {
    return communicationRepository.queryByCompanyId(companyId, options);
  }

  async createCommunication(companyId, data) {
    const communicationData = {
      ...data,
      company_id: companyId,
    };
    return communicationRepository.create(communicationData);
  }

  async updateCommunication(id, companyId, data) {
    const existing = await communicationRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Communication', id);
    }
    return communicationRepository.update(id, data);
  }

  async deleteCommunication(id, companyId) {
    const existing = await communicationRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Communication', id);
    }
    await communicationRepository.delete(id);
    logger.info({ companyId, communicationId: id }, 'Communication deleted');
    return { message: 'Communication deleted successfully' };
  }

  // SCARs (Supplier Corrective Action Requests)
  async getAllScars(companyId, options = {}) {
    return scarRepository.queryByCompanyId(companyId, options);
  }

  async getSupplierScars(supplierId, companyId) {
    return scarRepository.getBySupplier(supplierId, companyId);
  }

  async createScar(companyId, data) {
    return scarRepository.create(companyId, data);
  }

  async updateScar(id, companyId, data) {
    const existing = await scarRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('SCAR', id);
    }
    return scarRepository.update(id, data);
  }

  async deleteScar(id, companyId) {
    const existing = await scarRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('SCAR', id);
    }
    await scarRepository.delete(id);
    return { message: 'SCAR deleted successfully' };
  }

  // Customer Feedback (ISO 9.1.2)
  async getAllCustomerFeedback(companyId, options = {}) {
    return customerFeedbackRepository.queryByCompanyId(companyId, options);
  }

  async createCustomerFeedback(companyId, data) {
    return customerFeedbackRepository.create(companyId, data);
  }

  async updateCustomerFeedback(id, companyId, data) {
    const existing = await customerFeedbackRepository.getById(id);
    if (!existing || existing.company_id !== companyId) throw new NotFoundError('CustomerFeedback', id);
    return customerFeedbackRepository.update(id, data);
  }

  async deleteCustomerFeedback(id, companyId) {
    const existing = await customerFeedbackRepository.getById(id);
    if (!existing || existing.company_id !== companyId) throw new NotFoundError('CustomerFeedback', id);
    await customerFeedbackRepository.delete(id);
    return { message: 'Feedback deleted successfully' };
  }

  // Audit Programme (ISO 9.2.2)
  async getAllAuditProgramme(companyId, options = {}) {
    return auditProgrammeRepository.queryByCompanyId(companyId, options);
  }

  async createAuditProgrammeEntry(companyId, data) {
    return auditProgrammeRepository.create(companyId, data);
  }

  async updateAuditProgrammeEntry(id, companyId, data) {
    const existing = await auditProgrammeRepository.getById(id);
    if (!existing || existing.company_id !== companyId) throw new NotFoundError('AuditProgramme', id);
    return auditProgrammeRepository.update(id, data);
  }

  async deleteAuditProgrammeEntry(id, companyId) {
    const existing = await auditProgrammeRepository.getById(id);
    if (!existing || existing.company_id !== companyId) throw new NotFoundError('AuditProgramme', id);
    await auditProgrammeRepository.delete(id);
    return { message: 'Audit programme entry deleted' };
  }
}

module.exports = new SupportService();
