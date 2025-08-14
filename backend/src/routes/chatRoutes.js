const express = require('express');
const chatController = require('../controllers/chatController');
const router = express.Router();

// Chat query endpoint
router.post('/query', chatController.handleQuery);

// Get FAQs by category
router.get('/faqs/category/:category', chatController.getFAQsByCategory);

// Get common/popular FAQs
router.get('/faqs/common', chatController.getCommonFAQs);

// Get service status
router.get('/status', chatController.getServiceStatus);

module.exports = router;
