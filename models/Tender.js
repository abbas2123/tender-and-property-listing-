const mongoose = require('mongoose');

const tenderSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true
  },
  dept: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    trim: true
  },
  eligibility: {
    categories: [{
      type: String,
      trim: true
    }],
    minGrade: {
      type: String,
      trim: true
    }
  },
  type: {
    type: String,
    enum: ['open', 'restricted'],
    default: 'open'
  },
  emdAmount: {
    type: Number,
    min: 0
  },
  docFee: {
    type: Number,
    min: 0
  },
  publishAt: {
    type: Date,
    required: true
  },
  bidStartAt: {
    type: Date,
    required: true
  },
  bidEndAt: {
    type: Date,
    required: true
  },
  techOpenAt: {
    type: Date
  },
  finOpenAt: {
    type: Date
  },
  files: [{
    name: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    },
    checksum: {
      type: String,
      required: true
    }
  }],
  status: {
    type: String,
    enum: ['draft', 'published', 'closed', 'awarded', 'cancelled'],
    default: 'draft'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes for better performance
tenderSchema.index({ status: 1 });
tenderSchema.index({ bidEndAt: 1 });
tenderSchema.index({ dept: 1 });
tenderSchema.index({ category: 1 });
tenderSchema.index({ createdBy: 1 });

// Virtual for tender status
tenderSchema.virtual('isActive').get(function() {
  const now = new Date();
  return this.status === 'published' && 
         this.bidStartAt <= now && 
         this.bidEndAt >= now;
});

// Virtual for tender time remaining
tenderSchema.virtual('timeRemaining').get(function() {
  if (!this.isActive) return null;
  return this.bidEndAt - new Date();
});

module.exports = mongoose.model('Tender', tenderSchema);