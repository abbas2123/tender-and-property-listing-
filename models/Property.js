const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['villa', 'apartment', 'house', 'cottage', 'flat', 'loft', 'land']
  },
  description: {
    type: String,
    required: true
  },
  location: {
    state: {
      type: String,
      required: true
    },
    district: {
      type: String,
      required: true
    },
    lat: {
      type: Number,
      required: true
    },
    lng: {
      type: Number,
      required: true
    }
  },
  basePrice: {
    type: Number,
    min: 0
  },
  bedrooms: {
    type: Number,
    min: 0
  },
  bathrooms: {
    type: Number,
    min: 0
  },
  area: {
    type: Number,
    min: 0
  },
  amenities: [{
    type: String
  }],
  buyNowPrice: {
    type: Number,
    min: 0
  },
  auction: {
    startsAt: {
      type: Date,
      required: true
    },
    endsAt: {
      type: Date,
      required: true
    },
    step: {
      type: Number,
      min: 1000
    },
    reservePrice: {
      type: Number,
      min: 0
    }
  },
  status: {
    type: String,
    enum: ['listed', 'reserved', 'sold', 'withdrawn'],
    default: 'listed'
  },
  media: [{
    type: String
  }],
  docs: [{
    type: String
  }],
  currentBid: {
    amount: {
      type: Number,
      default: 0
    },
    bidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    bidAt: {
      type: Date
    }
  },
  bids: [{
    bidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    bidAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Indexes for better performance
propertySchema.index({ status: 1 });
propertySchema.index({ 'auction.endsAt': 1 });
propertySchema.index({ sellerId: 1 });
propertySchema.index({ type: 1 });
propertySchema.index({ 'location.state': 1 });
propertySchema.index({ 'location.district': 1 });
propertySchema.index({ basePrice: 1 });
propertySchema.index({ bedrooms: 1 });
propertySchema.index({ amenities: 1 });
// Compound indexes for common queries
propertySchema.index({ status: 1, type: 1 });
propertySchema.index({ 'location.state': 1, type: 1 });
propertySchema.index({ basePrice: 1, status: 1 });
propertySchema.index({ bedrooms: 1, status: 1 });

// Virtual for auction status
propertySchema.virtual('isAuctionActive').get(function() {
  const now = new Date();
  return this.status === 'listed' && 
         this.auction.startsAt <= now && 
         this.auction.endsAt >= now;
});

// Virtual for time remaining
propertySchema.virtual('timeRemaining').get(function() {
  if (!this.isAuctionActive) return null;
  return this.auction.endsAt - new Date();
});

module.exports = mongoose.model('Property', propertySchema);