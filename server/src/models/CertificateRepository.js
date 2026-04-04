const BaseRepository = require('./BaseRepository');

class CertificateRepository extends BaseRepository {
  constructor() {
    super('certificates');
  }
}

module.exports = new CertificateRepository();
