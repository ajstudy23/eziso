const express = require('express');
const router = express.Router();
const supportController = require('../../controllers/supportController');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { uploadSingle } = require('../../middleware/upload');
const { documentSchema, supplierSchema, auditSchema, auditFindingSchema, managementReviewSchema, communicationSchema, scarSchema, customerFeedbackSchema, auditProgrammeSchema } = require('../../validators/supportValidator');

router.use(authenticate);

// Local file serving (used when STORAGE_TYPE=local)
// Documents
router.get('/documents', supportController.getAllDocuments.bind(supportController));

// Create document with optional file upload
router.post(
  '/documents',
  uploadSingle, // Handle file upload first
  validate(documentSchema), // Then validate
  supportController.createDocument.bind(supportController)
);

router.get('/documents/:id', supportController.getDocumentById.bind(supportController));

// Get download URL for document file
router.get('/documents/:id/download', supportController.downloadDocument.bind(supportController));

// Update document with optional file upload
router.put(
  '/documents/:id',
  uploadSingle, // Handle file upload first
  validate(documentSchema), // Then validate
  supportController.updateDocument.bind(supportController)
);

router.delete('/documents/:id', supportController.deleteDocument.bind(supportController));

// Suppliers
router.get('/suppliers', supportController.getAllSuppliers.bind(supportController));
router.post('/suppliers', validate(supplierSchema), supportController.createSupplier.bind(supportController));
router.put('/suppliers/:id', validate(supplierSchema), supportController.updateSupplier.bind(supportController));
router.delete('/suppliers/:id', supportController.deleteSupplier.bind(supportController));

// Audits
router.get('/audits', supportController.getAllAudits.bind(supportController));
router.post('/audits', validate(auditSchema), supportController.createAudit.bind(supportController));
router.put('/audits/:id', validate(auditSchema), supportController.updateAudit.bind(supportController));
router.delete('/audits/:id', supportController.deleteAudit.bind(supportController));

// Audit Findings
router.get('/audits/:id/findings', supportController.getAuditFindings.bind(supportController));
router.post('/audits/:id/findings', validate(auditFindingSchema), supportController.createAuditFinding.bind(supportController));

// Management Reviews
router.get('/management-reviews', supportController.getAllManagementReviews.bind(supportController));
router.post('/management-reviews', validate(managementReviewSchema), supportController.createManagementReview.bind(supportController));
router.put('/management-reviews/:id', validate(managementReviewSchema), supportController.updateManagementReview.bind(supportController));

// SCARs (Supplier Corrective Action Requests)
router.get('/scars', supportController.getAllScars.bind(supportController));
router.get('/suppliers/:supplierId/scars', supportController.getSupplierScars.bind(supportController));
router.post('/scars', validate(scarSchema), supportController.createScar.bind(supportController));
router.put('/scars/:id', validate(scarSchema), supportController.updateScar.bind(supportController));
router.delete('/scars/:id', supportController.deleteScar.bind(supportController));

// Customer Feedback (ISO 9.1.2)
router.get('/customer-feedback', supportController.getAllCustomerFeedback.bind(supportController));
router.post('/customer-feedback', validate(customerFeedbackSchema), supportController.createCustomerFeedback.bind(supportController));
router.put('/customer-feedback/:id', validate(customerFeedbackSchema), supportController.updateCustomerFeedback.bind(supportController));
router.delete('/customer-feedback/:id', supportController.deleteCustomerFeedback.bind(supportController));

// Audit Programme (ISO 9.2.2)
router.get('/audit-programme', supportController.getAllAuditProgramme.bind(supportController));
router.post('/audit-programme', validate(auditProgrammeSchema), supportController.createAuditProgrammeEntry.bind(supportController));
router.put('/audit-programme/:id', validate(auditProgrammeSchema), supportController.updateAuditProgrammeEntry.bind(supportController));
router.delete('/audit-programme/:id', supportController.deleteAuditProgrammeEntry.bind(supportController));

// Communications
router.get('/communications', supportController.getAllCommunications.bind(supportController));
router.post('/communications', validate(communicationSchema), supportController.createCommunication.bind(supportController));
router.put('/communications/:id', validate(communicationSchema), supportController.updateCommunication.bind(supportController));
router.delete('/communications/:id', supportController.deleteCommunication.bind(supportController));

module.exports = router;
