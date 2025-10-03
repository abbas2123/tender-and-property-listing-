// Guest middleware - ensures user is not authenticated
const ensureGuest = (req, res, next) => {
  if (req.session.user) {
    // Check if user is admin and redirect to admin dashboard
    if (req.session.user.roles && req.session.user.roles.includes('admin')) {
      return res.redirect('/admin/dashboard');
    }
    
    // For properties and tenders, let the user routes handle it
    // Don't redirect authenticated users from these pages
    if (req.path === '/properties' || req.path === '/tenders') {
      return next(); // Let the user routes handle it
    }
    
    // Regular users go to user dashboard
    return res.redirect('/dashboard');
  }
  next();
};

// Guest middleware with custom redirect
const ensureGuestWithRedirect = (redirectPath = '/dashboard') => {
  return (req, res, next) => {
    if (req.session.user) {
      return res.redirect(redirectPath);
    }
    next();
  };
};

// Guest middleware with flash message
const ensureGuestWithMessage = (message = 'You are already logged in') => {
  return (req, res, next) => {
    if (req.session.user) {
      req.flash('info', message);
      return res.redirect('/dashboard');
    }
    next();
  };
};

// Guest middleware that sets guest flag
const setGuestFlag = (req, res, next) => {
  req.isGuest = !req.session.user;
  res.locals.isGuest = req.isGuest;
  next();
};

// Guest middleware for verification page - allows authenticated but unverified users
const ensureGuestForVerification = (req, res, next) => {
  
  // If user is authenticated and already verified, redirect to dashboard
  if (req.session.user && req.session.isAuthenticated && req.session.user.emailVerified === true) {
    return res.redirect('/dashboard');
  }
  
  // Allow unauthenticated users and authenticated but unverified users
  next();
};

// Combined guest middleware
const guestMiddleware = [
  setGuestFlag,
  ensureGuest
];

module.exports = {
  ensureGuest,
  ensureGuestWithRedirect,
  ensureGuestWithMessage,
  setGuestFlag,
  ensureGuestForVerification,
  guestMiddleware
};
