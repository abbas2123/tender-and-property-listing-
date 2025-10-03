const Property = require('../models/Property');
const PropertyBid = require('../models/PropertyBid');
const Tender = require('../models/Tender');
const TenderBid = require('../models/TenderBid');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

// Get user dashboard data
const getDashboard = async (req, res) => {
  try {
    const userId = req.session.user._id;
    
    // Fetch the latest user data from database to ensure we have the most up-to-date profile photo
    const user = await User.findById(userId).select('name email phone address profilePhoto roles');
    
    if (!user) {
      return res.status(404).render('error', {
        title: 'User Not Found - NexaBid',
        message: 'User not found'
      });
    }
    
    // Update session with latest user data
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      profilePhoto: user.profilePhoto,
      roles: user.roles
    };
    
    // Check if user is a vendor - redirect to vendor dashboard
    if (req.session.user.roles && req.session.user.roles.includes('vendor')) {
      return res.redirect('/dashboard/vendor');
    }
    
    
    // Get user statistics
    const userStats = {
      properties: await Property.countDocuments({ sellerId: userId }),
      bids: await PropertyBid.countDocuments({ bidderId: userId }),
      tenders: await TenderBid.countDocuments({ vendorId: userId }),
      transactions: await Transaction.aggregate([
        { $match: { userId: userId, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]).then(result => result[0]?.total || 0)
    };
    
    // Get featured properties
    let featuredProperties = [];
    try {
      featuredProperties = await Property.find({ status: 'listed' })
        .populate('sellerId', 'name')
        .sort({ createdAt: -1 })
        .limit(3);
    } catch (error) {
      featuredProperties = []; // Set to empty array if there's an error
    }
    
    // Get active tenders with pagination
    let activeTenders = [];
    let pagination = { hasNext: false, nextPage: 2 };
    try {
      const page = 1;
      const limit = 6;
      const skip = (page - 1) * limit;
      
      activeTenders = await Tender.find({ 
        status: 'published',
        bidEndAt: { $gt: new Date() }
      })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
      
      const totalTenders = await Tender.countDocuments({ 
        status: 'published',
        bidEndAt: { $gt: new Date() }
      });
      
      pagination = {
        hasNext: activeTenders.length >= limit && (skip + limit) < totalTenders,
        nextPage: page + 1,
        currentPage: page,
        totalPages: Math.ceil(totalTenders / limit)
      };
    } catch (error) {
      activeTenders = []; // Set to empty array if there's an error
      pagination = { hasNext: false, nextPage: 2 };
    }
    
    // Set aggressive cache prevention headers
    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, private, max-age=0',
      'Pragma': 'no-cache',
      'Expires': '0',
      'Last-Modified': new Date().toUTCString(),
      'ETag': `"${Date.now()}"`,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block'
    });
    
    res.render('user/dashboard', {
      title: 'Dashboard - NexaBid',
      page: 'dashboard',
      user: req.session.user,
      isAuthenticated: req.session.isAuthenticated,
      userStats,
      featuredProperties,
      tenders: activeTenders || [], // Ensure tenders is always an array
      activeTenders: activeTenders || [], // Keep both for compatibility
      pagination: pagination || { hasNext: false, nextPage: 2 }, // Ensure pagination is always defined
      cacheBuster: Date.now(), // Add cache buster
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.render('error', { error: 'Failed to load dashboard' });
  }
};

// Get vendor dashboard - Same as user dashboard but with "Create Tender" button
const getVendorDashboard = async (req, res) => {
  try {
    
    const userId = req.session.user._id;
    
    // Get user statistics (same as regular dashboard)
    const userStats = {
      properties: await Property.countDocuments({ sellerId: userId }),
      bids: await PropertyBid.countDocuments({ bidderId: userId }),
      tenders: await TenderBid.countDocuments({ vendorId: userId }),
      transactions: await Transaction.aggregate([
        { $match: { userId: userId, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]).then(result => result[0]?.total || 0)
    };
    
    // Get featured properties
    let featuredProperties = [];
    try {
      featuredProperties = await Property.find({ status: 'listed' })
        .populate('sellerId', 'name')
        .sort({ createdAt: -1 })
        .limit(3);
    } catch (error) {
      featuredProperties = []; // Set to empty array if there's an error
    }
    
    // Get recent activity
    const recentActivity = [
      {
        type: 'property',
        icon: 'fas fa-home',
        color: 'text-success',
        title: 'Property Listed',
        description: 'Modern House in Kochi - 2 hours ago'
      },
      {
        type: 'bid',
        icon: 'fas fa-gavel',
        color: 'text-warning',
        title: 'Bid Placed',
        description: 'Construction Tender - 4 hours ago'
      },
      {
        type: 'win',
        icon: 'fas fa-check-circle',
        color: 'text-success',
        title: 'Bid Won',
        description: 'Infrastructure Development - 1 day ago'
      }
    ];
    
    // Get active tenders for vendor dashboard
    let activeTenders = [];
    try {
      activeTenders = await Tender.find({ 
        status: 'published',
        bidEndAt: { $gt: new Date() }
      })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(3);
    } catch (error) {
      activeTenders = []; // Set to empty array if there's an error
    }
    
    
    // Use the same template as user dashboard but mark as vendor
    res.render('user/dashboard', {
      title: 'Vendor Dashboard - NexaBid',
      page: 'dashboard',
      user: req.session.user,
      isAuthenticated: req.session.isAuthenticated,
      userStats,
      featuredProperties,
      tenders: activeTenders || [], // Ensure tenders is always an array
      activeTenders: activeTenders || [], // Keep both for compatibility
      pagination: pagination || { hasNext: false, nextPage: 2 }, // Ensure pagination is always defined
      recentActivity,
      cacheBuster: Date.now(), // Add cache buster
      timestamp: new Date().toISOString(),
      isVendor: true // This will show "Create Tender" instead of "Become a Vendor"
    });
  } catch (error) {
    res.render('error', { error: 'Failed to load vendor dashboard' });
  }
};

// Get account navigation
const getAccountNavigation = (req, res) => {
  res.render('user/account-navigation', {
    title: 'Account Navigation - NexaBid',
    page: 'account-navigation',
    user: req.session.user,
    isAuthenticated: req.session.isAuthenticated
  });
};


// Get user tenders page
const getTenders = async (req, res) => {
  try {
    const userId = req.session.user._id;
    
    // Fetch the latest user data from database to ensure we have the most up-to-date profile photo
    const user = await User.findById(userId).select('name email phone address profilePhoto roles');
    
    if (!user) {
      return res.status(404).render('error', {
        title: 'User Not Found - NexaBid',
        message: 'User not found'
      });
    }
    
    // Update session with latest user data
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      profilePhoto: user.profilePhoto,
      roles: user.roles
    };
    
    // Get real tender data from database
    const Tender = require('../models/Tender');
    const page = parseInt(req.query.page) || 1;
    const limit = 6;
    const skip = (page - 1) * limit;
    
    const tenders = await Tender.find({ status: 'published' })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit);
    
    const totalTenders = await Tender.countDocuments({ status: 'published' });
    const activeTenders = await Tender.countDocuments({ 
      status: 'published',
      bidEndAt: { $gt: new Date() }
    });
    
    const totalPages = Math.ceil(totalTenders / limit);
    
    res.render('user/tenders', {
      title: 'Browse Tenders - NexaBid',
      page: 'tenders',
      user: req.session.user,
      isAuthenticated: req.session.isAuthenticated,
      tenders,
      pagination: {
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
        nextPage: page + 1,
        prevPage: page - 1,
        currentPage: page
      },
      stats: {
        totalTenders,
        activeTenders,
        totalBids: 0
      }
    });
  } catch (error) {
    console.error('Error fetching tenders page:', error);
    res.status(500).render('error', {
      title: 'Error - NexaBid',
      message: 'Failed to load tenders page'
    });
  }
};

// Get user profile page
const getProfile = async (req, res) => {
  try {
    const userId = req.session.user._id;
    
    // Fetch the latest user data from database
    const user = await User.findById(userId).select('name email phone address profilePhoto roles');
    
    if (!user) {
      return res.status(404).render('error', {
        title: 'User Not Found - NexaBid',
        message: 'User not found'
      });
    }
    
    // Update session with latest user data
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      profilePhoto: user.profilePhoto,
      roles: user.roles
    };
    
    res.render('user/my-profile', {
      title: 'My Profile - NexaBid',
      page: 'my-profile',
      user: req.session.user,
      isAuthenticated: req.session.isAuthenticated
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).render('error', {
      title: 'Error - NexaBid',
      message: 'Failed to load profile'
    });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const { name, phone, address } = req.body;
    
    // Validate input
    if (name && name.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Name must be at least 2 characters long'
      });
    }
    
    if (phone && !/^[\+]?[1-9][\d]{0,15}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid phone number'
      });
    }
    
    // Update user profile
    const updateData = {};
    if (name) updateData.name = name.trim();
    if (phone) updateData.phone = phone.trim();
    if (address) updateData.address = address.trim();
    
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Update session data
    req.session.user.name = updatedUser.name;
    req.session.user.phone = updatedUser.phone;
    req.session.user.address = updatedUser.address;
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        name: updatedUser.name,
        phone: updatedUser.phone,
        address: updatedUser.address
      }
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

