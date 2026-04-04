const BaseRepository = require('./BaseRepository');

class CalibrationRepository extends BaseRepository {
  constructor() {
    super('calibration-records');
  }
}

module.exports = new CalibrationRepository();
