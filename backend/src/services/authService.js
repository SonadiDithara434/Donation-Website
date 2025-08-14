const jwt = require('jsonwebtoken');

/**
 * JWT Token Service
 */
class TokenService {
  /**
   * Generate JWT token for user
   * @param {Object} user - User object from database
   * @returns {string} JWT token
   */
  static generateToken(user) {
    const payload = {
      userId: user._id,
      email: user.email,
      role: user.role
    };

    return jwt.sign(
      payload,
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRE || '7d',
        issuer: 'healthcare-donation-platform',
        subject: user._id.toString(),
        audience: 'healthcare-donation-users'
      }
    );
  }

  /**
   * Verify JWT token
   * @param {string} token - JWT token to verify
   * @returns {Object} Decoded token payload
   */
  static verifyToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'healthcare-donation-platform',
      audience: 'healthcare-donation-users'
    });
  }

  /**
   * Generate refresh token (for future implementation)
   * @param {Object} user - User object
   * @returns {string} Refresh token
   */
  static generateRefreshToken(user) {
    return jwt.sign(
      { userId: user._id, type: 'refresh' },
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
      {
        expiresIn: '30d',
        issuer: 'healthcare-donation-platform',
        subject: user._id.toString(),
        audience: 'healthcare-donation-refresh'
      }
    );
  }

  /**
   * Create authentication response with token
   * @param {Object} user - User object from database
   * @returns {Object} Authentication response
   */
  static createAuthResponse(user) {
    const token = this.generateToken(user);
    const userProfile = user.getDashboardProfile();

    return {
      success: true,
      data: {
        token,
        user: userProfile,
        tokenType: 'Bearer',
        expiresIn: process.env.JWT_EXPIRE || '7d'
      },
      message: 'Authentication successful'
    };
  }
}

module.exports = TokenService;