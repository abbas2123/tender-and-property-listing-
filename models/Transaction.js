const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['propertyBid', 'tenderBid', 'verificationFee'],
    required: true
  },
  amount: {
    type: Number,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  paymentGatewayId: {
    type: String
  },
  // Additional fields for reference
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property'
  },
  tenderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tender'
  },
  bidId: {
    type: mongoose.Schema.Types.ObjectId
  },
  // Razorpay specific fields
  razorpayOrderId: {
    type: String
  },
  razorpayPaymentId: {
    type: String
  },
  razorpaySignature: {
    type: String
  }
}, {
  timestamps: true
});

// Indexes for better performance
transactionSchema.index({ userId: 1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ createdAt: -1 });
transactionSchema.index({ paymentGatewayId: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
