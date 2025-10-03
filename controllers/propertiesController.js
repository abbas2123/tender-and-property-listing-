const Property = require('../models/Property');

// Get all properties - handles both authenticated and guest users
const getAllProperties = async (req, res) => {
  try {
    console.log('➡️ /properties route hit - URL:', req.originalUrl);
    console.log('➡️ req.query:', req.query);
    
    const filter = {};
    
    // Search Filter
    if (req.query.search && req.query.search.trim() !== '') {
      filter.$or = [
        { title: new RegExp(req.query.search, 'i') },
        { description: new RegExp(req.query.search, 'i') },
        { 'location.state': new RegExp(req.query.search, 'i') },
        { 'location.district': new RegExp(req.query.search, 'i') }
      ];
    }
    
    // Type Filter
    if (req.query.type && req.query.type !== "all") {
      filter.type = req.query.type;
    }
    
    // State Filter
    if (req.query.state && req.query.state !== "all") {
      filter["location.state"] = new RegExp(req.query.state, "i");
    }
    
    // Price Filter (updated to handle minPrice and maxPrice)
    if (req.query.minPrice || req.query.maxPrice) {
      filter.basePrice = {};
      if (req.query.minPrice) filter.basePrice.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) filter.basePrice.$lte = Number(req.query.maxPrice);
    }
    
    // Status Filter
    if (req.query.status && req.query.status !== "all") {
      filter.status = req.query.status;
    }
    
    // Bedrooms Filter
    if (req.query.bedrooms && req.query.bedrooms !== "all") {
      if (req.query.bedrooms === "5+") {
        filter.bedrooms = { $gte: 5 };
      } else {
        filter.bedrooms = parseInt(req.query.bedrooms);
      }
    }
    
    console.log('🔍 Final Mongo filter:', JSON.stringify(filter));
    
    // Sort options
    let sortOptions = {};
    switch (req.query.sort) {
      case 'oldest':
        sortOptions = { createdAt: 1 };
        break;
      case 'price-low':
        sortOptions = { basePrice: 1 };
        break;
      case 'price-high':
        sortOptions = { basePrice: -1 };
        break;
      case 'title':
        sortOptions = { title: 1 };
        break;
      default:
        sortOptions = { createdAt: -1 }; // newest first
    }
    
    const properties = await Property.find(filter)
      .populate('sellerId', 'name email')
      .sort(sortOptions)
      .limit(20);
    
    console.log('📊 Found properties:', properties.length);
    
    // Get total count for pagination
    const totalProperties = await Property.countDocuments(filter);
    
    // Get statistics
    const totalListedProperties = await Property.countDocuments({ status: 'listed' });
    const totalSoldProperties = await Property.countDocuments({ status: 'sold' });
    
    // Pagination object
    const pagination = {
      currentPage: 1,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
      nextPage: null,
      prevPage: null,
      totalItems: totalProperties
    };
    
    const renderData = {
      title: 'Properties - NexaBid',
      page: 'properties',
      properties: properties,
      pagination: pagination,
      filter: req.query.filter || 'all',
      sort: req.query.sort || 'newest',
      query: req.query, // Pass query parameters to view
      stats: {
        totalProperties: totalProperties,
        listedProperties: totalListedProperties,
        soldProperties: totalSoldProperties
      },
      isAuthenticated: req.session.user ? true : false,
      isVendor: req.session.user?.roles?.includes('vendor') || false
    };
    
    // Check if user is authenticated and render appropriate view
    const isAuthenticated = req.session.user && req.session.isAuthenticated;
    
    if (isAuthenticated) {
      res.render('user/properties', {
        ...renderData,
        user: req.session.user
      });
    } else {
      res.render('guest/properties', renderData);
    }
  } catch (err) {
    console.error("❌ Error fetching properties:", err);
    res.status(500).json({ error: 'Failed to load properties: ' + err.message });
  }
};

// Get single property
const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('sellerId', 'name email phone');
    
    if (!property) {
      return res.render('error', { error: 'Property not found' });
    }
    
    res.render('property-details', {
      title: `${property.title} - NexaBid`,
      page: 'property-details',
      property,
      isAuthenticated: req.session.user ? true : false,
      isVendor: req.session.user?.roles?.includes('vendor') || false
    });
  } catch (error) {
    res.render('error', { error: 'Failed to load property details' });
  }
};

// Load more properties (API endpoint)
const loadMoreProperties = async (req, res) => {
  try {
    // Get page from request body or query
    const page = req.body.page || req.query.page || 1;
    const limit = 6; // Items per page
    const skip = (page - 1) * limit;
    
    // Build filter object (same logic as getAllProperties)
    const filter = {};
    
    // Search Filter
    const search = req.body.search || req.query.search;
    if (search && search.trim() !== '') {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { 'location.state': new RegExp(search, 'i') },
        { 'location.district': new RegExp(search, 'i') }
      ];
    }
    
    // Type Filter
    const type = req.body.type || req.query.type;
    if (type && type !== 'all') {
      filter.type = type;
    }
    
    // Location Filter
    const location = req.body.location || req.query.location;
    if (location && location !== 'all') {
      filter['location.state'] = new RegExp(location, 'i');
    }
    
    // Price Filter
    const price = req.body.price || req.query.price;
    if (price && price !== 'all') {
      const [min, max] = price.split('-').map(Number);
      filter.basePrice = { $gte: min, $lte: max };
    }
    
    // Status Filter
    const status = req.body.status || req.query.status;
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    // Bedrooms Filter
    const bedrooms = req.body.bedrooms || req.query.bedrooms;
    if (bedrooms && bedrooms !== 'all') {
      if (bedrooms === '5+') {
        filter.bedrooms = { $gte: 5 };
      } else {
        filter.bedrooms = parseInt(bedrooms);
      }
    }
    
    // Sort options
    let sortOptions = {};
    switch (req.query.sort) {
      case 'price-low':
        sortOptions = { basePrice: 1 };
        break;
      case 'price-high':
        sortOptions = { basePrice: -1 };
        break;
      case 'newest':
        sortOptions = { createdAt: -1 };
        break;
      case 'oldest':
        sortOptions = { createdAt: 1 };
        break;
      default:
        sortOptions = { createdAt: -1 }; // newest first
    }
    
    // Fetch properties from database with pagination
    const properties = await Property.find(filter)
      .populate('sellerId', 'name email')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);
    
    // Get total count
    const totalProperties = await Property.countDocuments(filter);
    const totalPages = Math.ceil(totalProperties / limit);
    
    // Pagination object
    const pagination = {
      currentPage: page,
      totalPages: totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
      nextPage: page < totalPages ? page + 1 : null,
      prevPage: page > 1 ? page - 1 : null,
      totalItems: totalProperties
    };
    
    res.json({
      success: true,
      properties: properties,
      pagination: pagination
    });
  } catch (error) {
    console.error('Error in loadMoreProperties:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to load more properties: ' + error.message 
    });
  }
};


module.exports = {
  getAllProperties,
  getPropertyById,
  loadMoreProperties
};