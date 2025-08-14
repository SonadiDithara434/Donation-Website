const User = require('../models/User');
const { validationResult } = require('express-validator');

/**
 * Auth Controller with Password-based Authentication
 */
class AuthController {
  /**
   * Login user with email and password
   * POST /api/auth/login
   */
  static async login(req, res) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid input data',
            code: 'VALIDATION_ERROR',
            details: errors.array()
          }
        });
      }

      const { email, password } = req.body;

      // Find user by email
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({
          success: false,
          error: {
            message: 'Invalid email or password',
            code: 'INVALID_CREDENTIALS'
          }
        });
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          error: {
            message: 'Invalid email or password',
            code: 'INVALID_CREDENTIALS'
          }
        });
      }

      // Return user data (exclude password)
      res.json({
        success: true,
        data: {
          user: {
            id: user._id,
            email: user.email,
            role: user.role,
            profile: user.profile,
            hospitalDetails: user.hospitalDetails,
            isApprovedHospital: user.isApprovedHospital
          }
        },
        message: 'Login successful'
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Server error during login',
          code: 'LOGIN_ERROR'
        }
      });
    }
  }

  /**
   * Register new user with password
   * POST /api/auth/register
   */
  static async register(req, res) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid input data',
            code: 'VALIDATION_ERROR',
            details: errors.array()
          }
        });
      }

      const { email, password, role = 'donor', profile, hospitalDetails } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: {
            message: 'User with this email already exists',
            code: 'USER_EXISTS'
          }
        });
      }

      // Create user data
      const userData = {
        email,
        password, // Will be hashed by the pre-save middleware
        role,
        profile: {
          name: profile?.name || email.split('@')[0],
          phone: profile?.phone || '',
          address: profile?.address || ''
        }
      };

      // Add hospital details if hospital role
      if (role === 'hospital' && hospitalDetails) {
        userData.hospitalDetails = {
          hospitalName: hospitalDetails.hospitalName,
          licenseNumber: hospitalDetails.licenseNumber,
          contactPerson: hospitalDetails.contactPerson,
          approvalStatus: 'approved' // Auto-approve for POC
        };
      }

      // Create new user
      const user = new User(userData);
      await user.save();

      res.status(201).json({
        success: true,
        data: {
          user: {
            id: user._id,
            email: user.email,
            role: user.role,
            profile: user.profile,
            hospitalDetails: user.hospitalDetails,
            isApprovedHospital: user.isApprovedHospital
          }
        },
        message: 'Registration successful'
      });

    } catch (error) {
      console.error('Registration error:', error);
      
      // Handle duplicate email error from MongoDB
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          error: {
            message: 'User with this email already exists',
            code: 'USER_EXISTS'
          }
        });
      }

      res.status(500).json({
        success: false,
        error: {
          message: 'Server error during registration',
          code: 'REGISTRATION_ERROR'
        }
      });
    }
  }

  /**
   * Quick login for demo purposes (REMOVE IN PRODUCTION)
   * This creates default users with known passwords for testing
   */
  static async createDemoUsers(req, res) {
    try {
      const demoUsers = [
        {
          email: 'john.doe@example.com',
          password: 'password123',
          role: 'donor',
          profile: { name: 'John Doe', phone: '+94 77 123 4567', address: 'Colombo, Sri Lanka' }
        },
        {
          email: 'admin@galle.hospital.lk',
          password: 'hospital123',
          role: 'hospital',
          profile: { name: 'Dr. Nimal Perera', phone: '+94 91 234 5678', address: 'Galle, Sri Lanka' },
          hospitalDetails: {
            hospitalName: 'Galle District General Hospital',
            licenseNumber: 'LIC-2024-GDGH-001',
            contactPerson: 'Dr. Nimal Perera',
            approvalStatus: 'approved'
          }
        },
        {
          email: 'admin@healthcare.lk',
          password: 'admin123',
          role: 'admin',
          profile: { name: 'System Administrator', phone: '+94 11 234 5678', address: 'Colombo, Sri Lanka' }
        }
      ];

      const createdUsers = [];
      
      for (const userData of demoUsers) {
        const existingUser = await User.findOne({ email: userData.email });
        if (!existingUser) {
          const user = new User(userData);
          await user.save();
          createdUsers.push({ email: user.email, role: user.role });
        }
      }

      res.json({
        success: true,
        data: {
          message: 'Demo users created',
          users: createdUsers.length > 0 ? createdUsers : 'All demo users already exist'
        }
      });

    } catch (error) {
      console.error('Demo users creation error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error creating demo users',
          code: 'DEMO_USERS_ERROR'
        }
      });
    }
  }
}

module.exports = AuthController;