// Upload profile photo
const uploadProfilePhoto = async (req, res) => {
  try {
    const userId = req.session.user._id;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }
    
    // Update user profile with photo URL
    const profilePhotoUrl = `/uploads/profiles/${req.file.filename}`;
    
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { profilePhoto: profilePhotoUrl },
      { new: true, runValidators: true }
    );
    
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Update session data
    req.session.user.profilePhoto = updatedUser.profilePhoto;
    
    // Save session to persist the changes
    req.session.save((err) => {
      if (err) {
        console.error('Error saving session:', err);
      }
    });
    
    res.json({
      success: true,
      message: 'Profile photo updated successfully',
      profilePhotoUrl: profilePhotoUrl
    });
  } catch (error) {
    console.error('Error uploading profile photo:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload profile photo'
    });
  }
};

// Get my listings page
const getMyListings = async (req, res) => {
  try {
    const Property = require('../models/Property');
    const page = parseInt(req.query.page) || 1;
    const limit = 6;
    const skip = (page - 1) * limit;
    
    const properties = await Property.find({ sellerId: req.session.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const totalProperties = await Property.countDocuments({ sellerId: req.session.user._id });
    const totalPages = Math.ceil(totalProperties / limit);
    
    res.render('user/my-listings', {
      title: 'My Listings - NexaBid',
      page: 'my-listings',
      user: req.session.user,
      isAuthenticated: req.session.isAuthenticated,
      properties,
      pagination: {
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
        nextPage: page + 1,
        prevPage: page - 1,
        currentPage: page
      }
    });
  } catch (error) {
    console.error('Error fetching my listings:', error);
    res.render('error', { error: 'Failed to load your listings' });
  }
};

// Load more my listings
const loadMoreMyListings = async (req, res) => {
  try {
    const Property = require('../models/Property');
    const page = parseInt(req.query.page) || 1;
    const limit = 6;
    const skip = (page - 1) * limit;
    
    const properties = await Property.find({ sellerId: req.session.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const totalProperties = await Property.countDocuments({ sellerId: req.session.user._id });
    const totalPages = Math.ceil(totalProperties / limit);
    
    res.json({
      success: true,
      properties,
      pagination: {
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
        nextPage: page + 1,
        prevPage: page - 1,
        currentPage: page
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to load more listings: ' + error.message 
    });
  }
};

// Load more user tenders
const loadMoreUserTenders = async (req, res) => {
  try {
    const Tender = require('../models/Tender');
    const page = parseInt(req.query.page) || 1;
    const limit = 6;
    const skip = (page - 1) * limit;
    
    const tenders = await Tender.find({ status: 'published' })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit);
    
    const totalTenders = await Tender.countDocuments({ status: 'published' });
    const totalPages = Math.ceil(totalTenders / limit);
    
    res.json({
      success: true,
      tenders,
      pagination: {
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
        nextPage: page + 1,
        prevPage: page - 1,
        currentPage: page
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to load more tenders: ' + error.message 
    });
  }
};

// Filter user tenders
const filterUserTenders = async (req, res) => {
  try {
    const Tender = require('../models/Tender');
    const { department, location, status, deadline, search } = req.body;
    
    // Build query object
    const query = { status: 'published' };
    
    if (department) {
      query.department = new RegExp(department, 'i');
    }
    
    if (location) {
      query.location = new RegExp(location, 'i');
    }
    
    if (status) {
      query.status = status;
    }
    
    if (deadline) {
      const now = new Date();
      switch (deadline) {
        case 'this-week':
          const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
          query.bidEndAt = { $gte: now, $lte: weekFromNow };
          break;
        case 'this-month':
          const monthFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
          query.bidEndAt = { $gte: now, $lte: monthFromNow };
          break;
        case 'next-month':
          const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
          const twoMonthsFromNow = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
          query.bidEndAt = { $gte: nextMonth, $lte: twoMonthsFromNow };
          break;
      }
    }
    
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { department: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }
    
    const tenders = await Tender.find(query)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1, _id: -1 })
      .limit(20); // Limit filtered results
    
    res.json({
      success: true,
      tenders
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to filter tenders: ' + error.message 
    });
  }
};


// Get account settings page
const getAccountSettings = (req, res) => {
  res.render('user/account-settings', {
    title: 'Account Settings - NexaBid',
    page: 'account-settings',
    user: req.session.user,
    isAuthenticated: req.session.isAuthenticated
  });
};


// Get My Participation page
const getMyParticipation = (req, res) => {
  res.render('user/my-participation', {
    title: 'My Participation - NexaBid',
    page: 'my-participation',
    user: req.session.user,
    isAuthenticated: req.session.isAuthenticated
  });
};

// Get user's tender participation data
const getTenderParticipation = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const user = req.session.user;
    
    // Check if user is a vendor
    if (!user.vendorVerified) {
      return res.status(403).json({
        success: false,
        message: 'Vendor verification required to access tender participation data'
      });
    }
    
    // Find all tender bids by this user
    const tenderBids = await TenderBid.find({ userId })
      .populate('tenderId', 'title status dept category publishAt bidEndAt')
      .sort({ createdAt: -1 });
    
    // Format the data for display
    const tenders = tenderBids.map(bid => ({
      _id: bid._id,
      tenderId: bid.tenderId._id,
      title: bid.tenderId.title,
      status: bid.tenderId.status,
      dept: bid.tenderId.dept,
      category: bid.tenderId.category,
      bidAmount: bid.quotes && bid.quotes.length > 0 ? bid.quotes[0] : null,
      result: bid.status === 'won' ? 'won' : bid.status === 'lost' ? 'lost' : 'pending',
      publishAt: bid.tenderId.publishAt,
      bidEndAt: bid.tenderId.bidEndAt,
      createdAt: bid.createdAt
    }));
    
    res.json({
      success: true,
      tenders: tenders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tender participation data'
    });
  }
};

// Get user's property participation data
const getPropertyParticipation = async (req, res) => {
  try {
    const userId = req.session.user._id;
    
    // Find all property bids by this user
    const propertyBids = await PropertyBid.find({ userId })
      .populate('propertyId', 'title location basePrice status auction')
      .sort({ createdAt: -1 });
    
    // Format the data for display
    const properties = propertyBids.map(bid => ({
      _id: bid._id,
      propertyId: bid.propertyId._id,
      title: bid.propertyId.title,
      location: bid.propertyId.location,
      status: bid.propertyId.status,
      bidAmount: bid.amount,
      result: bid.status === 'won' ? 'won' : bid.status === 'lost' ? 'lost' : 'pending',
      basePrice: bid.propertyId.basePrice,
      auctionEndsAt: bid.propertyId.auction ? bid.propertyId.auction.endsAt : null,
      createdAt: bid.createdAt
    }));
    
    res.json({
      success: true,
      properties: properties
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch property participation data'
    });
  }
};

// Get transaction history page
const getTransactionHistory = (req, res) => {
  res.render('user/transaction-history', {
    title: 'Transaction History - NexaBid',
    page: 'transaction-history',
    user: req.session.user,
    isAuthenticated: req.session.isAuthenticated
  });
};

// Get transaction history data (API)
const getTransactionHistoryData = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const { type } = req.query;
    
    let query = { userId };
    
    // Filter by transaction type if specified
    if (type) {
      query.type = type;
    }
    
    const transactions = await Transaction.find(query)
      .sort({ createdAt: -1 })
      .limit(100);
    
    // Format transactions for display
    const formattedTransactions = transactions.map(transaction => ({
      _id: transaction._id,
      type: transaction.type,
      amount: transaction.amount,
      status: transaction.status,
      description: getTransactionDescription(transaction),
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt
    }));
    
    res.json({
      success: true,
      transactions: formattedTransactions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction history'
    });
  }
};

