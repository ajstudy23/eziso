const BaseRepository = require('./BaseRepository');

class DocumentHistoryRepository extends BaseRepository {
  constructor() {
    super('document-history');
  }
}

module.exports = new DocumentHistoryRepository();
