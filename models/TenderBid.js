const mongoose = require('mongoose');

const tenderBidSchema = new mongoose.Schema({
  tenderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tender',
    required: true
  },
  vendorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'withdrawn', 'disqualified', 'qualified', 'awarded'],
    default: 'draft'
  },
  techForms: {
    type: mongoose.Schema.Types.Mixed
  },
  finForms: {
    type: mongoose.Schema.Types.Mixed
  },
  quotes: [{
    type: Number,
    min: 0
  }],
  emdPaymentId: {
    type: String
  },
  docFeePaymentId: {
    type: String
  },
  submittedAt: {
    type: Date
  },
  signedHash: {
    type: String
  },
  version: {
    type: Number,
    default: 1
  },
  auditTrail: [{
    type: String
  }]
}, {
  timestamps: true
});

// Indexes for better performance
tenderBidSchema.index({ tenderId: 1, vendorId: 1 }, { unique: true });
tenderBidSchema.index({ tenderId: 1 });
tenderBidSchema.index({ vendorId: 1 });
tenderBidSchema.index({ status: 1 });
tenderBidSchema.index({ submittedAt: -1 });

module.exports = mongoose.model('TenderBid', tenderBidSchema);
