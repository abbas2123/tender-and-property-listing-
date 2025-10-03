const getFeaturedContent = async () => {
  try {
    const Property = require('../models/Property');
    const Tender = require('../models/Tender');
    
    // Get featured properties (recently listed, active status)
    const featuredProperties = await Property.find({ 
      status: 'listed' 
    })
      .populate('sellerId', 'name')
      .sort({ createdAt: -1, _id: -1 })
      .limit(3)
      .lean();

    // Get active tenders (published status, not yet closed)
    const activeTenders = await Tender.find({ 
      status: 'published',
      bidEndAt: { $gt: new Date() }
    })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1, _id: -1 })
      .limit(3)
      .lean();

    return { featuredProperties, activeTenders };
  } catch (error) {
    throw error;
  }
};

// Get filtered properties
const getFilteredProperties = async (filters) => {
  try {
    const Property = require('../models/Property');
    
    // Build query object
    const query = { status: 'listed' };
    
    if (filters.type) {
      query.type = filters.type;
    }
    if (filters.state) {
      query['location.state'] = new RegExp(filters.state, 'i');
    }
    if (filters.district) {
      query['location.district'] = new RegExp(filters.district, 'i');
    }
    if (filters.minPrice) {
      query.basePrice = { $gte: parseInt(filters.minPrice) };
    }
    if (filters.maxPrice) {
      query.basePrice = { ...query.basePrice, $lte: parseInt(filters.maxPrice) };
    }
    if (filters.search) {
      query.$or = [
        { title: new RegExp(filters.search, 'i') },
        { description: new RegExp(filters.search, 'i') }
      ];
    }

    const page = parseInt(filters.page) || 1;
    const limit = 20;
    const skip = (page - 1) * limit;
    
    const [properties, totalCount] = await Promise.all([
      Property.find(query)
        .populate('sellerId', 'name')
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Property.countDocuments(query)
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    return { 
      properties, 
      pagination: {
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
        nextPage: page + 1,
        prevPage: page - 1
      }
    };
  } catch (error) {
    throw error;
  }
};

// Get filtered tenders
const getFilteredTenders = async (filters) => {
  try {
    const Tender = require('../models/Tender');
    
    // Build query object
    const query = { 
      status: 'published',
      bidEndAt: { $gt: new Date() } // Only active tenders
    };
    
    if (filters.dept) {
      query.dept = new RegExp(filters.dept, 'i');
    }
    if (filters.category) {
      query.category = new RegExp(filters.category, 'i');
    }
    if (filters.type) {
      query.type = filters.type;
    }
    if (filters.search) {
      query.$or = [
        { title: new RegExp(filters.search, 'i') },
        { dept: new RegExp(filters.search, 'i') }
      ];
    }

    const page = parseInt(filters.page) || 1;
    const limit = 20;
    const skip = (page - 1) * limit;
    
    const [tenders, totalCount] = await Promise.all([
      Tender.find(query)
        .populate('createdBy', 'name')
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Tender.countDocuments(query)
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);

    return { 
      tenders, 
      pagination: {
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
        nextPage: page + 1,
        prevPage: page - 1
      }
    };
  } catch (error) {
    throw error;
  }
};

// Search content (properties and tenders)
const searchContent = async (q) => {
  try {
    const Property = require('../models/Property');
    const Tender = require('../models/Tender');
    
    const searchRegex = new RegExp(q, 'i');
    
    const [properties, tenders] = await Promise.all([
      Property.find({
        status: 'listed',
        $or: [
          { title: searchRegex },
          { description: searchRegex }
        ]
      })
        .populate('sellerId', 'name')
        .sort({ createdAt: -1, _id: -1 })
        .limit(5)
        .lean(),
      Tender.find({
        status: 'published',
        bidEndAt: { $gt: new Date() },
        $or: [
          { title: searchRegex },
          { dept: searchRegex }
        ]
      })
        .populate('createdBy', 'name')
        .sort({ createdAt: -1, _id: -1 })
        .limit(5)
        .lean()
    ]);

    return { properties, tenders };
  } catch (error) {
    throw error;
  }
};

// Handle contact form submission
const handleContactForm = async (formData, req) => {
  try {
    const { name, email, subject, message } = formData;
    
    // Basic validation
    if (!name || !email || !subject || !message) {
      throw new Error('All fields are required');
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }

    // Save to database
    const ContactMessage = require('../models/ContactMessage');
    const contactMessage = new ContactMessage({
      name,
      email,
      subject,
      message,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent')
    });
    
    await contactMessage.save();
    console.log('💾 Contact message saved to database with ID:', contactMessage._id);

    // Send email using email service
    const emailService = require('../services/emailService');
    const emailServiceInstance = new emailService();
    
    // Create email content
    const emailSubject = `Contact Form: ${subject}`;
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #1E293B; color: #FFFFFF;">
        <div style="background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); padding: 2rem; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 2rem; font-weight: 700;">New Contact Form Submission</h1>
        </div>
        <div style="padding: 2rem;">
          <h2 style="color: #3B82F6; margin-bottom: 1rem;">Contact Details</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <div style="background-color: #334155; padding: 1.5rem; border-radius: 8px; margin: 1rem 0;">
            <h3 style="color: #3B82F6; margin-top: 0;">Message:</h3>
            <p style="white-space: pre-wrap; margin: 0;">${message}</p>
          </div>
          <div style="background-color: #0F172A; padding: 1rem; border-radius: 8px; margin-top: 2rem;">
            <p style="margin: 0; color: #94A3B8; font-size: 0.9rem;">
              This message was sent from the NexaBid contact form on ${new Date().toLocaleString()}.
            </p>
            <p style="margin: 0; color: #94A3B8; font-size: 0.9rem;">
              Message ID: ${contactMessage._id}
            </p>
          </div>
        </div>
      </div>
    `;
    
    // Send email to admin
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@nexabid.com';
    const emailResult = await emailServiceInstance.sendEmail(adminEmail, emailSubject, emailHtml);
    
    if (!emailResult.success) {
      console.error('Email sending failed:', emailResult.error);
      // Still return success to user, but log the error
    }
    
    return { 
      success: true, 
      message: 'Your message has been sent successfully! We will get back to you soon.' 
    };
  } catch (error) {
    throw error;
  }
};

const getGuestPageData = async (pageType) => {
  try {
    return {
      pageType,
      timestamp: new Date(),
      isGuest: true
    };
  } catch (error) {
    throw error;
  }
};






// Get search results
const getSearchResults = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.render('guest/search', {
        title: 'Search - NexaBid',
        page: 'search',
        query: '',
        results: { properties: [], tenders: [] },
        isAuthenticated: req.session.user ? true : false,
        isGuest: true
      });
    }

    const results = await searchContent(q);

    res.render('guest/search', {
      title: `Search Results for "${q}" - NexaBid`,
      page: 'search',
      results,
      isAuthenticated: req.session.user ? true : false,
      isGuest: true
    });
  } catch (error) {
    res.render('error', {
      error: 'Search failed',
      isGuest: true
    });
  }
};

const getHomepage = async (req, res) => {
  try {
    const { featuredProperties, activeTenders } = await getFeaturedContent();

    res.render('guest/index', {
      title: 'NexaBid - India\'s Premier Verified Marketplace',
      page: 'home',
      featuredProperties,
      activeTenders,
      isGuest: true
    });
  } catch (error) {
    res.render('error', { 
      error: 'Failed to load homepage',
      isGuest: true 
    });
  }
};

const getPropertiesPage = async (req, res) => {
  try {
    // Use mock data for guest properties page
    const mockProperties = [
      {
        _id: '1',
        title: 'Commercial Land in Delhi',
        description: 'Prime commercial land in business district with excellent connectivity and high ROI potential.',
        type: 'land',
        basePrice: 50000000, // ₹500L
        location: {
          district: 'Delhi',
          state: 'Delhi'
        },
        status: 'listed',
        availability: 'available',
        media: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80']
      },
      {
        _id: '2',
        title: 'Villa in Bangalore',
        description: 'Spacious 4BHK villa with garden and parking in prime location with modern amenities.',
        type: 'house',
        basePrice: 15000000, // ₹150L
        location: {
          district: 'Bangalore',
          state: 'Karnataka'
        },
        status: 'listed',
        availability: 'available',
        media: ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80']
      },
      {
        _id: '3',
        title: 'Luxury Apartment in Mumbai',
        description: 'Beautiful 3BHK apartment with modern amenities in prime location with sea view.',
        type: 'apartment',
        basePrice: 25000000, // ₹250L
        location: {
          district: 'Mumbai',
          state: 'Maharashtra'
        },
        status: 'listed',
        availability: 'available',
        media: ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80']
      }
    ];
    
    const filters = req.query;
    const properties = mockProperties;
    const pagination = { currentPage: 1, totalPages: 1, hasNext: false, hasPrev: false };
    
    // Mock statistics
    const totalProperties = mockProperties.length;
    const availableProperties = mockProperties.length;

    const renderData = {
      title: 'Available Properties - NexaBid',
      page: 'properties',
      properties,
      filters,
      pagination,
      stats: {
        totalProperties: totalProperties || 0,
        availableProperties: availableProperties || 0
      },
      isGuest: true
    };
    
    res.render('guest/properties', renderData);
  } catch (error) {
    res.render('error', { 
      error: 'Failed to load properties',
      isGuest: true 
    });
  }
};

const getTendersPage = async (req, res) => {
  try {
    // Get real data from database
    const Tender = require('../models/Tender');
    const TenderBid = require('../models/TenderBid');
    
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
    const totalBids = 0; // Set to 0 for now to avoid TenderBid issues
    
    const totalPages = Math.ceil(totalTenders / limit);
    
    const renderData = {
      title: 'Browse Tenders - NexaBid',
      page: 'tenders',
      tenders,
      filters: {},
      pagination: {
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
        nextPage: page + 1,
        prevPage: page - 1
      },
      stats: {
        totalTenders,
        activeTenders,
        totalBids
      },
      isGuest: true
    };
    
    res.render('guest/tenders', renderData);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load tenders page: ' + error.message });
  }
};

const loadMoreTenders = async (req, res) => {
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

const getAboutPage = (req, res) => {
  res.render('guest/about', {
    title: 'About Us - NexaBid',
    page: 'about',
    isGuest: true
  });
};

const getContactPage = (req, res) => {
  res.render('guest/contact', {
    title: 'Contact Us - NexaBid',
    page: 'contact',
    isGuest: true
  });
};

const getPrivacyPolicyPage = (req, res) => {
  res.render('guest/privacy-policy', {
    title: 'Privacy Policy - NexaBid',
    page: 'privacy-policy',
    isGuest: true
  });
};

const getTermsPage = (req, res) => {
  res.render('guest/terms', {
    title: 'Terms of Service - NexaBid',
    page: 'terms',
    isGuest: true
  });
};


// Handle contact form submission
const handleContactFormSubmission = async (req, res) => {
  try {
    // Log the received data
    console.log('📧 Contact Form Submission Received:');
    console.log('Name:', req.body.name);
    console.log('Email:', req.body.email);
    console.log('Subject:', req.body.subject);
    console.log('Message:', req.body.message);
    console.log('Timestamp:', new Date().toLocaleString());
    console.log('---');
    
    const result = await handleContactForm(req.body, req);
    res.json(result);
  } catch (error) {
    console.error('❌ Contact Form Error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to send message. Please try again.' 
    });
  }
};

module.exports = {
  getFeaturedContent,
  getFilteredProperties,
  getFilteredTenders,
  searchContent,
  handleContactForm,
  getGuestPageData,
  getSearchResults,
  getHomepage,
  getPropertiesPage,
  getTendersPage,
  loadMoreTenders,
  getAboutPage,
  getContactPage,
  getPrivacyPolicyPage,
  getTermsPage,
  handleContactFormSubmission
};