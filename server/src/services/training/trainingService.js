const trainingRepository = require('../../models/TrainingRepository');
const fileService = require('../support/fileService');
const logger = require('../../config/logger');

class TrainingService {
  async getTrainingMatrix(companyId) {
    return trainingRepository.getMatrix(companyId);
  }

  async getAllTrainingRecords(companyId, options = {}) {
    return trainingRepository.queryByCompanyId(companyId, options);
  }

  async createTrainingRecord(companyId, data, file = null) {
    const recordData = { ...data };
    if (file) {
      const uploaded = await fileService.uploadFile(companyId, 'training-certificates', file, data.training_name);
      recordData.s3_key = uploaded.s3Key;
      recordData.file_name = uploaded.fileName;
      recordData.file_size = uploaded.fileSize;
      recordData.mime_type = uploaded.mimeType;
      recordData.uploaded_at = uploaded.uploadedAt;
    }
    return trainingRepository.create(companyId, recordData);
  }

  async updateTrainingRecord(id, companyId, data, file = null) {
    const recordData = { ...data };
    if (file) {
      const uploaded = await fileService.uploadFile(companyId, 'training-certificates', file, data.training_name || id);
      recordData.s3_key = uploaded.s3Key;
      recordData.file_name = uploaded.fileName;
      recordData.file_size = uploaded.fileSize;
      recordData.mime_type = uploaded.mimeType;
      recordData.uploaded_at = uploaded.uploadedAt;
    }
    return trainingRepository.update(id, companyId, recordData);
  }

  async deleteTrainingRecord(id, companyId) {
    return trainingRepository.delete(id, companyId);
  }

  async getRecordById(id, companyId) {
    return trainingRepository.getById(id, companyId);
  }
}

module.exports = new TrainingService();
