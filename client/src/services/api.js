import axios from 'axios';

// Use environment variable for API URL (works in both local and production)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
    baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Unwrap response data - backend returns { success: true, data: {...} }
api.interceptors.response.use((response) => {
    // If response has the standard format { success, data }, unwrap it
    if (response.data && response.data.success !== undefined && response.data.data !== undefined) {
        response.data = response.data.data;
    }
    return response;
}, (error) => {
    if (error.response?.status === 401) {
        // Clear stored credentials immediately
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Notify the app so React state is also cleared
        window.dispatchEvent(new CustomEvent('auth:expired'));
    }
    return Promise.reject(error);
});

// Auth
export const login = (email, password) => api.post('/v1/auth/login', { email, password });
export const register = (data) => api.post('/v1/auth/register', data);

// Dashboard
export const getDashboardStats = () => api.get('/v1/dashboard/stats');
export const getRecentOrders = () => api.get('/v1/dashboard/recent-orders');
export const getNotifications = () => api.get('/v1/dashboard/notifications');
export const getDashboardAlerts = () => api.get('/v1/dashboard/alerts');

// Section 1: Company Introduction
export const getCompanyInfo = () => api.get('/v1/company');
export const updateCompanyInfo = (data) => api.put('/v1/company', data);

// Section 2: QMS Scope
export const getQMSScope = () => api.get('/v1/planning/qms-scope');
export const updateQMSScope = (data) => api.post('/v1/planning/qms-scope', data);

// Section 3: Quality Policy
export const getQualityPolicy = () => api.get('/v1/planning/quality-policy');
export const updateQualityPolicy = (data) => api.post('/v1/planning/quality-policy', data);

// Section 4: Context
export const getSWOT = () => api.get('/v1/planning/swot');
export const createSWOT = (data) => api.post('/v1/planning/swot', data);
export const getPESTLE = () => api.get('/v1/planning/pestle');
export const createPESTLE = (data) => api.post('/v1/planning/pestle', data);
export const getInterestedParties = () => api.get('/v1/context/interested-parties');
export const createInterestedParty = (data) => api.post('/v1/context/interested-parties', data);
export const updateInterestedParty = (id, data) => api.put(`/v1/context/interested-parties/${id}`, data);
export const deleteInterestedParty = (id) => api.delete(`/v1/context/interested-parties/${id}`);
export const getContextInformation = () => api.get('/v1/context/info');
export const updateContextInformation = (data) => api.post('/v1/context/info', data);

// Section 5: Leadership
export const getLeadershipInformation = () => api.get('/v1/context/leadership');
export const updateLeadershipInformation = (data) => api.post('/v1/context/leadership', data);
export const getStaffRegister = () => api.get('/v1/people/staff');
export const createStaffMember = (data) => api.post('/v1/people/staff', data);
export const updateStaffMember = (id, data) => api.put(`/v1/people/staff/${id}`, data);
export const deleteStaffMember = (id) => api.delete(`/v1/people/staff/${id}`);
export const getOrganizationStructure = () => api.get('/v1/people/organization');
export const updateOrganizationStructure = (data) => api.post('/v1/people/organization', data);

// Section 6: Planning
export const getRisks = () => api.get('/v1/risk/risks');
export const createRisk = (data) => api.post('/v1/risk/risks', data);
export const updateRisk = (id, data) => api.put(`/v1/risk/risks/${id}`, data);
export const deleteRisk = (id) => api.delete(`/v1/risk/risks/${id}`);

export const getObjectives = () => api.get('/v1/risk/objectives');
export const createObjective = (data) => api.post('/v1/risk/objectives', data);
export const updateObjective = (id, data) => api.put(`/v1/risk/objectives/${id}`, data);
export const deleteObjective = (id) => api.delete(`/v1/risk/objectives/${id}`);

export const getOpportunities = () => api.get('/v1/risk/opportunities');
export const createOpportunity = (data) => api.post('/v1/risk/opportunities', data);
export const updateOpportunity = (id, data) => api.put(`/v1/risk/opportunities/${id}`, data);
export const deleteOpportunity = (id) => api.delete(`/v1/risk/opportunities/${id}`);

export const getChangeRequests = () => api.get('/v1/change');
export const createChangeRequest = (data) => api.post('/v1/change', data);
export const updateChangeRequest = (id, data) => api.put(`/v1/change/${id}`, data);
export const deleteChangeRequest = (id) => api.delete(`/v1/change/${id}`);

export const getPlanningInformation = () => api.get('/v1/planning/info');
export const updatePlanningInformation = (data) => api.post('/v1/planning/info', data);

