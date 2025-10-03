// Enhanced role-based protection middleware
const { requireAuth } = require('./auth');

// Admin-only middleware
const requireAdmin = (req, res, next) => {
  try {
    
    // Check if user is authenticated
    if (!req.session.user) {
      return res.redirect('/admin/login');
    }
    
    // Primary check: User must have admin role in their profile
    if (!req.session.user.roles || !req.session.user.roles.includes('admin')) {
      return res.redirect('/admin/login');
    }
    
    // Secondary check: Session flags should match (but don't fail if missing)
    if (req.session.userRole && req.session.userRole !== 'admin') {
      return res.redirect('/admin/login');
    }
    
    // Check if session is still valid
    if (req.session.user.status !== 'active') {
      req.session.destroy();
      return res.redirect('/admin/login');
    }
    
    // Ensure session flags are set for consistency - OPTIMIZED TO REDUCE API CALLS
    if (!req.session.isAdmin || !req.session.userRole) {
      req.session.isAdmin = true;
      req.session.userRole = 'admin';
      // Removed automatic session save to prevent excessive API calls
      // req.session.save((err) => {
      // });
    }
    
    next();
  } catch (error) {
    res.redirect('/admin/login');
  }
};

// User-only middleware (non-admin)
const requireUser = (req, res, next) => {
  try {
    
    // Check if user is authenticated
    if (!req.session.user) {
      return res.redirect('/auth/login');
    }
    
    // Check if user is admin (redirect to admin dashboard)
    if (req.session.user.roles && req.session.user.roles.includes('admin')) {
      return res.redirect('/admin/dashboard');
    }
    
    // Allow vendors to access user areas (they can use both user and vendor dashboards)
    if (req.session.user.roles && req.session.user.roles.includes('vendor')) {
      return next();
    }
    
    // Fix missing session flags for regular users - OPTIMIZED TO REDUCE API CALLS
    if (!req.session.userRole) {
      req.session.userRole = 'user';
      req.session.isAdmin = false;
      // Removed automatic session save to prevent excessive API calls
      // req.session.save((err) => {
      // });
    }
    
    // Check if user has correct session flag for regular users
    if (req.session.userRole !== 'user' && req.session.userRole !== 'vendor') {
      return res.redirect('/auth/login');
    }
    
    // Check if session is still valid
    if (req.session.user.status !== 'active') {
      req.session.destroy();
      return res.redirect('/auth/login');
    }
    
    next();
  } catch (error) {
    res.redirect('/auth/login');
  }
};

// Prevent admin users from accessing user areas
const preventAdminFromUserAreas = (req, res, next) => {
  
  // Skip middleware for API endpoints (JSON requests)
  if (req.headers['content-type'] === 'application/json' || 
      req.headers['accept'] === 'application/json' ||
      req.originalUrl.includes('/resend-otp') ||
      req.originalUrl.includes('/verify-otp') ||
      req.originalUrl.includes('/request-otp') ||
      req.method === 'POST' && req.originalUrl.includes('/auth/')) {
    return next();
  }
  
  // Check if user is authenticated and has admin role
  if (req.session.user && req.session.user.roles && req.session.user.roles.includes('admin')) {
    // Only redirect if they are NOT already in /admin/* or /auth/*
    if (!req.originalUrl.startsWith('/admin') && !req.originalUrl.startsWith('/auth')) {
      return res.redirect('/admin/dashboard');
    }
  }
  
  next();
};

// Prevent regular users from accessing admin areas
const preventUserFromAdminAreas = (req, res, next) => {
  if (req.session.user && (!req.session.user.roles || !req.session.user.roles.includes('admin'))) {
    return res.redirect('/dashboard');
  }
  next();
};

// Enhanced cache prevention for sensitive pages
const preventCaching = (req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private, max-age=0");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  res.set("Last-Modified", new Date().toUTCString());
  res.set("ETag", `"${Date.now()}"`);
  res.set("X-Content-Type-Options", "nosniff");
  res.set("X-Frame-Options", "DENY");
  res.set("X-XSS-Protection", "1; mode=block");
  next();
};

module.exports = {
  requireAdmin,
  requireUser,
  preventAdminFromUserAreas,
  preventUserFromAdminAreas,
  preventCaching
};
