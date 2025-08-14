const express = require('express');
const RequestController = require('../controllers/requestController');

const router = express.Router();

/**
 * @route   GET /api/requests
 * @desc    Get all public requests (with filtering)
 * @access  Public
 */
router.get('/', RequestController.getAllRequests);

/**
 * @route   GET /api/requests/:id
 * @desc    Get single request details
 * @access  Public
 */
router.get('/:id', RequestController.getRequestById);

/**
 * @route   POST /api/requests
 * @desc    Create new request (Hospital)
 * @access  Public (simplified for POC)
 */
router.post('/', RequestController.createRequest);

/**
 * @route   GET /api/requests/hospital/:hospitalId
 * @desc    Get hospital's own requests
 * @access  Public (simplified for POC)
 */
router.get('/hospital/:hospitalId', RequestController.getHospitalRequests);

module.exports = router;