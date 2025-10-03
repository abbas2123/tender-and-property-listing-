const User = require('../models/User');
const Tender = require('../models/Tender');
const Property = require('../models/Property');
const bcrypt = require('bcryptjs');

// ===========================================
// ADMIN LOGIN (GET/POST)
// ===========================================

// Get admin login page
const getAdminLoginPage = (req, res) => {
  try {
    res.render('admin/admin-login', {
      title: 'Admin Login - NexaBid',
      page: 'admin-login',
      isGuest: true
    });
  } catch (error) {
    res.status(500).render('error', {
      title: 'Error - NexaBid',
      message: 'An error occurred while loading the admin login page.',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// Handle admin login
const handleAdminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    // Check if user has admin role
    if (!user.roles || !user.roles.includes('admin')) {
      return res.status(403).json({
        message: 'Admin access required'
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    // Check account status
    if (user.status !== 'active') {
      return res.status(403).json({
        message: 'Account is blocked. Please contact support.'
      });
    }

            // Regenerate session to clear any existing session (user session) before setting admin session
            req.session.regenerate((err) => {
              if (err) {
                return res.status(500).json({
                  message: 'Session error. Please try again.'
                });
              }
              
              // Create fresh admin session
              req.session.user = user.getPublicProfile();
              req.session.isAuthenticated = true;
              req.session.isAdmin = true; // Add admin flag
              req.session.userRole = 'admin'; // Add role flag

              // Save session explicitly
              req.session.save((err) => {
                if (err) {
                  return res.status(500).json({
                    message: 'Session error. Please try again.'
                  });
                }
                

                res.json({
                  message: 'Admin login successful',
                  user: user.getPublicProfile(),
                  redirect: '/admin/dashboard'
                });
              });
            });

  } catch (error) {
    res.status(500).json({
      message: 'Admin login failed. Please try again.'
    });
  }
};

// ===========================================
// ADMIN PAGES (GET)
// ===========================================

// Get admin dashboard page
const getDashboard = (req, res) => {
  try {
    res.render('admin/dashboard', {
      title: 'Admin Dashboard - NexaBid',
      page: 'dashboard',
      user: req.session.user
    });
  } catch (error) {
    res.status(500).render('error', {
      title: 'Error - NexaBid',
      message: 'An error occurred while loading the admin dashboard.',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// Get admin users page
const getUsers = (req, res) => {
  try {
    res.render('admin/users', {
      title: 'User Management - NexaBid Admin',
      page: 'users',
      user: req.session.user
    });
  } catch (error) {
    res.status(500).render('error', {
      title: 'Error - NexaBid',
      message: 'An error occurred while loading the users page.',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// Get admin tenders page
const getTenders = (req, res) => {
  try {
    res.render('admin/tenders', {
      title: 'Tender Management - NexaBid Admin',
      page: 'tenders',
      user: req.session.user
    });
  } catch (error) {
    res.status(500).render('error', {
      title: 'Error - NexaBid',
      message: 'An error occurred while loading the tenders page.',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// Get admin properties page
const getProperties = (req, res) => {
  try {
    res.render('admin/properties', {
      title: 'Property Management - NexaBid Admin',
      page: 'properties',
      user: req.session.user
    });
  } catch (error) {
    res.status(500).render('error', {
      title: 'Error - NexaBid',
      message: 'An error occurred while loading the properties page.',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// Get admin verification page
const getVerification = (req, res) => {
  try {
    res.render('admin/verification', {
      title: 'Verification Center - NexaBid Admin',
      page: 'verification',
      user: req.session.user
    });
  } catch (error) {
    res.status(500).render('error', {
      title: 'Error - NexaBid',
      message: 'An error occurred while loading the verification page.',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// Get admin reports page
const getReports = (req, res) => {
  try {
    res.render('admin/reports', {
      title: 'Reports & Analytics - NexaBid Admin',
      page: 'reports',
      user: req.session.user
    });
  } catch (error) {
    res.status(500).render('error', {
      title: 'Error - NexaBid',
      message: 'An error occurred while loading the reports page.',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// ===========================================
// ADMIN APIS (GET)
// ===========================================

// Get dashboard data
const getDashboardData = async (req, res) => {
  try {
    // Get statistics
    const totalUsers = await User.countDocuments();
    const verifiedVendors = await User.countDocuments({ vendorVerified: true });
    const pendingVerifications = await User.countDocuments({ 
      vendorVerificationProgress: { $exists: true },
      vendorVerified: false 
    });
    
    // Get real statistics from database
    const Property = require('../models/Property');
    const Tender = require('../models/Tender');
    const Transaction = require('../models/Transaction');
    
    // Get current month revenue
    const currentMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const currentMonthRevenue = await Transaction.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: currentMonthStart }
        }
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    // Get previous month revenue for growth calculation
    const previousMonthStart = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
    const previousMonthEnd = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const previousMonthRevenue = await Transaction.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: previousMonthStart, $lt: previousMonthEnd }
        }
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const currentRevenue = currentMonthRevenue.length > 0 ? currentMonthRevenue[0].total : 0;
    const previousRevenue = previousMonthRevenue.length > 0 ? previousMonthRevenue[0].total : 0;
    const revenueGrowth = previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue * 100).toFixed(1) : 0;
    
    // Get real counts
    const activeTenders = await Tender.countDocuments({ status: { $in: ['published', 'draft'] } });
    const listedProperties = await Property.countDocuments({ status: 'listed' });
    
    // Calculate success rate (simplified)
    const totalTransactions = await Transaction.countDocuments();
    const completedTransactions = await Transaction.countDocuments({ status: 'completed' });
    const successRate = totalTransactions > 0 ? Math.round((completedTransactions / totalTransactions) * 100) : 0;
    
    const stats = {
      vendorApps: Math.floor(pendingVerifications * 0.6),
      properties: Math.floor(pendingVerifications * 0.4),
      monthlyRevenue: `₹${(currentRevenue / 100000).toFixed(2)}L`,
      revenueGrowth: `+${revenueGrowth}%`,
      successRate: `${successRate}%`,
      monthlyRevenueStat: `₹${(currentRevenue / 100000).toFixed(2)}L`
    };
    
    res.json({
      stats
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to load dashboard data'
    });
  }
};

// Get users data
const getUsersData = async (req, res) => {
  try {
    const users = await User.find({}, 'name email phone roles status vendorVerified licenseExpiry vendorVerificationProgress')
      .sort({ createdAt: -1 })
      .limit(50);
    
    const formattedUsers = users.map(user => ({
      id: user._id.toString(), // Send full ObjectId
      shortId: user._id.toString().slice(-6).toUpperCase(), // Keep short ID for display
      name: user.name || 'N/A',
      email: user.email,
      phone: user.phone || 'N/A',
      role: user.roles && user.roles.length > 0 ? user.roles[0] : 'user',
      roles: user.roles || ['user'],
      status: user.status || 'active',
      verified: user.vendorVerified || false,
      licenseExpiry: user.licenseExpiry || null,
      businessName: user.vendorVerificationProgress?.businessName || 'N/A',
      createdAt: user.createdAt
    }));
    
    
    res.json({
      users: formattedUsers
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to load users data'
    });
  }
};

// Get tenders data
const getTendersData = async (req, res) => {
  try {
    const Tender = require('../models/Tender');
    const TenderBid = require('../models/TenderBid');
    
    // Fetch all tenders with bid counts
    const tenders = await Tender.find({})
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    
    // Get bid counts for each tender
    const tendersWithBidCounts = await Promise.all(
      tenders.map(async (tender) => {
        const bidCount = await TenderBid.countDocuments({ 
          tenderId: tender._id,
          status: { $in: ['submitted', 'qualified', 'awarded'] }
        });
        
        return {
          id: tender._id.toString().slice(-6).toUpperCase(),
          title: tender.title,
          description: tender.dept,
          budget: `₹${(tender.emdAmount / 10000000).toFixed(1)}Cr`,
          closingDate: tender.bidEndAt.toISOString().split('T')[0],
          status: tender.status,
          createdBy: tender.createdBy?.name || 'Unknown',
          createdAt: tender.createdAt
        };
      })
    );
    
    res.json({
      tenders: tendersWithBidCounts
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to load tenders data'
    });
  }
};

// Get properties data
const getPropertiesData = async (req, res) => {
  try {
    const Property = require('../models/Property');
    const PropertyBid = require('../models/PropertyBid');
    
    // Fetch all properties with bid counts
    const properties = await Property.find({})
      .populate('sellerId', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();
    
    // Get bid counts for each property
    const propertiesWithBidCounts = await Promise.all(
      properties.map(async (property) => {
        const bidCount = await PropertyBid.countDocuments({ 
          propertyId: property._id,
          status: { $in: ['submitted', 'qualified', 'awarded'] }
        });
        
        return {
          id: property._id.toString().slice(-6).toUpperCase(),
          title: property.title,
          location: `${property.location.district}, ${property.location.state}`,
          area: `${property.type} property`,
          type: property.type.charAt(0).toUpperCase() + property.type.slice(1),
          price: `₹${(property.basePrice / 100000).toFixed(1)}L`,
          ownerName: property.sellerId?.name || 'Unknown',
          ownerPhone: property.sellerId?.phone || 'N/A',
          status: property.status,
          createdAt: property.createdAt
        };
      })
    );
    
    res.json({
      properties: propertiesWithBidCounts
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to load properties data'
    });
  }
};

// Get verification data
const getVerificationData = async (req, res) => {
  try {
    const Property = require('../models/Property');
    
    // Get pending vendor verifications
    const pendingVendors = await User.find({
      vendorVerificationProgress: { $exists: true },
      vendorVerified: false
    }, 'name email vendorVerificationProgress createdAt')
      .sort({ createdAt: -1 });
    
    // Get pending property verifications
    const pendingProperties = await Property.find({
      status: 'listed'
    })
      .populate('sellerId', 'name email')
      .sort({ createdAt: -1 });
    
    const verifications = [
      // Vendor verifications
      ...pendingVendors.map(vendor => ({
        id: vendor._id.toString().slice(-6).toUpperCase(),
        type: 'vendor',
        businessName: vendor.vendorVerificationProgress?.businessName || 'N/A',
        email: vendor.email,
        gstNumber: vendor.vendorVerificationProgress?.gstNumber || 'N/A',
        status: 'new',
        submittedDate: vendor.vendorVerificationProgress?.lastUpdated || vendor.createdAt.toISOString().split('T')[0]
      })),
      // Property verifications
      ...pendingProperties.map(property => ({
        id: property._id.toString().slice(-6).toUpperCase(),
        type: 'property',
        title: property.title,
        location: `${property.location.district}, ${property.location.state}`,
        ownerName: property.sellerId?.name || 'Unknown',
        status: 'pending',
        submittedDate: property.createdAt.toISOString().split('T')[0]
      }))
    ];
    
    res.json({
      verifications
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to load verification data'
    });
  }
};

// Get reports data
const getReportsData = async (req, res) => {
  try {
    const Property = require('../models/Property');
    const Tender = require('../models/Tender');
    const Transaction = require('../models/Transaction');
    
    // Get current month revenue
    const currentMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const currentMonthRevenue = await Transaction.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: currentMonthStart }
        }
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    // Get previous month revenue for growth calculation
    const previousMonthStart = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
    const previousMonthEnd = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const previousMonthRevenue = await Transaction.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: previousMonthStart, $lt: previousMonthEnd }
        }
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const currentRevenue = currentMonthRevenue.length > 0 ? currentMonthRevenue[0].total : 0;
    const previousRevenue = previousMonthRevenue.length > 0 ? previousMonthRevenue[0].total : 0;
    const revenueGrowth = previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue * 100).toFixed(1) : 0;
    
    // Get counts
    const activeTenders = await Tender.countDocuments({ status: { $in: ['published', 'draft'] } });
    const verifiedVendors = await User.countDocuments({ vendorVerified: true });
    const propertyListings = await Property.countDocuments({ status: 'listed' });
    
    // Calculate success rate (simplified)
    const totalTransactions = await Transaction.countDocuments();
    const completedTransactions = await Transaction.countDocuments({ status: 'completed' });
    const overallSuccessRate = totalTransactions > 0 ? Math.round((completedTransactions / totalTransactions) * 100) : 0;
    
    const reportsData = {
      monthlyRevenue: `₹${(currentRevenue / 100000).toFixed(2)}L`,
      revenueGrowth: `+${revenueGrowth}%`,
      activeTenders,
      verifiedVendors,
      propertyListings,
      overallSuccessRate,
      vendorProcessingTime: 3, // This would need to be calculated from actual processing times
      propertyProcessingTime: 2, // This would need to be calculated from actual processing times
      averageProcessingTime: 2.5 // This would need to be calculated from actual processing times
    };
    
    res.json({
      data: reportsData
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to load reports data'
    });
  }
};

// ===========================================
// USER MANAGEMENT APIS
// ===========================================

// Create new user
const createUser = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, role, password, confirmPassword } = req.body;
    
    // Validate required fields
    if (!firstName || !lastName || !email || !role || !password) {
      return res.status(400).json({
        message: 'Please fill in all required fields'
      });
    }
    
    // Validate password match
    if (password !== confirmPassword) {
      return res.status(400).json({
        message: 'Passwords do not match'
      });
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: 'User with this email already exists'
      });
    }
    
    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    
    // Create user
    const user = new User({
      name: `${firstName} ${lastName}`,
      email,
      phone: phone || null,
      passwordHash,
      status: 'active',
      emailVerified: true // Admin created users are pre-verified
    });
    
    await user.save();
    
    res.json({
      message: 'User created successfully',
      user: {
        id: user._id.toString().slice(-6).toUpperCase(),
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to create user'
    });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }
    
    // Get user activity statistics
    const Property = require('../models/Property');
    const PropertyBid = require('../models/PropertyBid');
    const TenderBid = require('../models/TenderBid');
    const Transaction = require('../models/Transaction');
    
    const [propertiesListed, bidsPlaced, tenderBids, totalTransactions] = await Promise.all([
      Property.countDocuments({ sellerId: user._id }),
      PropertyBid.countDocuments({ bidderId: user._id }),
      TenderBid.countDocuments({ bidderId: user._id }),
      Transaction.countDocuments({ userId: user._id })
    ]);
    
    res.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        firstName: user.name?.split(' ')[0] || '',
        lastName: user.name?.split(' ').slice(1).join(' ') || '',
        email: user.email,
        phone: user.phone || '',
        role: user.roles && user.roles.length > 0 ? user.roles[0] : 'user',
        roles: user.roles || ['user'],
        status: user.status || 'active',
        verified: user.vendorVerified || false,
        emailVerified: user.emailVerified || false,
        kycStatus: user.kycStatus || 'none',
        profileComplete: user.profileComplete || false,
        vendorVerified: user.vendorVerified || false,
        businessName: user.vendorVerificationProgress?.businessName || null,
        licenseExpiry: user.licenseExpiry || null,
        vendorVerificationProgress: user.vendorVerificationProgress || null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        // Activity statistics
        propertiesListed,
        bidsPlaced,
        tenderBids,
        totalTransactions
      }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to get user data'
    });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { firstName, lastName, email, phone, role, status } = req.body;
    
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }
    
    const userData = {
      name: user.name,
      email: user.email,
      phone: user.phone,
      roles: user.roles,
      status: user.status
    };
    
    // Update user fields
    user.name = `${firstName} ${lastName}`.trim();
    user.email = email;
    user.phone = phone || null;
    
    // Handle roles array properly
    if (role) {
      user.roles = [role]; // Set as array
    }
    
    user.status = status;
    
    await user.save();
    
    res.json({
      message: 'User updated successfully',
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        roles: user.roles,
        status: user.status
      }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to update user: ' + error.message
    });
  }
};

// Block user
const blockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }
    
    user.status = 'blocked';
    await user.save();
    
    res.json({
      message: 'User blocked successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to block user'
    });
  }
};

// Unblock user
const unblockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }
    
    user.status = 'active';
    await user.save();
    
    res.json({
      message: 'User unblocked successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to unblock user'
    });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }
    
    await User.findByIdAndDelete(userId);
    
    res.json({
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to delete user'
    });
  }
};

// ===========================================
// TENDER MANAGEMENT APIS
// ===========================================

// Create tender
const createTender = async (req, res) => {
  try {
    const { title, description, budget, closingDate, startDate, endDate, category, location, requirements, status } = req.body;
    
    // Validate required fields
    if (!title || !description || !budget || !closingDate) {
      return res.status(400).json({
        message: 'Please fill in all required fields'
      });
    }
    
    // Create tender in database
    const Tender = require('../models/Tender');
    
            const tenderData = {
              title,
              category,
              emdAmount: parseFloat(budget) || 0,
              docFee: 1000, // Default document fee
              publishAt: new Date(startDate || new Date()),
              bidStartAt: new Date(startDate || new Date()),
              bidEndAt: new Date(closingDate),
              status: status || 'draft', // Use 'draft' instead of 'active'
              createdBy: req.session.user._id
            };
    
    const tender = await Tender.create(tenderData);
    
    res.json({
      message: 'Tender created successfully',
      tender: {
        id: tender._id.toString().slice(-6).toUpperCase(),
        title: tender.title,
        description: tender.dept,
        budget: tender.emdAmount,
        closingDate: tender.bidEndAt.toISOString().split('T')[0],
        startDate: tender.bidStartAt.toISOString().split('T')[0],
        endDate: tender.bidEndAt.toISOString().split('T')[0],
        category: tender.category,
        location: location || 'N/A',
        requirements: requirements || 'N/A',
        status: tender.status
      }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to create tender'
    });
  }
};

// Get tender by ID
const getTenderById = async (req, res) => {
  try {
    const { tenderId } = req.params;
    
    // Mock data - in production, you'd fetch from Tender model
    const tender = {
      title: 'Sample Tender',
      description: 'Sample tender description',
      budget: '10.0Cr',
      closingDate: '2025-02-15T23:59:59',
      startDate: '2025-03-01',
      endDate: '2025-12-31',
      category: 'construction',
      location: 'Mumbai',
      requirements: 'Sample requirements',
      status: 'draft'
    };
    
    res.json({
      tender
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to get tender data'
    });
  }
};

// Update tender
const updateTender = async (req, res) => {
  try {
    const { tenderId } = req.params;
    const updateData = req.body;
    
    // Mock update - in production, you'd update Tender model
    res.json({
      message: 'Tender updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to update tender'
    });
  }
};

// Delete tender
const deleteTender = async (req, res) => {
  try {
    const { tenderId } = req.params;
    
    // Mock deletion - in production, you'd delete from Tender model
    res.json({
      message: 'Tender deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to delete tender'
    });
  }
};

// Publish tender
const publishTender = async (req, res) => {
  try {
    const { tenderId } = req.params;
    
    // Update tender status to published
    const Tender = require('../models/Tender');
    
    const tender = await Tender.findByIdAndUpdate(
      tenderId,
      { 
        status: 'published',
        publishAt: new Date()
      },
      { new: true }
    );
    
    if (!tender) {
      return res.status(404).json({
        message: 'Tender not found'
      });
    }
    
    res.json({
      message: 'Tender published successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to publish tender'
    });
  }
};

// Close tender
const closeTender = async (req, res) => {
  try {
    const { tenderId } = req.params;
    
    // Update tender status to closed
    const Tender = require('../models/Tender');
    
    const tender = await Tender.findByIdAndUpdate(
      tenderId,
      { status: 'closed' },
      { new: true }
    );
    
    if (!tender) {
      return res.status(404).json({
        message: 'Tender not found'
      });
    }
    
    res.json({
      message: 'Tender closed successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to close tender'
    });
  }
};

// ===========================================
// PROPERTY MANAGEMENT APIS
// ===========================================

// Create property
const createProperty = async (req, res) => {
  try {
    const propertyData = req.body;
    
    // Validate required fields
    if (!propertyData.title || !propertyData.description || !propertyData.type || !propertyData.price) {
      return res.status(400).json({
        message: 'Please fill in all required fields'
      });
    }
    
    // Create property in database
    const Property = require('../models/Property');
    
    const property = await Property.create({
      ...propertyData,
      sellerId: req.session.user._id,
      status: 'pending_verification'
    });
    
    res.json({
      message: 'Property created successfully',
      property: {
        id: property._id.toString().slice(-6).toUpperCase(),
        title: property.title,
        description: property.description,
        type: property.type,
        basePrice: property.basePrice,
        location: property.location,
        status: property.status
      }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to create property'
    });
  }
};

// Get property by ID
const getPropertyById = async (req, res) => {
  try {
    const { propertyId } = req.params;
    
    // Mock data - in production, you'd fetch from Property model
    const property = {
      title: 'Sample Property',
      description: 'Sample property description',
      type: 'residential',
      price: '50.0L',
      area: '1000',
      bedrooms: '3',
      bathrooms: '2',
      parking: '1',
      address: 'Sample Address',
      city: 'Mumbai',
      state: 'Maharashtra',
      ownerName: 'Sample Owner',
      ownerEmail: 'owner@example.com',
      ownerPhone: '+91 98765 43210',
      status: 'pending'
    };
    
    res.json({
      property
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to get property data'
    });
  }
};

// Update property
const updateProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const updateData = req.body;
    
    // Mock update - in production, you'd update Property model
    res.json({
      message: 'Property updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to update property'
    });
  }
};

// Delete property
const deleteProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;
    
    // Mock deletion - in production, you'd delete from Property model
    res.json({
      message: 'Property deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to delete property'
    });
  }
};

