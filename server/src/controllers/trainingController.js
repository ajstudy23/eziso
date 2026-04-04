const trainingService = require('../services/training/trainingService');
const ApiResponse = require('../utils/response');

class TrainingController {
  async getTrainingMatrix(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await trainingService.getTrainingMatrix(companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async getAllTrainingRecords(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await trainingService.getAllTrainingRecords(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createTrainingRecord(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await trainingService.createTrainingRecord(companyId, req.body, req.file || null);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateTrainingRecord(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await trainingService.updateTrainingRecord(req.params.id, companyId, req.body, req.file || null);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteTrainingRecord(req, res, next) {
    try {
      const { companyId } = req.user;
      await trainingService.deleteTrainingRecord(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Training record deleted' });
    } catch (error) {
      next(error);
    }
  }

  async downloadCertificate(req, res, next) {
    try {
      const { companyId } = req.user;
      const record = await trainingService.getRecordById(req.params.id, companyId);
      if (!record || !record.s3_key) {
        return ApiResponse.error(res, 'No certificate attached to this record', 404);
      }
      const fileService = require('../services/support/fileService');
      if (process.env.STORAGE_TYPE === 's3') {
        const url = await fileService.getDownloadUrl(companyId, record.s3_key);
        return ApiResponse.success(res, { url, fileName: record.file_name });
      }
      const path = require('path');
      const fs = require('fs');
      const localPath = path.join(process.cwd(), 'uploads', record.s3_key);
      if (!fs.existsSync(localPath)) return ApiResponse.error(res, 'Certificate file not found', 404);
      return res.download(localPath, record.file_name || 'certificate.pdf');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TrainingController();
