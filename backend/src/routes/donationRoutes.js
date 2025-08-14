const express = require('express');
const DonationController = require('../controllers/donationController');

const router = express.Router();

/**
 * @route   POST /api/donations
 * @desc    Create new donation
 * @access  Public (simplified for POC)
 */
router.post('/', DonationController.createDonation);

/**
 * @route   GET /api/donations/donor/:donorId
 * @desc    Get donor's donations
 * @access  Public (simplified for POC)
 */
router.get('/donor/:donorId', DonationController.getDonorDonations);

/**
 * @route   GET /api/donations/hospital/:hospitalId
 * @desc    Get hospital's received donations
 * @access  Public (simplified for POC)
 */
router.get('/hospital/:hospitalId', DonationController.getHospitalDonations);

/**
 * @route   GET /api/donations/request/:requestId
 * @desc    Get donations for a specific request
 * @access  Public
 */
router.get('/request/:requestId', DonationController.getRequestDonations);

module.exports = router;