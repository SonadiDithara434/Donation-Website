const mongoose = require('mongoose');

const DonationSchema = new mongoose.Schema({
  donorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  requestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Request',
    required: true
  },
  
  hospitalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed'],
    default: 'confirmed' // Auto-confirm for POC
  },
  
  // Payment details (simplified for POC)
  paymentDetails: {
    method: {
      type: String,
      default: 'online'
    },
    transactionId: {
      type: String,
      required: true
    }
  },
  
  // Optional message from donor
  message: {
    type: String,
    trim: true
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for better performance
DonationSchema.index({ donorId: 1 });
DonationSchema.index({ requestId: 1 });
DonationSchema.index({ hospitalId: 1 });
DonationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Donation', DonationSchema);