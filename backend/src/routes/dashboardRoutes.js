const express = require('express');
const DashboardController = require('../controllers/dashboardController');

const router = express.Router();

/**
 * @route   GET /api/dashboard/donor/:donorId
 * @desc    Get donor dashboard stats
 * @access  Public (simplified for POC)
 */
router.get('/donor/:donorId', DashboardController.getDonorStats);

/**
 * @route   GET /api/dashboard/hospital/:hospitalId
 * @desc    Get hospital dashboard stats
 * @access  Public (simplified for POC)
 */
router.get('/hospital/:hospitalId', DashboardController.getHospitalStats);

/**
 * @route   GET /api/dashboard/platform
 * @desc    Get platform-wide statistics
 * @access  Public
 */
router.get('/platform', DashboardController.getPlatformStats);

module.exports = router;