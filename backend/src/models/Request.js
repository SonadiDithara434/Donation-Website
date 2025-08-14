const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
  hospitalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  title: {
    type: String,
    required: true,
    trim: true
  },
  
  description: {
    type: String,
    required: true
  },
  
  category: {
    type: String,
    enum: ['equipment', 'medicine', 'infrastructure', 'emergency'],
    required: true
  },
  
  urgency: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  
  targetAmount: {
    type: Number,
    required: true,
    min: 0
  },
  
  currentAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active'
  },
  
  // Admin approval workflow
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  approvedAt: {
    type: Date
  },
  
  rejectedAt: {
    type: Date
  },
  
  rejectionReason: {
    type: String
  },
  
  images: [{
    type: String // URL strings
  }],
  
  donorsCount: {
    type: Number,
    default: 0
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
RequestSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Virtual for progress percentage
RequestSchema.virtual('progressPercentage').get(function() {
  return this.targetAmount > 0 ? Math.min((this.currentAmount / this.targetAmount) * 100, 100) : 0;
});

// Index for better performance
RequestSchema.index({ hospitalId: 1 });
RequestSchema.index({ status: 1 });
RequestSchema.index({ approvalStatus: 1 });
RequestSchema.index({ category: 1 });
RequestSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Request', RequestSchema);