// Section 7: Training
export const getTrainingMatrix = () => api.get('/v1/training/matrix');
export const getTrainingRecords = () => api.get('/v1/training/records');
export const createTrainingRecord = (data) => api.post('/v1/training/records', data, {
    headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
});
export const updateTrainingRecord = (id, data) => api.put(`/v1/training/records/${id}`, data, {
    headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
});
export const deleteTrainingRecord = (id) => api.delete(`/v1/training/records/${id}`);
export const downloadTrainingCertificate = (id) => api.get(`/v1/training/records/${id}/certificate`);

// Section 7: Calibration
export const getEquipment = () => api.get('/v1/resource/equipment');
export const createEquipment = (data) => api.post('/v1/resource/equipment', data);
export const getCalibrations = (equipmentId) => api.get(`/v1/resource/equipment/${equipmentId}/calibrations`);
export const createCalibration = (data) => api.post('/v1/resource/calibrations', data, {
    headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
});
export const downloadCalibrationCertificate = (calibrationId) => api.get(`/v1/resource/calibrations/${calibrationId}/certificate`);

// Section 7: Communication
export const getCommunications = () => api.get('/v1/support/communications');
export const createCommunication = (data) => api.post('/v1/support/communications', data);
export const updateCommunication = (id, data) => api.put(`/v1/support/communications/${id}`, data);
export const deleteCommunication = (id) => api.delete(`/v1/support/communications/${id}`);

// Section 7.5: Documented Information
export const getDocuments = (params) => api.get('/v1/support/documents', { params });
export const getDocumentById = (id) => api.get(`/v1/support/documents/${id}`);
export const createDocument = (data) => api.post('/v1/support/documents', data);
export const updateDocument = (id, data) => api.put(`/v1/support/documents/${id}`, data);
export const deleteDocument = (id) => api.delete(`/v1/support/documents/${id}`);

// Section 8: Operations
export const getOrders = (status = null) => api.get('/v1/operations/orders', { params: { status } });
export const getOrder = (id) => api.get(`/v1/operations/orders/${id}`);
export const createOrder = (data) => api.post('/v1/operations/orders', data);
export const updateOrder = (id, data) => api.put(`/v1/operations/orders/${id}`, data);
export const deleteOrder = (id) => api.delete(`/v1/operations/orders/${id}`);
export const completeOrderStep = (orderId, stepRecordId, data) =>
    api.put(`/v1/operations/orders/${orderId}/steps/${stepRecordId}`, data);

export const getProducts = () => api.get('/v1/operations/products');
export const createProduct = (data) => api.post('/v1/operations/products', data);
export const updateProduct = (id, data) => api.put(`/v1/operations/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/v1/operations/products/${id}`);

export const getWorkflows = () => api.get('/v1/operations/workflows');
export const getWorkflowSteps = (workflowId) => api.get(`/v1/operations/workflows/${workflowId}/steps`);
export const createWorkflow = (data) => api.post('/v1/operations/workflows', data);
export const updateWorkflow = (id, data) => api.put(`/v1/operations/workflows/${id}`, data);
export const createWorkflowStep = (workflowId, data) => api.post(`/v1/operations/workflows/${workflowId}/steps`, data);
export const updateWorkflowStep = (workflowId, stepId, data) => api.put(`/v1/operations/workflows/${workflowId}/steps/${stepId}`, data);
export const deleteWorkflowStep = (workflowId, stepId) => api.delete(`/v1/operations/workflows/${workflowId}/steps/${stepId}`);

export const getPurchaseOrders = () => api.get('/v1/operations/purchase-orders');
export const createPurchaseOrder = (data) => api.post('/v1/operations/purchase-orders', data);
export const updatePurchaseOrder = (id, data) => api.put(`/v1/operations/purchase-orders/${id}`, data);
export const deletePurchaseOrder = (id) => api.delete(`/v1/operations/purchase-orders/${id}`);

export const getSuppliers = () => api.get('/v1/support/suppliers');
export const createSupplier = (data) => api.post('/v1/support/suppliers', data);
export const updateSupplier = (id, data) => api.put(`/v1/support/suppliers/${id}`, data);
export const deleteSupplier = (id) => api.delete(`/v1/support/suppliers/${id}`);

// Section 8: SCARs (Supplier Corrective Action Requests)
export const getScars = () => api.get('/v1/support/scars');
export const getSupplierScars = (supplierId) => api.get(`/v1/support/suppliers/${supplierId}/scars`);
export const createScar = (data) => api.post('/v1/support/scars', data);
export const updateScar = (id, data) => api.put(`/v1/support/scars/${id}`, data);
export const deleteScar = (id) => api.delete(`/v1/support/scars/${id}`);

