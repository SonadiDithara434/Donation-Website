const express = require('express');
const router = express.Router();

/**
 * Hospital-related routes
 * These will be implemented in Phase 2
 */

/**
 * @route   GET /api/hospitals
 * @desc    Get list of approved hospitals (public)
 * @access  Public
 */
router.get('/', (req, res) => {
  res.status(501).json({
    success: false,
    error: {
      message: 'Hospital endpoints not yet implemented',
      code: 'NOT_IMPLEMENTED'
    }
  });
});

module.exports = router;