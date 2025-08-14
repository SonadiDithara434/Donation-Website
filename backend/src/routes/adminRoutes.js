const express = require('express');
const User = require('../models/User');
const Request = require('../models/Request');
const Donation = require('../models/Donation');
const RequestController = require('../controllers/requestController');

const router = express.Router();

/**
 * Admin-related routes for user and platform management
 */

/**
 * @route   GET /api/admin/users
 * @desc    Get all users for admin management
 * @access  Private (Admin only)
 */
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    
    const userStats = {
      total: users.length,
      donors: users.filter(u => u.role === 'donor').length,
      hospitals: users.filter(u => u.role === 'hospital').length,
      admins: users.filter(u => u.role === 'admin').length
    };

    res.json({
      success: true,
      data: {
        users,
        stats: userStats
      },
      message: 'Users retrieved successfully'
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error retrieving users',
        code: 'GET_USERS_ERROR'
      }
    });
  }
});

/**
 * @route   GET /api/admin/hospitals
 * @desc    Get all hospitals for admin management
 * @access  Private (Admin only)
 */
router.get('/hospitals', async (req, res) => {
  try {
    const hospitals = await User.find({ role: 'hospital' }).select('-password').sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: {
        hospitals
      },
      message: 'Hospitals retrieved successfully'
    });

  } catch (error) {
    console.error('Get hospitals error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error retrieving hospitals',
        code: 'GET_HOSPITALS_ERROR'
      }
    });
  }
});

/**
 * @route   PUT /api/admin/hospitals/:hospitalId/approve
 * @desc    Approve or reject hospital registration
 * @access  Private (Admin only)
 */
router.put('/hospitals/:hospitalId/approve', async (req, res) => {
  try {
    const { hospitalId } = req.params;
    const { status, rejectionReason } = req.body; // status: 'approved' or 'rejected'

    const hospital = await User.findById(hospitalId);
    if (!hospital || hospital.role !== 'hospital') {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Hospital not found',
          code: 'HOSPITAL_NOT_FOUND'
        }
      });
    }

    hospital.hospitalDetails.approvalStatus = status;
    if (status === 'rejected' && rejectionReason) {
      hospital.hospitalDetails.rejectionReason = rejectionReason;
    }

    await hospital.save();

    res.json({
      success: true,
      data: {
        hospital: {
          id: hospital._id,
          email: hospital.email,
          profile: hospital.profile,
          hospitalDetails: hospital.hospitalDetails
        }
      },
      message: `Hospital ${status === 'approved' ? 'approved' : 'rejected'} successfully`
    });

  } catch (error) {
    console.error('Hospital approval error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error updating hospital status',
        code: 'HOSPITAL_APPROVAL_ERROR'
      }
    });
  }
});

/**
 * @route   GET /api/admin/requests
 * @desc    Get all donation requests for admin oversight (with approval status)
 * @access  Private (Admin only)
 */
router.get('/requests', RequestController.getAllRequestsAdmin);

/**
 * @route   GET /api/admin/requests/pending
 * @desc    Get all pending donation requests for approval
 * @access  Private (Admin only)
 */
router.get('/requests/pending', RequestController.getPendingRequests);

/**
 * @route   POST /api/admin/requests/:id/approve
 * @desc    Approve a pending donation request
 * @access  Private (Admin only)
 */
router.post('/requests/:id/approve', RequestController.approveRequest);

/**
 * @route   POST /api/admin/requests/:id/reject
 * @desc    Reject a pending donation request
 * @access  Private (Admin only)
 */
router.post('/requests/:id/reject', RequestController.rejectRequest);

/**
 * @route   PUT /api/admin/requests/:requestId/status
 * @desc    Update request status (suspend/reactivate)
 * @access  Private (Admin only)
 */
router.put('/requests/:requestId/status', async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, reason } = req.body; // status: 'active', 'completed', 'suspended'

    const request = await Request.findById(requestId);
    if (!request) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Request not found',
          code: 'REQUEST_NOT_FOUND'
        }
      });
    }

    request.status = status;
    if (status === 'suspended' && reason) {
      request.suspensionReason = reason;
    }

    await request.save();

    res.json({
      success: true,
      data: {
        request
      },
      message: `Request ${status} successfully`
    });

  } catch (error) {
    console.error('Request status update error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error updating request status',
        code: 'REQUEST_STATUS_ERROR'
      }
    });
  }
});

/**
 * @route   DELETE /api/admin/users/:userId
 * @desc    Delete user account (with confirmation)
 * @access  Private (Admin only)
 */
router.delete('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { confirmation } = req.body; // Must send { confirmation: 'DELETE' }

    if (confirmation !== 'DELETE') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Deletion must be confirmed',
          code: 'CONFIRMATION_REQUIRED'
        }
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        }
      });
    }

    // Don't allow deleting admin users
    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Cannot delete admin users',
          code: 'ADMIN_DELETE_FORBIDDEN'
        }
      });
    }

    await User.findByIdAndDelete(userId);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('User deletion error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error deleting user',
        code: 'USER_DELETE_ERROR'
      }
    });
  }
});

/**
 * @route   GET /api/admin/analytics
 * @desc    Get detailed platform analytics
 * @access  Private (Admin only)
 */
router.get('/analytics', async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    
    let dateFilter = {};
    const now = new Date();
    
    switch (timeframe) {
      case '7d':
        dateFilter = { createdAt: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
        break;
      case '30d':
        dateFilter = { createdAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };
        break;
      case '90d':
        dateFilter = { createdAt: { $gte: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) } };
        break;
      default:
        dateFilter = {};
    }

    // Get growth metrics
    const newUsers = await User.countDocuments(dateFilter);
    const newDonations = await Donation.countDocuments(dateFilter);
    const newRequests = await Request.countDocuments(dateFilter);
    
    // Get top donors
    const topDonors = await Donation.aggregate([
      { $group: { _id: '$donorId', totalAmount: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { totalAmount: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'donor' } },
      { $unwind: '$donor' },
      { $project: { donorName: '$donor.profile.name', totalAmount: 1, count: 1 } }
    ]);

    // Get donation trends by month
    const donationTrends = await Donation.aggregate([
      { $group: { 
          _id: { 
            year: { $year: '$createdAt' }, 
            month: { $month: '$createdAt' } 
          }, 
          totalAmount: { $sum: '$amount' }, 
          count: { $sum: 1 } 
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]);

    res.json({
      success: true,
      data: {
        growth: {
          newUsers,
          newDonations,
          newRequests,
          timeframe
        },
        topDonors,
        donationTrends
      },
      message: 'Analytics retrieved successfully'
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error retrieving analytics',
        code: 'GET_ANALYTICS_ERROR'
      }
    });
  }
});

module.exports = router;