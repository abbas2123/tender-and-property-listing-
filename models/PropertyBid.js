const mongoose = require('mongoose');

const propertyBidSchema = new mongoose.Schema({
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  },
  bidderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    min: 0
  }
}, {
  timestamps: true
});

// Indexes for better performance
propertyBidSchema.index({ propertyId: 1, amount: -1 });
propertyBidSchema.index({ bidderId: 1 });
propertyBidSchema.index({ createdAt: -1 });

// Compound index to prevent duplicate bids from same user
propertyBidSchema.index({ propertyId: 1, bidderId: 1 }, { unique: true });

module.exports = mongoose.model('PropertyBid', propertyBidSchema);
