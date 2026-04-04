const BaseRepository = require('./BaseRepository');

class QualityPolicyRepository extends BaseRepository {
  constructor() {
    super('quality-policy');
  }
}

module.exports = new QualityPolicyRepository();
