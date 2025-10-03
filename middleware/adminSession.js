// Admin session validation middleware
const validateAdminSession = (req, res, next) => {
  try {
    
    // Check if user is authenticated
    if (!req.session.user) {
      return res.redirect('/admin/login');
    }
    
    // Check if user has admin role and admin session flag
    if (!req.session.user.roles || !req.session.user.roles.includes('admin') || !req.session.isAdmin) {
      return res.redirect('/admin/login');
    }
    
    // Check if session is still valid
    if (req.session.user.status !== 'active') {
      req.session.destroy();
      return res.redirect('/admin/login');
    }
    
    // Admin session is valid
    next();
  } catch (error) {
    res.redirect('/admin/login');
  }
};

// Middleware to prevent admin users from accessing user areas
const preventAdminFromUserAreas = (req, res, next) => {
  if (req.session.user && req.session.user.roles && req.session.user.roles.includes('admin')) {
    return res.redirect('/admin/dashboard');
  }
  next();
};

module.exports = {
  validateAdminSession,
  preventAdminFromUserAreas
};
