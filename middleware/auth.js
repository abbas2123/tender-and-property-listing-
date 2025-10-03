const User = require('../models/User');

// Check if user is authenticated
const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect('/auth/login');
  }
  
  next();
};

// Check if user is not authenticated (for login/register pages)
const requireGuest = (req, res, next) => {
  if (req.session.user) {
    return res.redirect('/');
  }
  next();
};

// Check if user has specific role
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.session.user) {
      return res.redirect('/auth/login');
    }
    
    const userRoles = req.session.user.roles || [];
    const hasRole = roles.some(role => userRoles.includes(role));
    
    if (!hasRole) {
      return res.status(403).render('error', { 
        error: 'Access denied. Insufficient permissions.' 
      });
    }
    
    next();
  };
};

// Check if user is admin
const requireAdmin = requireRole('admin');

// Check if user is vendor
const requireVendor = requireRole('vendor');

// Check if user is verifier
const requireVerifier = requireRole('verifier');

// Check if user is admin or verifier
const requireAdminOrVerifier = requireRole('admin', 'verifier');

// Check if user is vendor verified
const requireVendorVerified = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect('/auth/login');
  }
  
  if (!req.session.user.vendorVerified) {
    return res.status(403).render('error', { 
      error: 'Vendor verification required. Please complete vendor verification first.' 
    });
  }
  
  next();
};

// Check if user's account is active
const requireActiveAccount = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect('/auth/login');
  }
  
  if (req.session.user.status !== 'active') {
    return res.status(403).render('error', { 
      error: 'Your account has been blocked. Please contact support.' 
    });
  }
  
  next();
};

// Load user data from database and check if user still exists
const loadUser = async (req, res, next) => {
  if (req.session.user) {
    try {
      const user = await User.findById(req.session.user._id);
      if (user) {
        // User exists, update session with fresh data but preserve OTP session data
        const freshUserData = user.getPublicProfile();
        
        // Preserve OTP session data if it exists
        if (req.session.otpRequested || req.session.otpEmail || req.session.otpCode) {
          // Don't overwrite the entire session user object, just update the user data
          req.session.user = {
            ...freshUserData,
            // Preserve any existing session flags
            isAuthenticated: req.session.user.isAuthenticated || true
          };
        } else {
          // No OTP session data, safe to update normally
          req.session.user = freshUserData;
          // Preserve isAuthenticated flag
          req.session.isAuthenticated = true;
        }
        
        res.locals.user = req.session.user;
      } else {
        // User has been deleted from database, destroy session
        req.session.destroy((err) => {
          if (err) {
            console.error('Error destroying session:', err);
          }
          res.clearCookie('connect.sid');
          return res.redirect('/auth/login?message=account-deleted');
        });
        return; // Don't call next() if redirecting
      }
    } catch (error) {
      // If there's an error, destroy session for security
      req.session.destroy((err) => {
        if (err) {
          console.error('Error destroying session:', err);
        }
        res.clearCookie('connect.sid');
        return res.redirect('/auth/login?message=session-error');
      });
      return; // Don't call next() if redirecting
    }
  }
  next();
};

module.exports = {
  requireAuth,
  requireGuest,
  requireRole,
  requireAdmin,
  requireVendor,
  requireVerifier,
  requireAdminOrVerifier,
  requireVendorVerified,
  requireActiveAccount,
  loadUser
};