// Helper function to generate transaction descriptions
function getTransactionDescription(transaction) {
  switch (transaction.type) {
    case 'propertyBid':
      return `Bid Participation Fee - Property #${transaction.propertyId ? transaction.propertyId.toString().slice(-6) : 'N/A'}`;
    case 'tenderBid':
      return `Bid Participation Fee - Tender #${transaction.tenderId ? transaction.tenderId.toString().slice(-6) : 'N/A'}`;
    case 'verificationFee':
      return 'Vendor Verification Fee';
    case 'propertyPurchase':
      return `Property Purchase - ${transaction.propertyTitle || 'Property'}`;
    case 'propertySale':
      return `Property Sale Proceeds - ${transaction.propertyTitle || 'Property'}`;
    case 'refund':
      return `Refund - ${transaction.description || 'Transaction Refund'}`;
    default:
      return transaction.description || 'Transaction';
  }
}

// Get notifications
const getNotifications = (req, res) => {
  res.render('dashboard/notifications', {
    title: 'Notifications - NexaBid',
    page: 'notifications'
  });
};

// Get verification status hub
const getVerificationStatus = (req, res) => {
  res.render('dashboard/verification-status-hub', {
    title: 'Verification Status - NexaBid',
    page: 'verification-status-hub'
  });
};


