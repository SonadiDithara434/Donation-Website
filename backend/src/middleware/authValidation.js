const { body } = require('express-validator');

/**
 * Validation middleware for authentication endpoints
 */

// Login validation
const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
];

// Registration validation
const validateRegistration = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  
  body('role')
    .optional()
    .isIn(['donor', 'hospital', 'admin'])
    .withMessage('Role must be one of: donor, hospital, admin'),
  
  body('profile.name')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .trim(),
  
  body('profile.phone')
    .optional()
    .matches(/^(\+94|0)?[1-9]\d{8}$/)
    .withMessage('Please provide a valid Sri Lankan phone number'),
  
  body('profile.address')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Address must be less than 200 characters')
    .trim(),
  
  // Hospital-specific validation
  body('hospitalDetails.hospitalName')
    .if(body('role').equals('hospital'))
    .notEmpty()
    .withMessage('Hospital name is required for hospital registration')
    .isLength({ min: 3, max: 100 })
    .withMessage('Hospital name must be between 3 and 100 characters')
    .trim(),
  
  body('hospitalDetails.licenseNumber')
    .if(body('role').equals('hospital'))
    .notEmpty()
    .withMessage('License number is required for hospital registration')
    .isLength({ min: 5, max: 50 })
    .withMessage('License number must be between 5 and 50 characters')
    .trim(),
  
  body('hospitalDetails.contactPerson')
    .if(body('role').equals('hospital'))
    .notEmpty()
    .withMessage('Contact person is required for hospital registration')
    .isLength({ min: 3, max: 50 })
    .withMessage('Contact person name must be between 3 and 50 characters')
    .trim()
];

// Simplified validation for demo purposes (less strict password requirements)
const validateRegistrationDemo = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  
  body('role')
    .optional()
    .isIn(['donor', 'hospital', 'admin'])
    .withMessage('Role must be one of: donor, hospital, admin'),
  
  body('profile.name')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .trim(),
  
  // Hospital-specific validation
  body('hospitalDetails.hospitalName')
    .if(body('role').equals('hospital'))
    .notEmpty()
    .withMessage('Hospital name is required for hospital registration')
    .trim(),
  
  body('hospitalDetails.licenseNumber')
    .if(body('role').equals('hospital'))
    .notEmpty()
    .withMessage('License number is required for hospital registration')
    .trim(),
  
  body('hospitalDetails.contactPerson')
    .if(body('role').equals('hospital'))
    .notEmpty()
    .withMessage('Contact person is required for hospital registration')
    .trim()
];

module.exports = {
  validateLogin,
  validateRegistration,
  validateRegistrationDemo
};