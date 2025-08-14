const express = require('express');
const AuthController = require('../controllers/authController');
const { validateLogin, validateRegistrationDemo } = require('../middleware/authValidation');

const router = express.Router();

/**
 * @route   POST /api/auth/login
 * @desc    Login user with email and password
 * @access  Public
 */
router.post('/login', validateLogin, AuthController.login);

/**
 * @route   POST /api/auth/register
 * @desc    Register new user with password
 * @access  Public
 */
router.post('/register', validateRegistrationDemo, AuthController.register);

/**
 * @route   POST /api/auth/create-demo-users
 * @desc    Create demo users for testing (REMOVE IN PRODUCTION)
 * @access  Public
 */
router.post('/create-demo-users', AuthController.createDemoUsers);

module.exports = router;