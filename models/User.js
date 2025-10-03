const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  phone: {
    type: String,
    trim: true
  },
  address: {
    type: String,
    trim: true
  },
  profilePhoto: {
    type: String,
    trim: true
  },
  passwordHash: {
    type: String
  },
  // Google OAuth
  googleId: {
    type: String
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  verified: {
    type: Boolean,
    default: false
  },
  emailVerificationCode: {
    type: String
  },
  emailVerificationExpires: {
    type: Date
  },
  // OTP fields for current session-based authentication
  otpCode: {
    type: String
  },
  otpExpires: {
    type: Date
  },
  otpRequested: {
    type: Boolean,
    default: false
  },
  passwordResetToken: {
    type: String
  },
  passwordResetExpires: {
    type: Date
  },
  roles: {
    type: [String],
    default: ['user'],
    enum: ['user', 'vendor', 'admin', 'verifier']
  },
  status: {
    type: String,
    enum: ['active', 'blocked'],
    default: 'active'
  },
  kycStatus: {
    type: String,
    enum: ['none', 'pending', 'approved', 'rejected'],
    default: 'none'
  },
  vendorVerified: {
    type: Boolean,
    default: false
  },
  // Vendor-specific fields
  vendorDocs: [{
    type: {
      type: String,
      enum: ['license', 'gst', 'pan', 'dsc', 'bank', 'address']
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    feedback: String
  }],
  // Vendor verification data - using Mixed type to avoid validation issues
  vendorVerification: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  // Vendor verification progress tracking - using Mixed type to avoid validation issues
  vendorVerificationProgress: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  // Profile completion
  profileComplete: {
    type: Boolean,
    default: false
  },
  // Last activity tracking
  // Session management
  isAuthenticated: {
    type: Boolean,
    default: false
  },
  // User preferences
  preferences: {
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      sms: {
        type: Boolean,
        default: false
      },
      push: {
        type: Boolean,
        default: true
      }
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'dark'
    }
  },
  // Saved listings
  savedProperties: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property'
  }],
  savedTenders: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tender'
  }]
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('passwordHash')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Get public profile (without sensitive data)
userSchema.methods.getPublicProfile = function() {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone,
    address: this.address,
    profilePhoto: this.profilePhoto,
    googleId: this.googleId,
    emailVerified: this.emailVerified,
    verified: this.verified,
    roles: this.roles,
    status: this.status,
    kycStatus: this.kycStatus,
    vendorVerified: this.vendorVerified,
    profileComplete: this.profileComplete,
    preferences: this.preferences,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

// Clear OTP data
userSchema.methods.clearOTP = function() {
  this.otpCode = undefined;
  this.otpExpires = undefined;
  this.otpRequested = false;
};

// Check if user is verified
userSchema.methods.isVerified = function() {
  return this.verified || this.emailVerified;
};

// Update last activity
userSchema.methods.updateActivity = function() {
  this.lastActivity = new Date();
  return this.save();
};

module.exports = mongoose.model('User', userSchema);