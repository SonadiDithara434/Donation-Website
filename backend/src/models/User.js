const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },

  password: {
    type: String,
    required: true,
    minlength: 6
  },
  
  role: {
    type: String,
    enum: ['donor', 'hospital', 'admin'],
    default: 'donor'
  },
  
  profile: {
    name: {
      type: String,
      required: true
    },
    phone: String,
    address: String
  },
  
  // Hospital-specific details
  hospitalDetails: {
    hospitalName: String,
    licenseNumber: String,
    contactPerson: String,
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved' // Auto-approve for POC
    }
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
UserSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();

  try {
    // Hash password with cost of 12
    const hashedPassword = await bcrypt.hash(this.password, 12);
    this.password = hashedPassword;
    next();
  } catch (error) {
    next(error);
  }
});

// Instance method to check password
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Virtual for checking if hospital is approved
UserSchema.virtual('isApprovedHospital').get(function() {
  return this.role === 'hospital' && this.hospitalDetails?.approvalStatus === 'approved';
});

module.exports = mongoose.model('User', UserSchema);