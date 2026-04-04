const BaseRepository = require('./BaseRepository');

class NotificationRepository extends BaseRepository {
  constructor() {
    super('notifications');
  }
}

module.exports = new NotificationRepository();
