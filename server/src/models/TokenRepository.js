const { QueryCommand } = require('@aws-sdk/lib-dynamodb');
const BaseRepository = require('./BaseRepository');
const { ddbDocClient } = require('../config/dynamodb');
const { DatabaseError } = require('../utils/errors');
const crypto = require('crypto');

/**
 * Token Repository
 * Stores invite and password-reset tokens.
 * Schema: { id, user_id, company_id, type, expires_at, used_at, created_at }
 */
class TokenRepository extends BaseRepository {
  constructor() {
    super('tokens');
  }

  /**
   * Create a new token.
   * @param {string} userId
   * @param {string} companyId
   * @param {'invite'|'password_reset'} type
   * @param {number} expiryHours
   * @returns {string} The token id (UUID)
   */
  async createToken(userId, companyId, type, expiryHours) {
    const id = crypto.randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + expiryHours * 60 * 60 * 1000).toISOString();

    await this.create({
      id,
      company_id: companyId,
      user_id: userId,
      type,
      expires_at: expiresAt,
      used_at: null,
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    });

    return id;
  }

  /**
   * Find token by id.
   */
  async findById(tokenId) {
    return this.getById(tokenId);
  }

  /**
   * Check if a token is valid (exists, not used, not expired).
   * @param {object} token — token record from the DB
   * @returns {boolean}
   */
  isValid(token) {
    if (!token) return false;
    if (token.used_at) return false;
    if (new Date(token.expires_at) < new Date()) return false;
    return true;
  }

  /**
   * Mark a token as used.
   */
  async markUsed(tokenId) {
    return this.update(tokenId, { used_at: new Date().toISOString() });
  }

  /**
   * Find all tokens for a user (useful for invalidating old tokens).
   */
  async findByUserId(userId) {
    try {
      const command = new QueryCommand({
        TableName: this.tableName,
        IndexName: 'UserIndex',
        KeyConditionExpression: 'user_id = :uid',
        ExpressionAttributeValues: { ':uid': userId },
      });
      const response = await ddbDocClient.send(command);
      return response.Items || [];
    } catch (error) {
      this.logger.error({ error, userId }, 'Error finding tokens by user id');
      throw new DatabaseError('Failed to find tokens', error);
    }
  }

  /**
   * Invalidate all existing tokens of a given type for a user
   * (e.g. before issuing a new password reset, cancel the previous one).
   */
  async invalidatePreviousTokens(userId, type) {
    const tokens = await this.findByUserId(userId);
    const active = tokens.filter((t) => t.type === type && !t.used_at);
    await Promise.all(active.map((t) => this.markUsed(t.id)));
  }
}

module.exports = new TokenRepository();
