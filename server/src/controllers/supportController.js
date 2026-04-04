const supportService = require('../services/support/supportService');
const ApiResponse = require('../utils/response');

class SupportController {
  // Documents
  async getAllDocuments(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await supportService.getAllDocuments(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createDocument(req, res, next) {
    try {
      const { companyId } = req.user;
      const file = req.file; // From multer middleware
      const data = await supportService.createDocument(companyId, req.body, file);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateDocument(req, res, next) {
    try {
      const { companyId } = req.user;
      const file = req.file; // From multer middleware
      const data = await supportService.updateDocument(req.params.id, companyId, req.body, file);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async downloadDocument(req, res, next) {
    try {
      const { companyId } = req.user;
      const STORAGE_TYPE = (process.env.STORAGE_TYPE || 's3').toLowerCase();

      if (STORAGE_TYPE === 'local') {
        // Stream file directly — no URL redirect needed
        const fileService = require('../services/support/fileService');
        const supportService_ = require('../services/support/supportService');
        const doc = await supportService_.getDocumentById(req.params.id, companyId);
        if (!doc.s3Key) {
          return res.status(404).json({ success: false, error: { message: 'No file attached to this document' } });
        }
        const result = fileService.readLocalFile(doc.s3Key);
        if (!result) {
          return res.status(404).json({ success: false, error: { message: 'File not found on disk' } });
        }
        const mime = require('mime-types');
        const contentType = mime.lookup(doc.s3Key) || doc.mimeType || 'application/octet-stream';
        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Disposition', `attachment; filename="${doc.fileName || doc.s3Key.split('/').pop()}"`);
        return res.send(result.buffer);
      }

      // S3: return presigned URL as before
      const data = await supportService.getDocumentDownloadUrl(req.params.id, companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteDocument(req, res, next) {
    try {
      const { companyId } = req.user;
      await supportService.deleteDocument(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Document deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getDocumentById(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.getDocumentById(req.params.id, companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  // Suppliers
  async getAllSuppliers(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await supportService.getAllSuppliers(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createSupplier(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.createSupplier(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateSupplier(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.updateSupplier(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteSupplier(req, res, next) {
    try {
      const { companyId } = req.user;
      await supportService.deleteSupplier(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Supplier deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Audits
  async getAllAudits(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await supportService.getAllAudits(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createAudit(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.createAudit(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateAudit(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.updateAudit(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteAudit(req, res, next) {
    try {
      const { companyId } = req.user;
      await supportService.deleteAudit(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Audit deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Audit Findings
  async getAuditFindings(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await supportService.getAuditFindings(req.params.id, companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createAuditFinding(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.createAuditFinding(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  // Management Reviews
  async getAllManagementReviews(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await supportService.getAllManagementReviews(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createManagementReview(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.createManagementReview(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateManagementReview(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.updateManagementReview(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }
  // Communications
  async getAllCommunications(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await supportService.getAllCommunications(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createCommunication(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.createCommunication(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateCommunication(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.updateCommunication(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteCommunication(req, res, next) {
    try {
      const { companyId } = req.user;
      await supportService.deleteCommunication(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Communication deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // SCARs
  async getAllScars(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await supportService.getAllScars(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async getSupplierScars(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await supportService.getSupplierScars(req.params.supplierId, companyId);
      return ApiResponse.success(res, result.items || []);
    } catch (error) {
      next(error);
    }
  }

  async createScar(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.createScar(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateScar(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.updateScar(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteScar(req, res, next) {
    try {
      const { companyId } = req.user;
      await supportService.deleteScar(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'SCAR deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Customer Feedback
  async getAllCustomerFeedback(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await supportService.getAllCustomerFeedback(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) { next(error); }
  }

  async createCustomerFeedback(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.createCustomerFeedback(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) { next(error); }
  }

  async updateCustomerFeedback(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.updateCustomerFeedback(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) { next(error); }
  }

  async deleteCustomerFeedback(req, res, next) {
    try {
      const { companyId } = req.user;
      await supportService.deleteCustomerFeedback(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Feedback deleted' });
    } catch (error) { next(error); }
  }

  // Audit Programme
  async getAllAuditProgramme(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await supportService.getAllAuditProgramme(companyId, {
        limit: parseInt(req.query.limit) || 100,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 100, nextToken: result.nextToken });
    } catch (error) { next(error); }
  }

  async createAuditProgrammeEntry(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.createAuditProgrammeEntry(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) { next(error); }
  }

  async updateAuditProgrammeEntry(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await supportService.updateAuditProgrammeEntry(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) { next(error); }
  }

  async deleteAuditProgrammeEntry(req, res, next) {
    try {
      const { companyId } = req.user;
      await supportService.deleteAuditProgrammeEntry(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Entry deleted' });
    } catch (error) { next(error); }
  }
}

module.exports = new SupportController();
