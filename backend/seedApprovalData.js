const mongoose = require('mongoose');
const User = require('./src/models/User');
const Request = require('./src/models/Request');
require('dotenv').config();

const seedApprovalData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find existing hospitals and admin
    const hospitals = await User.find({ role: 'hospital' }).limit(2);
    const admin = await User.findOne({ role: 'admin' });

    if (hospitals.length < 2) {
      console.log('Not enough hospitals found. Please run initDemoUsers.js first');
      return;
    }

    if (!admin) {
      console.log('No admin found. Please run initDemoUsers.js first');
      return;
    }

    // Create requests with different approval statuses
    const requestData = [
      {
        hospitalId: hospitals[0]._id,
        title: 'Emergency Ventilators (Approved)',
        description: 'We urgently need 5 ventilators for our ICU. Current equipment is outdated and we need modern ventilators to save lives.',
        category: 'equipment',
        urgency: 'high',
        targetAmount: 2500000,
        approvalStatus: 'approved',
        approvedBy: admin._id,
        approvedAt: new Date()
      },
      {
        hospitalId: hospitals[0]._id,
        title: 'Pediatric Medicine Supply (Pending)',
        description: 'Monthly supply of essential pediatric medicines including antibiotics, vitamins, and emergency drugs.',
        category: 'medicine',
        urgency: 'medium',
        targetAmount: 750000,
        approvalStatus: 'pending'
      },
      {
        hospitalId: hospitals[1]._id,
        title: 'X-Ray Machine Repair (Rejected)',
        description: 'Our main X-ray machine needs urgent repairs to continue operations.',
        category: 'equipment',
        urgency: 'high',
        targetAmount: 1200000,
        approvalStatus: 'rejected',
        rejectedAt: new Date(),
        rejectionReason: 'Insufficient documentation provided. Please include detailed cost breakdown and quotes from repair services.'
      },
      {
        hospitalId: hospitals[1]._id,
        title: 'New Operating Theater Equipment (Approved)',
        description: 'Modern surgical instruments and equipment for our new operating theater.',
        category: 'equipment',
        urgency: 'medium',
        targetAmount: 5000000,
        approvalStatus: 'approved',
        approvedBy: admin._id,
        approvedAt: new Date()
      },
      {
        hospitalId: hospitals[0]._id,
        title: 'Emergency Generator Installation (Pending)',
        description: 'Installation of backup power generator for uninterrupted hospital operations during power outages.',
        category: 'infrastructure',
        urgency: 'high',
        targetAmount: 3500000,
        approvalStatus: 'pending'
      }
    ];

    // Delete existing requests to avoid duplicates
    await Request.deleteMany({});
    console.log('Cleared existing requests');

    // Insert new requests
    const createdRequests = await Request.insertMany(requestData);
    console.log(`✅ Created ${createdRequests.length} requests with approval statuses:`);
    
    createdRequests.forEach(request => {
      console.log(`- ${request.title}: ${request.approvalStatus}`);
    });

    console.log('\nApproval workflow test data seeded successfully!');
    console.log('\nTest scenarios:');
    console.log('1. Public users will only see approved requests');
    console.log('2. Hospital dashboard will show all their requests with approval status');
    console.log('3. Admin dashboard will show pending requests for approval');
    console.log('4. Admin can approve/reject pending requests');

  } catch (error) {
    console.error('Error seeding approval data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run if called directly
if (require.main === module) {
  seedApprovalData();
}

module.exports = seedApprovalData;
