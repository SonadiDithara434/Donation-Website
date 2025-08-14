require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Request = require('./src/models/Request');
const Donation = require('./src/models/Donation');

const connectDB = require('./src/config/database');

/**
 * Seed database with sample data for POC
 */
const seedDatabase = async () => {
  try {
    await connectDB();
    
    console.log('🌱 Seeding database...');

    // Clear existing data
    await User.deleteMany({});
    await Request.deleteMany({});
    await Donation.deleteMany({});

    // Create sample users
    const users = await User.create([
      // Donors
      {
        email: 'john.doe@example.com',
        role: 'donor',
        profile: {
          name: 'John Doe',
          phone: '+94771234567',
          address: 'Colombo, Western Province'
        }
      },
      {
        email: 'jane.smith@example.com',
        role: 'donor',
        profile: {
          name: 'Jane Smith',
          phone: '+94772345678',
          address: 'Kandy, Central Province'
        }
      },
      {
        email: 'mike.wilson@example.com',
        role: 'donor',
        profile: {
          name: 'Mike Wilson',
          phone: '+94773456789',
          address: 'Galle, Southern Province'
        }
      },
      
      // Hospitals
      {
        email: 'admin@galle.hospital.lk',
        role: 'hospital',
        profile: {
          name: 'Dr. Sunil Perera',
          phone: '+94912234567',
          address: 'Karapitiya, Galle'
        },
        hospitalDetails: {
          hospitalName: 'Galle District Hospital',
          licenseNumber: 'GDH001',
          contactPerson: 'Dr. Sunil Perera',
          approvalStatus: 'approved'
        }
      },
      {
        email: 'admin@matara.hospital.lk',
        role: 'hospital',
        profile: {
          name: 'Dr. Priya Fernando',
          phone: '+94412234567',
          address: 'Matara Town, Matara'
        },
        hospitalDetails: {
          hospitalName: 'Matara Base Hospital',
          licenseNumber: 'MBH002',
          contactPerson: 'Dr. Priya Fernando',
          approvalStatus: 'approved'
        }
      },
      {
        email: 'admin@hambantota.hospital.lk',
        role: 'hospital',
        profile: {
          name: 'Dr. Chaminda Silva',
          phone: '+94472234567',
          address: 'Hambantota Town, Hambantota'
        },
        hospitalDetails: {
          hospitalName: 'Hambantota Hospital',
          licenseNumber: 'HH003',
          contactPerson: 'Dr. Chaminda Silva',
          approvalStatus: 'approved'
        }
      },
      
      // Admin
      {
        email: 'admin@healthcare.lk',
        role: 'admin',
        profile: {
          name: 'System Administrator',
          phone: '+94112234567',
          address: 'Colombo, Western Province'
        }
      }
    ]);
    const [john, jane, mike, galleHospital, mataraHospital, hambantotaHospital, admin] = users;

    console.log('✅ Created users:', users.length);

    // Create sample requests
    const requests = await Request.create([
      {
        hospitalId: galleHospital._id,
        title: 'Emergency Surgical Equipment',
        description: 'Urgently need modern surgical equipment for emergency operations. Our current equipment is outdated and affecting patient care quality.',
        category: 'equipment',
        urgency: 'high',
        targetAmount: 50000,
        currentAmount: 0,
        images: []
      },
      {
        hospitalId: mataraHospital._id,
        title: 'Pediatric Medicine Supply',
        description: 'Need essential medicines for children ward. Running low on antibiotics, fever medications, and other critical pediatric medicines.',
        category: 'medicine',
        urgency: 'medium',
        targetAmount: 25000,
        currentAmount: 0,
        images: []
      },
      {
        hospitalId: hambantotaHospital._id,
        title: 'X-Ray Machine Maintenance',
        description: 'Our X-Ray machine requires urgent maintenance and parts replacement to continue serving patients effectively.',
        category: 'equipment',
        urgency: 'low',
        targetAmount: 75000,
        currentAmount: 0,
        images: []
      },
      {
        hospitalId: galleHospital._id,
        title: 'ICU Infrastructure Upgrade',
        description: 'Need to upgrade ICU facilities with modern monitoring equipment and beds to improve critical patient care.',
        category: 'infrastructure',
        urgency: 'medium',
        targetAmount: 150000,
        currentAmount: 0,
        images: []
      },
      {
        hospitalId: mataraHospital._id,
        title: 'Emergency Ambulance Fund',
        description: 'Raising funds to purchase a new ambulance for emergency patient transportation.',
        category: 'emergency',
        urgency: 'high',
        targetAmount: 800000,
        currentAmount: 0,
        images: []
      }
    ]);

    console.log('✅ Created requests:', requests.length);

    // Create sample donations
    const donations = await Donation.create([
      {
        donorId: john._id,
        requestId: requests[0]._id, // Emergency Surgical Equipment
        hospitalId: galleHospital._id,
        amount: 15000,
        message: 'Happy to help with essential medical equipment. Keep up the great work!',
        paymentDetails: {
          method: 'online',
          transactionId: 'TXN001' + Date.now()
        }
      },
      {
        donorId: jane._id,
        requestId: requests[0]._id, // Emergency Surgical Equipment
        hospitalId: galleHospital._id,
        amount: 20000,
        message: 'Supporting our healthcare heroes!',
        paymentDetails: {
          method: 'online',
          transactionId: 'TXN002' + Date.now()
        }
      },
      {
        donorId: mike._id,
        requestId: requests[1]._id, // Pediatric Medicine Supply
        hospitalId: mataraHospital._id,
        amount: 8500,
        message: 'For the children. Every child deserves proper healthcare.',
        paymentDetails: {
          method: 'online',
          transactionId: 'TXN003' + Date.now()
        }
      },
      {
        donorId: john._id,
        requestId: requests[1]._id, // Pediatric Medicine Supply
        hospitalId: mataraHospital._id,
        amount: 9500,
        message: 'Hoping this helps the children in need.',
        paymentDetails: {
          method: 'online',
          transactionId: 'TXN004' + Date.now()
        }
      },
      {
        donorId: jane._id,
        requestId: requests[2]._id, // X-Ray Machine Maintenance
        hospitalId: hambantotaHospital._id,
        amount: 12000,
        message: 'Equipment maintenance is crucial for patient care.',
        paymentDetails: {
          method: 'online',
          transactionId: 'TXN005' + Date.now()
        }
      }
    ]);

    console.log('✅ Created donations:', donations.length);
    // Update requests with donation amounts
    for (const donation of donations) {
      await Request.findByIdAndUpdate(
        donation.requestId,
        {
          $inc: { 
            currentAmount: donation.amount,
            donorsCount: 1
          }
        }
      );
    }

    // Mark one request as completed (if it reached target)
    const completedRequest = await Request.findById(requests[1]._id);
    if (completedRequest.currentAmount >= completedRequest.targetAmount) {
      completedRequest.status = 'completed';
      await completedRequest.save();
    }

    console.log('✅ Updated request amounts and donor counts');

    console.log('🎉 Database seeded successfully!');
    console.log('\nSample data created:');
    console.log(`- ${users.filter(u => u.role === 'donor').length} donors`);
    console.log(`- ${users.filter(u => u.role === 'hospital').length} hospitals`);
    console.log(`- ${requests.length} requests`);
    console.log(`- ${donations.length} donations`);
    console.log('\nLogin credentials for testing:');
    console.log('Donors: john.doe@example.com, jane.smith@example.com, mike.wilson@example.com');
    console.log('Hospitals: admin@galle.hospital.lk, admin@matara.hospital.lk, admin@hambantota.hospital.lk');
    console.log('Admin: admin@healthcare.lk');
    
    process.exit(0);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;