// Section 8: Inspection Records
export const getInspectionRecords = () => api.get('/v1/operations/inspection-records');
export const getOrderInspectionRecords = (orderId) => api.get(`/v1/operations/orders/${orderId}/inspection-records`);
export const createInspectionRecord = (data) => api.post('/v1/operations/inspection-records', data);
export const updateInspectionRecord = (id, data) => api.put(`/v1/operations/inspection-records/${id}`, data);
export const deleteInspectionRecord = (id) => api.delete(`/v1/operations/inspection-records/${id}`);

// Section 9: Customer Feedback (ISO 9.1.2)
export const getCustomerFeedback = () => api.get('/v1/support/customer-feedback');
export const createCustomerFeedback = (data) => api.post('/v1/support/customer-feedback', data);
export const updateCustomerFeedback = (id, data) => api.put(`/v1/support/customer-feedback/${id}`, data);
export const deleteCustomerFeedback = (id) => api.delete(`/v1/support/customer-feedback/${id}`);

// Section 9: Audit Programme (ISO 9.2.2)
export const getAuditProgramme = () => api.get('/v1/support/audit-programme');
export const createAuditProgrammeEntry = (data) => api.post('/v1/support/audit-programme', data);
export const updateAuditProgrammeEntry = (id, data) => api.put(`/v1/support/audit-programme/${id}`, data);
export const deleteAuditProgrammeEntry = (id) => api.delete(`/v1/support/audit-programme/${id}`);

// Section 9: Performance Evaluation
export const getAudits = () => api.get('/v1/support/audits');
export const createAudit = (data) => api.post('/v1/support/audits', data);
export const updateAudit = (id, data) => api.put(`/v1/support/audits/${id}`, data);
export const deleteAudit = (id) => api.delete(`/v1/support/audits/${id}`);
export const getAuditFindings = (auditId) => api.get(`/v1/support/audits/${auditId}/findings`);
export const createAuditFinding = (auditId, data) => api.post(`/v1/support/audits/${auditId}/findings`, data);
export const getManagementReviews = () => api.get('/v1/support/management-reviews');
export const createManagementReview = (data) => api.post('/v1/support/management-reviews', data);
export const updateManagementReview = (id, data) => api.put(`/v1/support/management-reviews/${id}`, data);

// Section 10: Improvement
export const getNonConformances = () => api.get('/v1/operations/non-conformances');
export const createNonConformance = (data) => api.post('/v1/operations/non-conformances', data);
export const updateNonConformance = (id, data) => api.put(`/v1/operations/non-conformances/${id}`, data);
export const deleteNonConformance = (id) => api.delete(`/v1/operations/non-conformances/${id}`);

export const getActions = (status = null) => api.get('/v1/operations/actions', { params: { status } });
export const createAction = (data) => api.post('/v1/operations/actions', data);
export const updateAction = (id, data) => api.put(`/v1/operations/actions/${id}`, data);
export const deleteAction = (id) => api.delete(`/v1/operations/actions/${id}`);

// Section 6: Objective Readings (performance tracking)
export const getObjectiveReadings = (objectiveId) => api.get(`/v1/risk/objectives/${objectiveId}/readings`);
export const createObjectiveReading = (objectiveId, data) => api.post(`/v1/risk/objectives/${objectiveId}/readings`, data);
export const deleteObjectiveReading = (objectiveId, readingId) => api.delete(`/v1/risk/objectives/${objectiveId}/readings/${readingId}`);

// Users (people/staff lookup)
export const getUsers = () => api.get('/v1/people/users');

// ─── User Management (admin) ───────────────────────────────────────────
export const adminListUsers = () => api.get('/v1/admin/users');
export const adminCreateUser = (data) => api.post('/v1/admin/users', data);
export const adminInviteUser = (data) => api.post('/v1/admin/users/invite', data);
export const adminUpdateUser = (id, data) => api.patch(`/v1/admin/users/${id}`, data);
export const adminDeactivateUser = (id) => api.post(`/v1/admin/users/${id}/deactivate`);
export const adminActivateUser = (id) => api.post(`/v1/admin/users/${id}/activate`);
export const adminSendResetEmail = (id) => api.post(`/v1/admin/users/${id}/reset-password`);

// ─── Auth: profile + password ─────────────────────────────────────────
export const getProfile = () => api.get('/v1/auth/profile');
export const updateProfile = (data) => api.patch('/v1/auth/profile', data);
export const changePassword = (data) => api.patch('/v1/auth/change-password', data);

// ─── Auth: public flows ───────────────────────────────────────────────
export const forgotPassword = (email) => api.post('/v1/auth/forgot-password', { email });
export const resetPassword = (token, password) => api.post('/v1/auth/reset-password', { token, password });
export const acceptInvite = (token, password) => api.post('/v1/auth/accept-invite', { token, password });
export const validateToken = (token, type) => api.get('/v1/auth/validate-token', { params: { token, type } });

export default api;