// Get review documents
const getReviewDocuments = (req, res) => {
  res.render('dashboard/review-documents', {
    title: 'Review Documents - NexaBid',
    page: 'review-documents'
  });
};

// Get verification progress
const getVerificationProgress = (req, res) => {
  res.render('dashboard/verification-progress', {
    title: 'Verification Progress - NexaBid',
    page: 'verification-progress'
  });
};

// Get saved listings page
const getSavedListings = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const isVendor = req.session.user.roles && req.session.user.roles.includes('vendor');
    
    // Always fetch saved properties
    const user = await User.findById(userId)
      .populate({
        path: 'savedProperties',
        populate: {
          path: 'sellerId',
          select: 'name'
        }
      });

    let savedTenders = [];
    
    // Only fetch saved tenders if user is a vendor
    if (isVendor) {
      const userWithTenders = await User.findById(userId)
        .populate({
          path: 'savedTenders',
          populate: {
            path: 'createdBy',
            select: 'name'
          }
        });
      savedTenders = userWithTenders.savedTenders || [];
    }

    res.render('user/saved-listings', {
      title: 'Saved Listings - NexaBid',
      page: 'saved-listings',
      user: req.session.user,
      isAuthenticated: req.session.isAuthenticated,
      savedProperties: user.savedProperties || [],
      savedTenders: savedTenders
    });
  } catch (error) {
    console.error('Error fetching saved listings:', error);
    res.render('error', { error: 'Failed to load saved listings' });
  }
};

