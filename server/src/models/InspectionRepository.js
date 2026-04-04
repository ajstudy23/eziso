const BaseRepository = require('./BaseRepository');

class InspectionRepository extends BaseRepository {
  constructor() {
    super('inspection-records');
  }
}

module.exports = new InspectionRepository();