// Approve property
const approveProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;
    
    // Mock approval - in production, you'd update property status
    res.json({
      message: 'Property approved successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to approve property'
    });
  }
};

// Reject property
const rejectProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;
    
    // Mock rejection - in production, you'd update property status
    res.json({
      message: 'Property rejected successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to reject property'
    });
  }
};

// ===========================================
// VERIFICATION APIS
// ===========================================

// Approve vendor
const approveVendor = async (req, res) => {
  try {
    const { vendorId } = req.params;
    const user = await User.findById(vendorId);
    
    if (!user) {
      return res.status(404).json({
        message: 'Vendor not found'
      });
    }
    
    // Update user to vendor status
    user.vendorVerified = true;
    user.kycStatus = 'approved';
    
    // Add vendor role if not already present
    if (!user.roles.includes('vendor')) {
      user.roles.push('vendor');
    }
    
    await user.save();
    
    
    res.json({
      message: 'Vendor approved successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to approve vendor'
    });
  }
};

// Reject vendor
const rejectVendor = async (req, res) => {
  try {
    const { vendorId } = req.params;
    const user = await User.findById(vendorId);
    
    if (!user) {
      return res.status(404).json({
        message: 'Vendor not found'
      });
    }
    
    user.vendorVerified = false;
    user.kycStatus = 'rejected';
    await user.save();
    
    res.json({
      message: 'Vendor rejected successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to reject vendor'
    });
  }
};