// Toggle save property
const toggleSaveProperty = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const { propertyId } = req.params;
    
    const user = await User.findById(userId);
    const propertyIndex = user.savedProperties.indexOf(propertyId);
    
    if (propertyIndex > -1) {
      // Remove from saved
      user.savedProperties.splice(propertyIndex, 1);
      await user.save();
      res.json({ success: true, saved: false, message: 'Property removed from saved listings' });
    } else {
      // Add to saved
      user.savedProperties.push(propertyId);
      await user.save();
      res.json({ success: true, saved: true, message: 'Property added to saved listings' });
    }
  } catch (error) {
    console.error('Error toggling save property:', error);
    res.status(500).json({ success: false, message: 'Failed to update saved property' });
  }
};

// Toggle save tender
const toggleSaveTender = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const { tenderId } = req.params;
    
    // Check if user is a vendor
    const isVendor = req.session.user.roles && req.session.user.roles.includes('vendor');
    if (!isVendor) {
      return res.status(403).json({ 
        success: false, 
        message: 'Only verified vendors can save tenders' 
      });
    }
    
    const user = await User.findById(userId);
    const tenderIndex = user.savedTenders.indexOf(tenderId);
    
    if (tenderIndex > -1) {
      // Remove from saved
      user.savedTenders.splice(tenderIndex, 1);
      await user.save();
      res.json({ success: true, saved: false, message: 'Tender removed from saved listings' });
    } else {
      // Add to saved
      user.savedTenders.push(tenderId);
      await user.save();
      res.json({ success: true, saved: true, message: 'Tender added to saved listings' });
    }
  } catch (error) {
    console.error('Error toggling save tender:', error);
    res.status(500).json({ success: false, message: 'Failed to update saved tender' });
  }
};

module.exports = {
  getDashboard,
  getVendorDashboard,
  getAccountNavigation,
  getAccountSettings,
  getTenders,
  getProfile,
  updateProfile,
  uploadProfilePhoto,
  getMyListings,
  loadMoreMyListings,
  loadMoreUserTenders,
  filterUserTenders,
  getMyParticipation,
  getTenderParticipation,
  getPropertyParticipation,
  getTransactionHistory,
  getTransactionHistoryData,
  getNotifications,
  getVerificationStatus,
  getReviewDocuments,
  getVerificationProgress,
  getSavedListings,
  toggleSaveProperty,
  toggleSaveTender
};
