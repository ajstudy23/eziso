const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepository = require('../../models/UserRepository');
const { getDatabase } = require('../../config/sqlite');
const { ValidationError, UnauthorizedError, ConflictError } = require('../../utils/errors');
const logger = require('../../config/logger');
const { sanitizeString, stripHTML } = require('../../utils/sanitize');
const { resetLoginAttempts } = require('../../middleware/rateLimiter');

const JWT_SECRET = process.env.JWT_SECRET || 'eziso-secret-key-change-in-production';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '24h';

class AuthServiceSqlite {
  get db() {
    return getDatabase();
  }

  /**
   * Register new company and admin user
   */
  async register(registrationData) {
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

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);
      const now = new Date().toISOString();

      // Create company
      const companyResult = this.db.prepare(
        'INSERT INTO companies (company_name, industry, created_at, updated_at) VALUES (?, ?, ?, ?)'
      ).run(companyName, industry, now, now);

      const companyId = companyResult.lastInsertRowid;

      // Create company-info record
      this.db.prepare(
        `INSERT INTO company_info (company_id, company_name, industry, location, employees, year_established,
         products_services, key_customers, facilities_description, certifications, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(companyId, companyName, industry, '', null, null, '', '', '', '', now, now);

      // Create admin user
      const userResult = this.db.prepare(
        `INSERT INTO users (company_id, email, password_hash, first_name, last_name, role, is_active, last_login, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(companyId, email, hashedPassword, firstName, lastName, 'admin', 1, null, now);

      const userId = userResult.lastInsertRowid;

      // Generate JWT
      const user = { id: userId, email, role: 'admin' };
      const token = this.generateToken(user, companyId, companyName);

      logger.info(
        { userId, companyId, email, companyName, industry },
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
      if (user.is_active === 0 || user.is_active === false) {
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
      const company = this.db.prepare('SELECT * FROM companies WHERE id = ?').get(user.company_id);
      const companyName = company?.company_name || '';

      // Update last login time
      const now = new Date().toISOString();
      this.db.prepare('UPDATE users SET last_login = ? WHERE id = ?').run(now, user.id);

      // Reset login attempts on successful login
      resetLoginAttempts(sanitizedEmail);

      // Generate JWT
      const token = this.generateToken(user, user.company_id, companyName);

      logger.info(
        { userId: user.id, email: sanitizedEmail, companyId: user.company_id },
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

module.exports = new AuthServiceSqlite();
