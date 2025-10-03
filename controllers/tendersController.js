const Tender = require('../models/Tender');
const TenderBid = require('../models/TenderBid');

// Get all tenders
const getAllTenders = async (req, res) => {
  try {
    // Build filter object
    const filter = {};
    
    // Filter out expired tenders (only show active ones)
    const today = new Date();
    filter.bidEndAt = { $gte: today }; // only tenders whose deadline is today or later
    
    // Filter by status (show all tenders by default, or filter if specified)
    if (req.query.status) {
      filter.status = req.query.status;
    }
    
    // Filter by department
    if (req.query.department) {
      filter.dept = req.query.department;
    }
    
    // Filter by location
    if (req.query.location) {
      filter.location = req.query.location;
    }
    
    // Filter by category
    if (req.query.category) {
      filter.category = req.query.category;
    }
    
    // Search functionality
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { dept: { $regex: req.query.search, $options: 'i' } },
        { category: { $regex: req.query.search, $options: 'i' } }
      ];
    }
    
    // Sort options
    let sortOptions = {};
    switch (req.query.sort) {
      case 'oldest':
        sortOptions = { createdAt: 1 };
        break;
      case 'deadline':
        sortOptions = { bidEndAt: 1 };
        break;
      case 'title':
        sortOptions = { title: 1 };
        break;
      default:
        sortOptions = { createdAt: -1 }; // newest first
    }
    
    // Fetch all tenders from database
    const tenders = await Tender.find(filter)
      .populate('createdBy', 'name email')
      .sort(sortOptions);
    
    // Get total count
    const totalTenders = await Tender.countDocuments(filter);
    
    // Get statistics (only count active tenders)
    const totalActiveTenders = await Tender.countDocuments({ 
      status: 'published',
      bidEndAt: { $gte: today }
    });
    const totalBids = await TenderBid.countDocuments();
    
    // Pagination object
    const pagination = {
      currentPage: 1,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
      nextPage: null,
      prevPage: null,
      totalItems: totalTenders
    };
    
    const renderData = {
      title: 'Tenders - NexaBid',
      page: 'tenders',
      tenders: tenders,
      pagination: pagination,
      filter: req.query.filter || 'all',
      sort: req.query.sort || 'newest',
      stats: {
        totalTenders: totalTenders,
        activeTenders: totalActiveTenders,
        totalBids: totalBids
      },
      isAuthenticated: req.session.user ? true : false,
      isVendor: req.session.user?.roles?.includes('vendor') || false
    };
    
    // Render different views based on authentication status
    if (req.session.user && req.session.isAuthenticated) {
      // Authenticated users get the user tender page
      res.render('user/tenders', {
        ...renderData,
        user: req.session.user
      });
    } else {
      // Guest users get the guest tender page
      res.render('guest/tenders', renderData);
    }
  } catch (error) {
    console.error('Error in getAllTenders:', error);
    res.status(500).json({ error: 'Failed to load tenders: ' + error.message });
  }
};

// Get single tender
const getTenderById = async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id)
      .populate('createdBy', 'name email');
    
    if (!tender) {
      return res.render('error', { error: 'Tender not found' });
    }
    
    // Check if user has already bid on this tender
    let userBid = null;
    if (req.session.user) {
      userBid = await TenderBid.findOne({
        tenderId: tender._id,
        vendorId: req.session.user._id
      });
    }
    
    res.render('tender-details', {
      title: `${tender.title} - NexaBid`,
      page: 'tender-details',
      tender,
      userBid,
      isAuthenticated: req.session.user ? true : false,
      isVendor: req.session.user?.roles?.includes('vendor') || false
    });
  } catch (error) {
    res.render('error', { error: 'Failed to load tender details' });
  }
};

