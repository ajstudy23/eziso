const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepository = require('../../models/UserRepository');
const companyRepository = require('../../models/CompanyInfoRepository');
const { GetCommand, PutCommand } = require('@aws-sdk/lib-dynamodb');
const { ddbDocClient, getTableName } = require('../../config/dynamodb');
const { ValidationError, UnauthorizedError, ConflictError } = require('../../utils/errors');
const logger = require('../../config/logger');
const crypto = require('crypto');
const { sanitizeString, stripHTML } = require('../../utils/sanitize');
const { resetLoginAttempts } = require('../../middleware/rateLimiter');

const JWT_SECRET = process.env.JWT_SECRET || 'eziso-secret-key-change-in-production';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '24h';

class AuthService {
  /**
   * Register new company and admin user
   */
  async register(registrationData) {
    // Sanitize all input data
    const companyName = stripHTML(registrationData.companyName?.trim() || '');
    const industry = stripHTML(registrationData.industry?.trim() || '');
    const firstName = stripHTML(registrationData.firstName?.trim() || '');
    const lastName = stripHTML(registrationData.lastName?.trim() || '');
    const email = registrationData.email?.toLowerCase().trim() || '';
    const password = registrationData.password || '';

    try {
      // Check if user already exists
      const existingUser = await userRepository.findByEmail(email);
      if (existingUser) {
        logger.warn({ email }, 'Attempted registration with existing email');
        throw new ConflictError('Email already registered');
      }

      // Hash password with salt rounds 12 for extra security
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create company
      const companyId = crypto.randomUUID();
      const now = new Date().toISOString();

      const company = {
        id: companyId,
        name: companyName,
        industry,
        created_at: now,
        updated_at: now,
      };

      await ddbDocClient.send(
        new PutCommand({
          TableName: getTableName('companies'),
          Item: company,
        })
      );

      // Create company-info record for Section 1 with initial data from registration
      const companyInfo = {
        company_id: companyId,
        companyName,
        industry,
        location: '',
        employees: null,
        yearEstablished: null,
        productsServices: '',
        keyCustomers: '',
        facilitiesDescription: '',
        certifications: '',
        created_at: now,
        updated_at: now,
      };

      await ddbDocClient.send(
        new PutCommand({
          TableName: getTableName('company-info'),
          Item: companyInfo,
        })
      );

      // Create admin user
      const userId = crypto.randomUUID();
      const user = {
        id: userId,
        company_id: companyId,
        email,
        password_hash: hashedPassword,
        first_name: firstName,
        last_name: lastName,
        role: 'admin',
        is_active: true,
        email_verified: false,
        failed_login_attempts: 0,
        created_at: now,
        updated_at: now,
        last_login: null,
      };

      await ddbDocClient.send(
        new PutCommand({
          TableName: getTableName('users'),
          Item: user,
        })
      );

      // Generate JWT
      const token = this.generateToken(user, companyId, companyName);

      logger.info(
        {
          userId,
          companyId,
          email,
          companyName,
          industry,
          ip: registrationData.ip || 'unknown',
        },
        'User and company registered successfully with initial company-info'
      );

      return {
        token,
        user: {
          id: userId,
          email,
          firstName,
          lastName,
          role: 'admin',
          companyId,
          companyName,
          emailVerified: false,
        },
      };
    } catch (error) {
      logger.error({ error: error.message, email }, 'Registration failed');
      throw error;
    }
  }

  /**
   * Login user
   */
  async login(email, password) {
    const sanitizedEmail = email?.toLowerCase().trim() || '';

    try {
      // Find user
      const user = await userRepository.findByEmail(sanitizedEmail);

      if (!user) {
        logger.warn({ email: sanitizedEmail }, 'Login attempt with non-existent email');
        throw new UnauthorizedError('Invalid credentials');
      }

      // Check if account is active
      if (user.is_active === false) {
        logger.warn({ userId: user.id, email: sanitizedEmail }, 'Login attempt on inactive account');
        throw new UnauthorizedError('Account is inactive. Please contact support');
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);

      if (!isPasswordValid) {
        logger.warn({ userId: user.id, email: sanitizedEmail }, 'Failed login attempt - invalid password');
        throw new UnauthorizedError('Invalid credentials');
      }

      // Get company name
      const company = await ddbDocClient.send(
        new GetCommand({
          TableName: getTableName('companies'),
          Key: { id: user.company_id },
        })
      );

      const companyName = company.Item?.name || '';

      // Update last login time
      const now = new Date().toISOString();
      await ddbDocClient.send(
        new PutCommand({
          TableName: getTableName('users'),
          Item: {
            ...user,
            last_login: now,
            failed_login_attempts: 0,
            updated_at: now,
          },
        })
      );

      // Reset login attempts on successful login
      resetLoginAttempts(sanitizedEmail);

      // Generate JWT
      const token = this.generateToken(user, user.company_id, companyName);

      logger.info(
        {
          userId: user.id,
          email: sanitizedEmail,
          companyId: user.company_id,
        },
        'User logged in successfully'
      );

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          role: user.role,
          companyId: user.company_id,
          companyName,
          emailVerified: user.email_verified || false,
        },
      };
    } catch (error) {
      logger.error({ error: error.message, email: sanitizedEmail }, 'Login failed');
      throw error;
    }
  }

  /**
   * Generate JWT token
   */
  generateToken(user, companyId, companyName) {
    return jwt.sign(
      {
        userId: user.id,
        email: user.email,
        companyId,
        companyName,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );
  }
}

module.exports = new AuthService();
