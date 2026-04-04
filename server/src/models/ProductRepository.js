const BaseRepository = require('./BaseRepository');

class ProductRepository extends BaseRepository {
  constructor() {
    super('products');
  }
}

module.exports = new ProductRepository();
