const resourceService = require('../services/resource/resourceService');
const ApiResponse = require('../utils/response');

class ResourceController {
  async getAllEquipment(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await resourceService.getAllEquipment(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createEquipment(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await resourceService.createEquipment(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async getEquipmentCalibrations(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await resourceService.getEquipmentCalibrations(req.params.id, companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async createCalibration(req, res, next) {
    try {
      const { companyId } = req.user;
      const file = req.file || null;
      const data = await resourceService.createCalibration(companyId, req.body, file);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async downloadCalibrationCertificate(req, res, next) {
    try {
      const { companyId } = req.user;
      const STORAGE_TYPE = (process.env.STORAGE_TYPE || 's3').toLowerCase();

      if (STORAGE_TYPE === 'local') {
        const fileService = require('../services/support/fileService');
        const record = await resourceService.getCalibrationById(req.params.id, companyId);
        if (!record || !record.s3Key) {
          return res.status(404).json({ success: false, error: { message: 'No certificate file found' } });
        }
        const filePath = require('path').join(process.cwd(), 'uploads', record.s3Key);
        return res.download(filePath, record.fileName || 'certificate');
      } else {
        const fileService = require('../services/support/fileService');
        const record = await resourceService.getCalibrationById(req.params.id, companyId);
        if (!record || !record.s3Key) {
          return res.status(404).json({ success: false, error: { message: 'No certificate file found' } });
        }
        const downloadUrl = await fileService.getDownloadUrl(companyId, record.s3Key);
        return res.json({ success: true, data: { downloadUrl } });
      }
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ResourceController();
