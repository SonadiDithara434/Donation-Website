const Donation = require('../models/Donation');
const Request = require('../models/Request');
const User = require('../models/User');

/**
 * Donation Controller
 */
class DonationController {
  /**
   * Create new donation
   * POST /api/donations
   */
  static async createDonation(req, res) {
    try {
      const {
        donorId,
        requestId,
        amount,
        message = '',
        paymentMethod = 'online'
      } = req.body;

      // Validate request exists and is active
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

      if (request.status !== 'active') {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Request is not active',
            code: 'REQUEST_NOT_ACTIVE'
          }
        });
      }

      // Validate donor exists
      const donor = await User.findById(donorId);
      if (!donor || donor.role !== 'donor') {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid donor ID',
            code: 'INVALID_DONOR'
          }
        });
      }

      // Generate transaction ID (simplified for POC)
      const transactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`;

      // Create donation
      const donation = new Donation({
        donorId,
        requestId,
        hospitalId: request.hospitalId,
        amount,
        message,
        paymentDetails: {
          method: paymentMethod,
          transactionId
        }
      });

      await donation.save();
      // Update request with new donation amount
      request.currentAmount += amount;
      request.donorsCount += 1;
      
      // Check if request is now completed
      if (request.currentAmount >= request.targetAmount) {
        request.status = 'completed';
      }
      
      await request.save();

      // Populate donation details
      await donation.populate([
        { path: 'donorId', select: 'profile' },
        { path: 'requestId', select: 'title targetAmount currentAmount' },
        { path: 'hospitalId', select: 'profile hospitalDetails' }
      ]);

      res.status(201).json({
        success: true,
        data: { donation },
        message: 'Donation created successfully'
      });

    } catch (error) {
      console.error('Create donation error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error creating donation',
          code: 'CREATE_DONATION_ERROR'
        }
      });
    }
  }

  /**
   * Get donor's donations
   * GET /api/donations/donor/:donorId
   */
  static async getDonorDonations(req, res) {
    try {
      const { donorId } = req.params;

      const donations = await Donation.find({ donorId })
        .populate('requestId', 'title category hospitalId')
        .populate('hospitalId', 'profile hospitalDetails')
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        data: { donations },
        message: 'Donor donations retrieved successfully'
      });

    } catch (error) {
      console.error('Get donor donations error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error retrieving donor donations',
          code: 'GET_DONOR_DONATIONS_ERROR'
        }
      });
    }
  }
  /**
   * Get hospital's received donations
   * GET /api/donations/hospital/:hospitalId
   */
  static async getHospitalDonations(req, res) {
    try {
      const { hospitalId } = req.params;

      const donations = await Donation.find({ hospitalId })
        .populate('donorId', 'profile')
        .populate('requestId', 'title category')
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        data: { donations },
        message: 'Hospital donations retrieved successfully'
      });

    } catch (error) {
      console.error('Get hospital donations error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error retrieving hospital donations',
          code: 'GET_HOSPITAL_DONATIONS_ERROR'
        }
      });
    }
  }

  /**
   * Get donations for a specific request
   * GET /api/donations/request/:requestId
   */
  static async getRequestDonations(req, res) {
    try {
      const { requestId } = req.params;

      const donations = await Donation.find({ requestId })
        .populate('donorId', 'profile')
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        data: { donations },
        message: 'Request donations retrieved successfully'
      });

    } catch (error) {
      console.error('Get request donations error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error retrieving request donations',
          code: 'GET_REQUEST_DONATIONS_ERROR'
        }
      });
    }
  }
}

module.exports = DonationController;