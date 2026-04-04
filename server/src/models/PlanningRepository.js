const BaseRepository = require('./BaseRepository');

class PlanningRepository extends BaseRepository {
  constructor() {
    super('planning-information');
  }
}

module.exports = new PlanningRepository();
