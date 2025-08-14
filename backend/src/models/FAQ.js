const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    index: true
  },
  answer: {
    type: String,
    required: true
  },
  keywords: [{
    type: String,
    index: true
  }],
  category: {
    type: String,
    enum: ['donation_process', 'ethics', 'platform_features', 'account', 'security', 'general'],
    default: 'general',
    index: true
  },
  priority: {
    type: Number,
    default: 1 // Higher numbers = higher priority in search results
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Text search index for questions and keywords
faqSchema.index({ 
  question: 'text', 
  keywords: 'text', 
  answer: 'text' 
});

module.exports = mongoose.model('FAQ', faqSchema);
