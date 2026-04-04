const equipmentRepository = require('../../models/EquipmentRepository');
const calibrationRepository = require('../../models/CalibrationRepository');
const fileService = require('../support/fileService');
const logger = require('../../config/logger');

class ResourceService {
  // Equipment
  async getAllEquipment(companyId, options = {}) {
    return equipmentRepository.queryByCompanyId(companyId, options);
  }

  async createEquipment(companyId, data) {
    return equipmentRepository.create(companyId, data);
  }

  async getEquipmentCalibrations(equipmentId, companyId) {
    return equipmentRepository.getCalibrations(equipmentId, companyId);
  }

  // Calibration
  async createCalibration(companyId, data, file = null) {
    const calibrationData = { ...data };

    if (file) {
      const uploadResult = await fileService.uploadFile(companyId, 'calibrations', file, data.certificate_number || null);
      calibrationData.s3Key = uploadResult.s3Key;
      calibrationData.fileName = uploadResult.fileName;
      calibrationData.fileSize = uploadResult.fileSize;
      calibrationData.mimeType = uploadResult.mimeType;
      calibrationData.uploadedAt = uploadResult.uploadedAt;
    }

    return calibrationRepository.create(companyId, calibrationData);
  }

  async getCalibrationById(id, companyId) {
    const record = await calibrationRepository.getById(id);
    if (!record || record.company_id !== companyId) return null;
    return record;
  }
}

module.exports = new ResourceService();
