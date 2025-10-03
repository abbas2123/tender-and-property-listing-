// Middleware to redirect authenticated users away from auth pages
const redirectIfAuthenticated = (req, res, next) => {
    // If user is already authenticated, redirect to dashboard
    if (req.session.user && req.session.isAuthenticated) {
        return res.redirect('/dashboard');
    }
    
    // If not authenticated, continue to the route
    next();
};

module.exports = {
    redirectIfAuthenticated
};
