const User = require('../models/User');

/**
 * Role-Based Access Control Middleware
 * Implements the permission matrix from the project specifications
 */

// Permission matrix mapping
const PERMISSIONS = {
  // Authentication
  'auth:login': ['guest', 'user', 'vendor', 'admin', 'verifier'],
  'auth:register': ['guest'],
  'auth:logout': ['user', 'vendor', 'admin', 'verifier'],
  
  // Properties
  'properties:view': ['guest', 'user', 'vendor', 'admin', 'verifier'],
  'properties:create': ['user', 'vendor', 'admin'],
  'properties:bid': ['user', 'vendor', 'admin'],
  'properties:edit': ['user', 'vendor', 'admin'],
  'properties:delete': ['user', 'vendor', 'admin'],
  
  // Tenders
  'tenders:view_summary': ['guest', 'user', 'vendor', 'admin', 'verifier'],
  'tenders:view_full': ['vendor', 'admin', 'verifier'],
  'tenders:download_docs': ['vendor', 'admin', 'verifier'],
  'tenders:bid': ['vendor', 'admin'],
  'tenders:create': ['admin'],
  'tenders:manage': ['admin'],
  'tenders:award': ['admin'],
  
  // Vendor Verification
  'vendor:apply': ['user'],
  'vendor:verify': ['admin', 'verifier'],
  'vendor:approve': ['admin', 'verifier'],
  'vendor:reject': ['admin', 'verifier'],
  
  // Admin Functions
  'admin:dashboard': ['admin'],
  'admin:users': ['admin'],
  'admin:verifications': ['admin', 'verifier'],
  'admin:reports': ['admin'],
  'admin:settings': ['admin']
};

/**
 * Check if user has permission for a specific action
 */
function hasPermission(userRoles, action) {
  if (!userRoles || !Array.isArray(userRoles)) return false;
  
  const allowedRoles = PERMISSIONS[action];
  if (!allowedRoles) return false;
  
  return userRoles.some(role => allowedRoles.includes(role));
}

/**
 * Middleware to check if user has required permission
 */
function requirePermission(permission) {
  return (req, res, next) => {
    try {
      const user = req.user || req.session.user;
      
      if (!user) {
        return res.status(401).json({
          message: 'Authentication required'
        });
      }
      
      if (!hasPermission(user.roles, permission)) {
        return res.status(403).json({
          message: 'Insufficient permissions',
          userRoles: user.roles
        });
      }
      
      next();
    } catch (error) {
      res.status(500).json({
        message: 'Permission check failed'
      });
    }
  };
}

/**
 * Middleware to check if user is vendor
 */
function requireVendor(req, res, next) {
  const user = req.user || req.session.user;
  
  if (!user) {
    return res.status(401).json({
      message: 'Authentication required'
    });
  }
  
  if (!user.roles.includes('vendor') || !user.vendorVerified) {
    return res.status(403).json({
      message: 'Vendor verification required',
      action: 'upgrade_to_vendor'
    });
  }
  
  next();
}

/**
 * Middleware to check if user is admin
 */
function requireAdmin(req, res, next) {
  const user = req.user || req.session.user;
  
  if (!user) {
    return res.status(401).json({
      message: 'Authentication required'
    });
  }
  
  if (!user.roles.includes('admin')) {
    return res.status(403).json({
      message: 'Admin access required'
    });
  }
  
  next();
}

/**
 * Middleware to check if user is verifier or admin
 */
function requireVerifier(req, res, next) {
  const user = req.user || req.session.user;
  
  if (!user) {
    return res.status(401).json({
      message: 'Authentication required'
    });
  }
  
  if (!user.roles.includes('verifier') && !user.roles.includes('admin')) {
    return res.status(403).json({
      message: 'Verifier access required'
    });
  }
  
  next();
}

/**
 * Middleware to check tender participation eligibility
 */
function canParticipateTender(req, res, next) {
  const user = req.user || req.session.user;
  
  if (!user) {
    return res.status(401).json({
      message: 'Authentication required'
    });
  }
  
  // Check if user is verified vendor
  if (!user.roles.includes('vendor') || !user.vendorVerified) {
    return res.status(403).json({
      message: 'Vendor verification required to participate in tenders',
      action: 'upgrade_to_vendor'
    });
  }
  
  // Check if tender is in bidding window
  const tender = req.tender;
  if (tender) {
    const now = new Date();
    if (now < tender.bidStartAt || now > tender.bidEndAt) {
      return res.status(403).json({
        message: 'Tender is not in bidding window',
        bidStartAt: tender.bidStartAt,
        bidEndAt: tender.bidEndAt
      });
    }
  }
  
  next();
}

/**
 * Middleware to check property bidding eligibility
 */
function canBidProperty(req, res, next) {
  const user = req.user || req.session.user;
  
  if (!user) {
    return res.status(401).json({
      message: 'Authentication required'
    });
  }
  
  // Any authenticated user can bid on properties
  if (!user.roles.includes('user') && !user.roles.includes('vendor') && !user.roles.includes('admin')) {
    return res.status(403).json({
      message: 'User account required to bid on properties'
    });
  }
  
  next();
}

/**
 * Middleware to check if user can view tender details
 */
function canViewTenderDetails(req, res, next) {
  const user = req.user || req.session.user;
  
  // Guests can only see summary
  if (!user) {
    req.tenderAccess = 'summary';
    return next();
  }
  
  // Vendors, admins, and verifiers can see full details
  if (user.roles.includes('vendor') || user.roles.includes('admin') || user.roles.includes('verifier')) {
    req.tenderAccess = 'full';
    return next();
  }
  
  // Regular users can only see summary
  req.tenderAccess = 'summary';
  next();
}

/**
 * Utility function to get user capabilities
 */
function getUserCapabilities(userRoles, isVendorVerified = false) {
  const capabilities = {
    canCreatePropertyListing: userRoles.includes('user') || userRoles.includes('vendor') || userRoles.includes('admin'),
    canBidProperty: userRoles.includes('user') || userRoles.includes('vendor') || userRoles.includes('admin'),
    canViewTenderFull: userRoles.includes('vendor') || userRoles.includes('admin') || userRoles.includes('verifier'),
    canDownloadTenderDocs: userRoles.includes('vendor') || userRoles.includes('admin') || userRoles.includes('verifier'),
    canSubmitTenderBid: (userRoles.includes('vendor') && isVendorVerified) || userRoles.includes('admin'),
    canCreateTender: userRoles.includes('admin'),
    canManageTenders: userRoles.includes('admin'),
    canApproveVendor: userRoles.includes('admin') || userRoles.includes('verifier'),
    canAccessAdmin: userRoles.includes('admin'),
    canAccessVerifier: userRoles.includes('verifier') || userRoles.includes('admin')
  };
  
  return capabilities;
}

module.exports = {
  requirePermission,
  requireVendor,
  requireAdmin,
  requireVerifier,
  canParticipateTender,
  canBidProperty,
  canViewTenderDetails,
  hasPermission,
  getUserCapabilities,
  PERMISSIONS
};