// Submit tender bid (GET)
const getSubmitTenderBid = async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    
    if (!tender) {
      return res.render('error', { error: 'Tender not found' });
    }
    
    // Check if user is a verified vendor
    if (!req.session.user.roles.includes('vendor')) {
      return res.render('error', { error: 'You must be a verified vendor to submit bids' });
    }
    
    // Check if tender is still accepting bids
    if (new Date() > new Date(tender.bidEndAt)) {
      return res.render('error', { error: 'Tender submission deadline has passed' });
    }
    
    res.render('tender-submission', {
      title: `Submit Bid - ${tender.title}`,
      page: 'tender-submission',
      tender
    });
  } catch (error) {
    res.render('error', { error: 'Failed to load tender submission page' });
  }
};

// Submit tender bid (POST)
const submitTenderBid = async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    
    if (!tender) {
      return res.status(404).json({ error: 'Tender not found' });
    }
    
    // Check if tender is still accepting bids
    if (new Date() > new Date(tender.bidEndAt)) {
      return res.status(400).json({ error: 'Tender submission deadline has passed' });
    }
    
    // Check if user has already submitted a bid
    const existingBid = await TenderBid.findOne({
      tenderId: tender._id,
      vendorId: req.session.user._id
    });
    
    if (existingBid) {
      return res.status(400).json({ error: 'You have already submitted a bid for this tender' });
    }
    
    const bidData = {
      tenderId: tender._id,
      vendorId: req.session.user._id,
      techForms: req.body.techForms,
      finForms: req.body.finForms,
      quotes: req.body.quotes,
      status: 'submitted',
      submittedAt: new Date()
    };
    
    const bid = await TenderBid.create(bidData);
    
    res.json({ success: true, bid });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit bid' });
  }
};

// Load more tenders (API endpoint)
const loadMoreTenders = async (req, res) => {
  try {
    // Get page from request body or query
    const page = req.body.page || req.query.page || 1;
    const limit = 6; // Items per page
    const skip = (page - 1) * limit;
    
    // Build filter object (same logic as getAllTenders)
    const filter = {};
    
    // Filter out expired tenders (only show active ones)
    const today = new Date();
    filter.bidEndAt = { $gte: today }; // only tenders whose deadline is today or later
    
    // Filter by status (show all tenders by default, or filter if specified)
    const status = req.body.status || req.query.status;
    if (status && status.trim() !== '' && status.toLowerCase() !== 'all') {
      filter.status = status;
    }
    
    // Filter by department
    const department = req.body.department || req.query.department;
    if (department && department.trim() !== '' && department.toLowerCase() !== 'all') {
      filter.dept = department;
    }
    
    // Filter by location
    const location = req.body.location || req.query.location;
    if (location && location.trim() !== '' && location.toLowerCase() !== 'all') {
      filter.location = location;
    }
    
    // Filter by category
    const category = req.body.category || req.query.category;
    if (category && category.trim() !== '' && category.toLowerCase() !== 'all') {
      filter.category = category;
    }
    
    // Search functionality
    const search = req.body.search || req.query.search;
    if (search && search.trim() !== '') {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { dept: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Sort options
    let sortOptions = {};
    const sort = req.body.sort || req.query.sort;
    switch (sort) {
      case 'oldest':
        sortOptions = { createdAt: 1 };
        break;
      case 'deadline':
        sortOptions = { bidEndAt: 1 };
        break;
      case 'title':
        sortOptions = { title: 1 };
        break;
      default:
        sortOptions = { createdAt: -1 }; // newest first
    }
    
    // Fetch tenders from database with pagination
    const tenders = await Tender.find(filter)
      .populate('createdBy', 'name email')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);
    
    // Get total count
    const totalTenders = await Tender.countDocuments(filter);
    const totalPages = Math.ceil(totalTenders / limit);
    
    // Pagination object
    const pagination = {
      currentPage: page,
      totalPages: totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
      nextPage: page < totalPages ? page + 1 : null,
      prevPage: page > 1 ? page - 1 : null,
      totalItems: totalTenders
    };
    
    res.json({
      success: true,
      tenders: tenders,
      pagination: pagination
    });
  } catch (error) {
    console.error('Error in loadMoreTenders:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to load more tenders: ' + error.message 
    });
  }
};

module.exports = {
  getAllTenders,
  getTenderById,
  getSubmitTenderBid,
  submitTenderBid,
  loadMoreTenders
};