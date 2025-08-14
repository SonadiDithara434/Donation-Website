const User = require('../models/User');
const Request = require('../models/Request');
const Donation = require('../models/Donation');

/**
 * Dashboard Controller - Statistics and analytics
 */
class DashboardController {
  /**
   * Get donor dashboard stats
   * GET /api/dashboard/donor/:donorId
   */
  static async getDonorStats(req, res) {
    try {
      const { donorId } = req.params;

      // Get all donor donations
      const donations = await Donation.find({ donorId });
      
      // Calculate stats
      const stats = {
        totalDonations: donations.length,
        totalAmount: donations.reduce((sum, donation) => sum + donation.amount, 0),
        activeRequests: 0, // Will calculate below
        completedRequests: 0 // Will calculate below
      };

      // Get unique request IDs from donations
      const requestIds = [...new Set(donations.map(d => d.requestId.toString()))];
      
      if (requestIds.length > 0) {
        const requests = await Request.find({ _id: { $in: requestIds } });
        stats.activeRequests = requests.filter(r => r.status === 'active').length;
        stats.completedRequests = requests.filter(r => r.status === 'completed').length;
      }

      // Get recent donations with populated data
      const recentDonations = await Donation.find({ donorId })
        .populate('requestId', 'title category')
        .populate('hospitalId', 'profile hospitalDetails')
        .sort({ createdAt: -1 })
        .limit(5);

      res.json({
        success: true,
        data: {
          stats,
          recentDonations
        },
        message: 'Donor stats retrieved successfully'
      });

    } catch (error) {
      console.error('Get donor stats error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error retrieving donor stats',
          code: 'GET_DONOR_STATS_ERROR'
        }
      });
    }
  }
  /**
   * Get hospital dashboard stats
   * GET /api/dashboard/hospital/:hospitalId
   */
  static async getHospitalStats(req, res) {
    try {
      const { hospitalId } = req.params;

      // Get all hospital requests
      const requests = await Request.find({ hospitalId });
      
      // Get all donations to this hospital
      const donations = await Donation.find({ hospitalId });

      // Calculate stats
      const stats = {
        totalRequests: requests.length,
        activeRequests: requests.filter(r => r.status === 'active').length,
        completedRequests: requests.filter(r => r.status === 'completed').length,
        totalReceived: donations.reduce((sum, donation) => sum + donation.amount, 0)
      };

      // Get active requests with progress data
      const activeRequests = requests
        .filter(r => r.status === 'active')
        .map(request => {
          const requestDonations = donations.filter(d => d.requestId.toString() === request._id.toString());
          return {
            ...request.toObject(),
            donorsCount: requestDonations.length,
            currentAmount: requestDonations.reduce((sum, donation) => sum + donation.amount, 0)
          };
        });

      res.json({
        success: true,
        data: {
          stats,
          activeRequests
        },
        message: 'Hospital stats retrieved successfully'
      });

    } catch (error) {
      console.error('Get hospital stats error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error retrieving hospital stats',
          code: 'GET_HOSPITAL_STATS_ERROR'
        }
      });
    }
  }

  /**
   * Get platform-wide statistics (Admin/Public)
   * GET /api/dashboard/platform
   */  static async getPlatformStats(req, res) {
    try {
      // Get platform-wide statistics
      const totalHospitals = await User.countDocuments({ role: 'hospital' });
      const totalDonors = await User.countDocuments({ role: 'donor' });
      const totalRequests = await Request.countDocuments();
      const activeRequests = await Request.countDocuments({ status: 'active' });
      const completedRequests = await Request.countDocuments({ status: 'completed' });
      
      // Get total donations amount
      const donations = await Donation.find();
      const totalDonationsAmount = donations.reduce((sum, donation) => sum + donation.amount, 0);
      const totalDonationsCount = donations.length;

      // Get recent activity
      const recentDonations = await Donation.find()
        .populate('donorId', 'profile')
        .populate('requestId', 'title')
        .populate('hospitalId', 'profile hospitalDetails')
        .sort({ createdAt: -1 })
        .limit(10);

      const recentRequests = await Request.find()
        .populate('hospitalId', 'profile hospitalDetails')
        .sort({ createdAt: -1 })
        .limit(10);

      res.json({
        success: true,
        data: {
          stats: {
            totalHospitals,
            totalDonors,
            totalRequests,
            activeRequests,
            completedRequests,
            totalDonationsAmount,
            totalDonationsCount
          },
          recentActivity: {
            recentDonations,
            recentRequests
          }
        },
        message: 'Platform stats retrieved successfully'
      });

    } catch (error) {
      console.error('Get platform stats error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error retrieving platform stats',
          code: 'GET_PLATFORM_STATS_ERROR'
        }
      });
    }
  }
}

module.exports = DashboardController;