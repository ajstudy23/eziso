const BaseRepository = require('./BaseRepository');

class WorkflowStepRepository extends BaseRepository {
  constructor() {
    super('workflow-steps');
  }
}

module.exports = new WorkflowStepRepository();
