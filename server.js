const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const passport = require('passport');
const flash = require('connect-flash');
const path = require('path');
require('dotenv').config();
require('./config/passport');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware - Temporarily disable helmet for debugging
// app.use(helmet({
//   contentSecurityPolicy: {
//     directives: {
//       defaultSrc: ["'self'"],
//       scriptSrc: [
//         "'self'", 
//         "'unsafe-inline'", // Allow inline scripts
//         "https://cdn.jsdelivr.net",
//         "https://cdnjs.cloudflare.com"
//       ],
//       styleSrc: [
//         "'self'", 
//         "'unsafe-inline'", // Allow inline styles
//         "https://cdn.jsdelivr.net",
//         "https://cdnjs.cloudflare.com",
//         "https://fonts.googleapis.com"
//       ],
//       fontSrc: [
//         "'self'", 
//         "https://fonts.gstatic.com",
//         "https://cdnjs.cloudflare.com"
//       ],
//       connectSrc: ["'self'"],
//       imgSrc: ["'self'", "data:", "https:"],
//       objectSrc: ["'none'"],
//       upgradeInsecureRequests: []
//     }
//   }
// }));
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Rate limiting - More lenient for development
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10000, // Increased limit to 10000 requests per windowMs for development
  message: 'Too many requests from this IP, please try again later.',
  skip: (req) => {
    // Skip rate limiting for development environment
    return process.env.NODE_ENV === 'development';
  }
});
app.use(limiter);

// Trust proxy (if behind proxy like Heroku, Nginx, etc.)
app.set('trust proxy', 1);

// Session configuration - BULLETPROOF VERSION FOR LOCALHOST + GOOGLE OAUTH
app.use(session({
  secret: process.env.SESSION_SECRET || 'nexabid-secret-key',
  resave: true, // ✅ force save modifications
  saveUninitialized: false, // ✅ don't save empty sessions
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost:27017/nexabid',
    collectionName: 'sessions',
    ttl: 24 * 60 * 60 // 1 day
  }),
  cookie: {
    httpOnly: true,
    secure: false, // ✅ MUST be false on localhost
    sameSite: 'lax', // ✅ MUST be lax for Google OAuth redirects
    maxAge: 1000 * 60 * 60 * 24 // 1 day
  }
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Session debugging middleware (development only)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    if (req.path.includes('two-fa-setup') || req.path.includes('google')) {
      console.log('🔍 Session Debug - Path:', req.path);
      console.log('Session ID:', req.sessionID);
      console.log('Session data:', {
        user: req.session.user ? 'exists' : 'not exists',
        isAuthenticated: req.session.isAuthenticated,
        googleReauthFor2FA: req.session.googleReauthFor2FA,
        oauthReturnTo: req.session.oauthReturnTo
      });
    }
    next();
  });
}

// Flash messages
app.use(flash());

// Aggressive cache prevention for all pages
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private, max-age=0");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  res.set("Last-Modified", new Date().toUTCString());
  res.set("ETag", `"${Date.now()}"`);
  res.set("X-Content-Type-Options", "nosniff");
  res.set("X-Frame-Options", "DENY");
  res.set("X-XSS-Protection", "1; mode=block");
  next();
});

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/nexabid', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ MongoDB Connected');
})
.catch((err) => {
  console.error('❌ MongoDB Connection Error:', err);
  process.exit(1);
});

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Global cache prevention middleware
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

// Global middleware - Check if user still exists in database
const { loadUser } = require('./middleware/auth');
app.use(loadUser);

// Global middleware
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.isAuthenticated = !!req.session.user;
  res.locals.isGuest = !req.session.user;
  res.locals.isAdmin = req.session.user?.roles?.includes('admin') || false;
  res.locals.isVendor = req.session.user?.roles?.includes('vendor') || false;
  res.locals.isVerifier = req.session.user?.roles?.includes('verifier') || false;
  next();
});

// Routes - Order matters! More specific routes first
try {
  app.use('/admin', require('./routes/admin')); // Admin routes (most specific)

  // Global middleware to protect all user routes from admin access
  app.use(['/dashboard', '/properties', '/tenders', '/vendor'], require('./middleware/roleProtection').preventAdminFromUserAreas);

  // Redirect common auth paths to /auth prefix
  app.get('/login', (req, res) => res.redirect('/auth/login'));
  app.get('/register', (req, res) => res.redirect('/auth/register'));
  app.get('/forgot-password', (req, res) => res.redirect('/auth/forgot-password'));
  app.get('/reset-password', (req, res) => res.redirect('/auth/reset-password'));

  app.use('/auth', require('./routes/auth'));     // Authentication routes
  // app.use('/2fa', require('./routes/twoFA'));     // Two-Factor Authentication routes - file not found
  app.use('/dashboard', require('./routes/dashboard')); // User dashboard routes
  app.use('/properties', require('./routes/properties')); // Property management routes
  app.use('/tenders', require('./routes/tenders')); // Tender management routes
  app.use('/vendor', require('./routes/vendor')); // Vendor verification routes
  app.use('/', require('./routes/guest'));        // Guest routes (homepage, properties, tenders, about, contact) - catch-all last
} catch (error) {
  console.error('❌ Error loading routes:', error);
  process.exit(1);
}

// Error handling middleware
app.use((err, req, res, next) => {
  res.status(500).render('error', { 
    error: process.env.NODE_ENV === 'production' ? 'Something went wrong!' : err.message 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).render('error', { error: 'Page not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
  console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
});
