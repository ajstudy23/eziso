const BaseRepository = require('./BaseRepository');

class SupplierRepository extends BaseRepository {
  constructor() {
    super('suppliers');
  }
}

module.exports = new SupplierRepository();
