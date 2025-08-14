require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const createDemoUsers = async () => {
  try {
    await connectDB();

    const demoUsers = [
      {
        email: 'john.doe@example.com',
        password: 'password123',
        role: 'donor',
        profile: { name: 'John Doe', phone: '+94 77 123 4567', address: 'Colombo, Sri Lanka' }
      },
      {
        email: 'admin@galle.hospital.lk',
        password: 'hospital123',
        role: 'hospital',
        profile: { name: 'Dr. Nimal Perera', phone: '+94 91 234 5678', address: 'Galle, Sri Lanka' },
        hospitalDetails: {
          hospitalName: 'Galle District General Hospital',
          licenseNumber: 'LIC-2024-GDGH-001',
          contactPerson: 'Dr. Nimal Perera',
          approvalStatus: 'approved'
        }
      },
      {
        email: 'admin@healthcare.lk',
        password: 'admin123',
        role: 'admin',
        profile: { name: 'System Administrator', phone: '+94 11 234 5678', address: 'Colombo, Sri Lanka' }
      }
    ];

    console.log('Creating demo users...');
    
    for (const userData of demoUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        const user = new User(userData);
        await user.save();
        console.log(`✅ Created user: ${user.email} (${user.role})`);
      } else {
        console.log(`ℹ️  User already exists: ${userData.email}`);
      }
    }

    console.log('Demo users initialization completed!');
    console.log('\nDemo Credentials:');
    console.log('Donor: john.doe@example.com / password123');
    console.log('Hospital: admin@galle.hospital.lk / hospital123');
    console.log('Admin: admin@healthcare.lk / admin123');
    
  } catch (error) {
    console.error('Error creating demo users:', error);
  } finally {
    process.exit(0);
  }
};

createDemoUsers();
