const { QueryCommand } = require('@aws-sdk/lib-dynamodb');
const BaseRepository = require('./BaseRepository');
const { ddbDocClient } = require('../config/dynamodb');
const { DatabaseError } = require('../utils/errors');

/**
 * User Repository
 * Handles user data with email lookup
 */
class UserRepository extends BaseRepository {
  constructor() {
    super('users');
  }

  /**
   * Find user by email using EmailIndex GSI
   */
  async findByEmail(email) {
    try {
      const command = new QueryCommand({
        TableName: this.tableName,
        IndexName: 'EmailIndex',
        KeyConditionExpression: 'email = :email',
        ExpressionAttributeValues: {
          ':email': email,
        },
        Limit: 1,
      });

      const response = await ddbDocClient.send(command);
      return response.Items && response.Items.length > 0 ? response.Items[0] : null;
    } catch (error) {
      this.logger.error({ error, email }, 'Error finding user by email');
      throw new DatabaseError('Failed to find user', error);
    }
  }

  /**
   * Get all users for a company
   */
  async findByCompanyId(companyId, options = {}) {
    return this.queryByCompanyId(companyId, options);
  }

  /**
   * Create user with hashed password
   */
  async createUser(userData) {
    return this.create(userData);
  }

  /**
   * Update user
   */
  async updateUser(userId, updates) {
    return this.update(userId, updates);
  }

  /**
   * Delete user
   */
  async deleteUser(userId) {
    return this.delete(userId);
  }
}

module.exports = new UserRepository();