// Request vendor info
const requestVendorInfo = async (req, res) => {
  try {
    const { vendorId } = req.params;
    
    // Mock request - in production, you'd send notification to vendor
    res.json({
      message: 'Information request sent to vendor'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to send information request'
    });
  }
};

// Verify property
const verifyProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { decision, comments } = req.body;
    
    // Mock verification - in production, you'd update property status
    res.json({
      message: 'Property verification submitted successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to submit property verification'
    });
  }
};

// ===========================================
// REPORTS APIS
// ===========================================

// Export report
const exportReport = async (req, res) => {
  try {
    const { reportType, dateRange, startDate, endDate, format } = req.body;
    
    // Mock export - in production, you'd generate actual report
    const reportData = {
      reportType,
      dateRange,
      startDate,
      endDate,
      format,
      generatedAt: new Date().toISOString()
    };
    
    // For now, return JSON response
    res.json({
      message: 'Report exported successfully',
      data: reportData
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to export report'
    });
  }
};

// ===========================================
// ADMIN LOGOUT
// ===========================================

// Admin logout
const logout = (req, res) => {
  try {
    
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({
          message: 'Failed to logout'
        });
      }
      
      
      // Check if it's an API call (JSON request) or page request
      if (req.headers.accept && req.headers.accept.includes('application/json')) {
        res.json({
          message: 'Logged out successfully',
          redirect: '/admin/login'
        });
      } else {
        // Redirect to admin login page
        res.redirect('/admin/login');
      }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to logout'
    });
  }
};

module.exports = {
  // Admin Login
  getAdminLoginPage,
  handleAdminLogin,
  
  // Pages
  getDashboard,
  getUsers,
  getTenders,
  getProperties,
  getVerification,
  getReports,
  
  // APIs
  getDashboardData,
  getUsersData,
  getTendersData,
  getPropertiesData,
  getVerificationData,
  getReportsData,
  
  // User Management
  createUser,
  getUserById,
  updateUser,
  blockUser,
  unblockUser,
  deleteUser,
  
  // Tender Management
  createTender,
  getTenderById,
  updateTender,
  deleteTender,
  publishTender,
  closeTender,
  
  // Property Management
  createProperty,
  getPropertyById,
  updateProperty,
  deleteProperty,
  approveProperty,
  rejectProperty,
  
  // Verification
  approveVendor,
  rejectVendor,
  requestVendorInfo,
  verifyProperty,
  
  // Reports
  exportReport,
  
  // Logout
  logout
};
