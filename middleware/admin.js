// Admin middleware to check if user has admin role
const requireAdmin = (req, res, next) => {
  try {
    // Check if user is authenticated
    if (!req.session.user) {
      return res.status(401).json({
        message: 'Authentication required'
      });
    }
    
    // Check if user has admin role
    // Handle both role field and roles array
    const hasAdminRole = req.session.user.role === 'admin' || 
                         (req.session.user.roles && req.session.user.roles.includes('admin'));
    
    if (!hasAdminRole) {
      return res.status(403).json({
        message: 'Admin access required'
      });
    }
    
    // User is authenticated and has admin role
    next();
  } catch (error) {
    res.status(500).json({
      message: 'Internal server error'
    });
  }
};

module.exports = {
  requireAdmin
};
