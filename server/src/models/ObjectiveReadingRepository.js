const BaseRepository = require('./BaseRepository');

class ObjectiveReadingRepository extends BaseRepository {
  constructor() {
    super('objective-readings');
  }

  async getByObjective(objectiveId, companyId) {
    return this.queryByCompanyId(companyId, {
      filterExpression: 'objective_id = :objective_id',
      expressionAttributeValues: { ':objective_id': objectiveId },
    });
  }
}

module.exports = new ObjectiveReadingRepository();
