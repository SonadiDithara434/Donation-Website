const Request = require('../models/Request');
const User = require('../models/User');
const Donation = require('../models/Donation');

/**
 * Request Controller
 */
class RequestController {
  /**
   * Get all public requests (with filtering)
   * GET /api/requests
   */
  static async getAllRequests(req, res) {
    try {
      const {
        category,
        urgency,
        status = 'active',
        page = 1,
        limit = 10,
        search
      } = req.query;

      // Build query - only show approved requests to non-admin users
      const query = { status, approvalStatus: 'approved' };
      
      if (category && category !== 'all') {
        query.category = category;
      }
      
      if (urgency && urgency !== 'all') {
        query.urgency = urgency;
      }
      
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      // Execute query with pagination
      const skip = (page - 1) * limit;
      const requests = await Request.find(query)
        .populate('hospitalId', 'profile hospitalDetails')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Request.countDocuments(query);

      res.json({
        success: true,
        data: {
          requests,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        },
        message: 'Requests retrieved successfully'
      });

    } catch (error) {
      console.error('Get requests error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error retrieving requests',
          code: 'GET_REQUESTS_ERROR'
        }
      });
    }
  }
  /**
   * Get single request details
   * GET /api/requests/:id
   */
  static async getRequestById(req, res) {
    try {
      const { id } = req.params;

      const request = await Request.findById(id)
        .populate('hospitalId', 'profile hospitalDetails');

      if (!request) {
        return res.status(404).json({
          success: false,
          error: {
            message: 'Request not found',
            code: 'REQUEST_NOT_FOUND'
          }
        });
      }

      // Get recent donations for this request
      const donations = await Donation.find({ requestId: id })
        .populate('donorId', 'profile')
        .sort({ createdAt: -1 })
        .limit(10);

      res.json({
        success: true,
        data: {
          request,
          recentDonations: donations
        },
        message: 'Request retrieved successfully'
      });

    } catch (error) {
      console.error('Get request error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error retrieving request',
          code: 'GET_REQUEST_ERROR'
        }
      });
    }
  }

  /**
   * Create new request (Hospital only)
   * POST /api/requests
   */  static async createRequest(req, res) {
    try {
      const {
        title,
        description,
        category,
        urgency = 'medium',
        targetAmount,
        images = []
      } = req.body;

      const { hospitalId } = req.body; // For POC, pass hospitalId in request body

      // Validate hospital exists
      const hospital = await User.findById(hospitalId);
      if (!hospital || hospital.role !== 'hospital') {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid hospital ID',
            code: 'INVALID_HOSPITAL'
          }
        });
      }

      // Create new request
      const request = new Request({
        hospitalId,
        title,
        description,
        category,
        urgency,
        targetAmount,
        images
      });

      await request.save();

      // Populate hospital details
      await request.populate('hospitalId', 'profile hospitalDetails');

      res.status(201).json({
        success: true,
        data: { request },
        message: 'Request created successfully'
      });

    } catch (error) {
      console.error('Create request error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error creating request',
          code: 'CREATE_REQUEST_ERROR'
        }
      });
    }
  }
  /**
   * Get hospital's own requests
   * GET /api/requests/hospital/:hospitalId
   */
  static async getHospitalRequests(req, res) {
    try {
      const { hospitalId } = req.params;

      const requests = await Request.find({ hospitalId })
        .populate('hospitalId', 'profile hospitalDetails')
        .sort({ createdAt: -1 });

      // Get donation counts for each request
      const requestsWithStats = await Promise.all(
        requests.map(async (request) => {
          const donations = await Donation.find({ requestId: request._id });
          return {
            ...request.toObject(),
            donationsCount: donations.length,
            totalDonated: donations.reduce((sum, donation) => sum + donation.amount, 0)
          };
        })
      );

      res.json({
        success: true,
        data: { requests: requestsWithStats },
        message: 'Hospital requests retrieved successfully'
      });

    } catch (error) {
      console.error('Get hospital requests error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error retrieving hospital requests',
          code: 'GET_HOSPITAL_REQUESTS_ERROR'
        }
      });
    }
  }

  /**
   * Get all pending requests (Admin only)
   * GET /api/admin/requests/pending
   */
  static async getPendingRequests(req, res) {
    try {
      const requests = await Request.find({ approvalStatus: 'pending' })
        .populate('hospitalId', 'profile hospitalDetails')
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        data: { requests },
        message: 'Pending requests retrieved successfully'
      });

    } catch (error) {
      console.error('Get pending requests error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error retrieving pending requests',
          code: 'GET_PENDING_REQUESTS_ERROR'
        }
      });
    }
  }

  /**
   * Approve a request (Admin only)
   * POST /api/admin/requests/:id/approve
   */
  static async approveRequest(req, res) {
    try {
      const { id } = req.params;
      const { adminId } = req.body; // In a real app, this would come from auth middleware

      const request = await Request.findById(id);
      if (!request) {
        return res.status(404).json({
          success: false,
          error: {
            message: 'Request not found',
            code: 'REQUEST_NOT_FOUND'
          }
        });
      }

      if (request.approvalStatus !== 'pending') {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Request is not pending approval',
            code: 'REQUEST_NOT_PENDING'
          }
        });
      }

      // Update request with approval
      request.approvalStatus = 'approved';
      request.approvedBy = adminId;
      request.approvedAt = new Date();
      await request.save();

      await request.populate('hospitalId', 'profile hospitalDetails');

      res.json({
        success: true,
        data: { request },
        message: 'Request approved successfully'
      });

    } catch (error) {
      console.error('Approve request error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error approving request',
          code: 'APPROVE_REQUEST_ERROR'
        }
      });
    }
  }

  /**
   * Reject a request (Admin only)
   * POST /api/admin/requests/:id/reject
   */
  static async rejectRequest(req, res) {
    try {
      const { id } = req.params;
      const { adminId, reason } = req.body; // In a real app, adminId would come from auth middleware

      const request = await Request.findById(id);
      if (!request) {
        return res.status(404).json({
          success: false,
          error: {
            message: 'Request not found',
            code: 'REQUEST_NOT_FOUND'
          }
        });
      }

      if (request.approvalStatus !== 'pending') {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Request is not pending approval',
            code: 'REQUEST_NOT_PENDING'
          }
        });
      }

      // Update request with rejection
      request.approvalStatus = 'rejected';
      request.rejectedAt = new Date();
      if (reason) {
        request.rejectionReason = reason;
      }
      await request.save();

      await request.populate('hospitalId', 'profile hospitalDetails');

      res.json({
        success: true,
        data: { request },
        message: 'Request rejected successfully'
      });

    } catch (error) {
      console.error('Reject request error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error rejecting request',
          code: 'REJECT_REQUEST_ERROR'
        }
      });
    }
  }

  /**
   * Get all requests with any status (Admin only)
   * GET /api/admin/requests
   */
  static async getAllRequestsAdmin(req, res) {
    try {
      const {
        approvalStatus,
        category,
        urgency,
        status,
        page = 1,
        limit = 10,
        search
      } = req.query;

      // Build query - admin can see all requests regardless of approval status
      const query = {};
      
      if (approvalStatus && approvalStatus !== 'all') {
        query.approvalStatus = approvalStatus;
      }
      
      if (status && status !== 'all') {
        query.status = status;
      }
      
      if (category && category !== 'all') {
        query.category = category;
      }
      
      if (urgency && urgency !== 'all') {
        query.urgency = urgency;
      }
      
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      // Execute query with pagination
      const skip = (page - 1) * limit;
      const requests = await Request.find(query)
        .populate('hospitalId', 'profile hospitalDetails')
        .populate('approvedBy', 'profile')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Request.countDocuments(query);

      // Get counts by approval status
      const statusCounts = await Request.aggregate([
        {
          $group: {
            _id: '$approvalStatus',
            count: { $sum: 1 }
          }
        }
      ]);

      const counts = statusCounts.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {});

      res.json({
        success: true,
        data: {
          requests,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          },
          statusCounts: counts
        },
        message: 'All requests retrieved successfully'
      });

    } catch (error) {
      console.error('Get all requests admin error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Error retrieving requests',
          code: 'GET_ALL_REQUESTS_ADMIN_ERROR'
        }
      });
    }
  }
}

module.exports = RequestController;