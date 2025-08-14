const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authentication middleware - verifies JWT token and adds user to request
 */
const auth = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Access denied. No valid token provided.',
          code: 'NO_TOKEN'
        }
      });
    }

    // Extract token from "Bearer TOKEN"
    const token = authHeader.substring(7);

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from database (excluding password)
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        return res.status(401).json({
          success: false,
          error: {
            message: 'Token is valid but user no longer exists.',
            code: 'USER_NOT_FOUND'
          }
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          error: {
            message: 'User account has been deactivated.',
            code: 'ACCOUNT_DEACTIVATED'
          }
        });
      }

      // Add user to request object
      req.user = user;
      next();
      
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          error: {
            message: 'Token has expired. Please log in again.',
            code: 'TOKEN_EXPIRED'
          }
        });
      }
      
      if (jwtError.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          error: {
            message: 'Invalid token.',
            code: 'INVALID_TOKEN'
          }
        });
      }
      
      throw jwtError; // Re-throw other JWT errors
    }
    
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      error: {
        message: 'Server error during authentication.',
        code: 'AUTH_SERVER_ERROR'
      }
    });
  }
};

/**
 * Role-based authorization middleware
 * @param {string[]} roles - Array of allowed roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required.',
          code: 'NOT_AUTHENTICATED'
        }
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          message: `Access denied. Required role: ${roles.join(' or ')}. Your role: ${req.user.role}`,
          code: 'INSUFFICIENT_PERMISSIONS'
        }
      });
    }

    next();
  };
};

/**
 * Hospital approval check middleware - for approved hospitals only
 */
const requireApprovedHospital = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        message: 'Authentication required.',
        code: 'NOT_AUTHENTICATED'
      }
    });
  }

  if (req.user.role !== 'hospital') {
    return res.status(403).json({
      success: false,
      error: {
        message: 'Access denied. Hospital role required.',
        code: 'HOSPITAL_ROLE_REQUIRED'
      }
    });
  }

  if (!req.user.isApprovedHospital) {
    return res.status(403).json({
      success: false,
      error: {
        message: 'Hospital approval required. Please wait for admin approval.',
        code: 'HOSPITAL_NOT_APPROVED'
      }
    });
  }

  next();
};

/**
 * Optional authentication - adds user to request if token is provided and valid
 * Does not require authentication (unlike auth middleware)
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    // If no auth header, continue without user
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7);
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (user && user.isActive) {
        req.user = user;
      }
    } catch (jwtError) {
      // Ignore JWT errors for optional auth - just continue without user
      console.log('Optional auth failed (continuing):', jwtError.message);
    }
    
    next();
    
  } catch (error) {
    console.error('Optional auth middleware error:', error);
    // Continue without user for optional auth
    next();
  }
};

module.exports = {
  auth,
  authorize,
  requireApprovedHospital,
  optionalAuth
};