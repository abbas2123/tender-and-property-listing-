const express = require('express');
const router = express.Router();
const passport = require('passport');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { setGuestFlag, ensureGuest, ensureGuestForVerification } = require('../middleware/guest');
const { requestOTP, verifyOTP, resendOTP, getLoginPage, getRegisterPage, getVerificationPage, getForgotPasswordPage, getCheckEmailPage, getResetPasswordPage, getCurrentUserFromSession, handleUniversalLogout, handleGoogleCallback, handleGoogleNotConfigured } = require('../controllers/authController');

// ===========================================
// AUTHENTICATION PAGES (GET)
// ===========================================
router.get('/login',           setGuestFlag, getLoginPage);
router.get('/register',        setGuestFlag, getRegisterPage);
router.get('/verification',    setGuestFlag, ensureGuestForVerification, getVerificationPage);
router.get('/forgot-password', setGuestFlag, getForgotPasswordPage);
router.get('/check-email',     setGuestFlag, getCheckEmailPage);
router.get('/reset-password',  setGuestFlag, getResetPasswordPage);

// ===========================================
// AUTHENTICATION APIS (POST)
// ===========================================
router.post('/register',         authController.register);
router.post('/login',            authController.login);
router.post('/forgot-password',  authController.forgotPassword);
router.post('/reset-password',   authController.resetPassword);
router.post('/validate-reset-token', authController.validateResetToken);
router.post('/verify-email',     authController.verifyEmail);
router.post('/resend-verification', authController.resendVerificationCode);

// ===========================================
// OTP APIS (POST)
// ===========================================
router.post('/request-otp', setGuestFlag, ensureGuest, requestOTP);
router.post('/verify-otp',   setGuestFlag, ensureGuestForVerification, verifyOTP);
router.post('/resend-otp',   setGuestFlag, ensureGuestForVerification, resendOTP);

// ===========================================
// USER PROFILE APIS (GET/PATCH)
// ===========================================
router.get('/me',              requireAuth, authController.getCurrentUser);
router.get('/current-user',    getCurrentUserFromSession);
router.patch('/profile',       requireAuth, authController.updateProfile);
router.patch('/change-password', requireAuth, authController.changePassword);

// ===========================================
// UNIVERSAL LOGOUT (POST)
// ===========================================
router.post('/logout', handleUniversalLogout);

// ===========================================
// GOOGLE OAUTH ROUTES (GET)
// ===========================================

// Test route to check OAuth configuration (always available)
router.get('/google/test', (req, res) => {
  res.json({
    configured: process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
    clientId: process.env.GOOGLE_CLIENT_ID ? 'SET' : 'NOT SET',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ? 'SET' : 'NOT SET',
    callbackUrl: '/auth/google/callback',
    message: process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET 
      ? 'Google OAuth is configured. Try /auth/google to start OAuth flow.'
      : 'Google OAuth is NOT configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.'
  });
});

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {

// Debug route to check session state
router.get('/debug/session', (req, res) => {
  res.json({
    sessionId: req.sessionID,
    session: req.session,
    user: req.user,
    isAuthenticated: req.session.isAuthenticated,
    cookies: req.cookies
  });
});

// Test route for Google OAuth configuration
router.get('/google/test', (req, res) => {
  res.json({
    configured: true,
    clientId: process.env.GOOGLE_CLIENT_ID ? 'SET' : 'NOT SET',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ? 'SET' : 'NOT SET',
    callbackUrl: '/auth/google/callback',
    message: 'Google OAuth is configured. Try /auth/google to start OAuth flow.'
  });
});

// Google OAuth with optional re-authentication
router.get('/google', (req, res, next) => {
  console.log('=== Google OAuth Initiation ===');
  console.log('Query params:', req.query);
  
  const reauth = req.query.reauth === 'true';
  const returnTo = req.query.returnTo || '/dashboard';
  
  console.log('OAuth params - reauth:', reauth, 'returnTo:', returnTo);
  
  // Store returnTo in session for later use
  req.session.oauthReturnTo = returnTo;
  req.session.save();
  
  // Simple OAuth options
  const authOptions = {
    scope: ['profile', 'email'],
    prompt: reauth ? 'consent' : undefined
  };
  
  console.log('OAuth options:', authOptions);
  passport.authenticate('google', authOptions)(req, res, next);
});

  
  router.get('/google/callback', 
    (req, res, next) => {
      console.log('Google OAuth callback - Query params:', req.query);
      console.log('Google OAuth callback - Session before auth:', req.session);
      next();
    },
    passport.authenticate('google', { 
      failureRedirect: '/auth/login?error=google-auth-failed',
      failureMessage: true 
    }),
    handleGoogleCallback
  );
} else {
  router.get('/google', handleGoogleNotConfigured);
}

module.exports = router;
