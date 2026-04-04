const BaseRepository = require('./BaseRepository');

class StaffRepository extends BaseRepository {
  constructor() {
    super('staff-register');
  }
}

module.exports = new StaffRepository();
