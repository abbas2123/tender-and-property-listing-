const User = require('../models/User');
const { validationResult } = require('express-validator');
const emailService = require('../services/emailService');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

// Register user
const register = async (req, res) => {
  try {
    const { fullName, email, password, confirmPassword, termsCheck } = req.body;
    
    // Validate required fields
    if (!fullName || !email || !password || !confirmPassword) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }
    
    // Validate password match
    if (password !== confirmPassword) {
      return res.status(400).json({
        message: 'Passwords do not match'
      });
    }
    
    // Validate terms acceptance
    if (!termsCheck) {
      return res.status(400).json({
        message: 'You must agree to the Terms and Conditions'
      });
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      return res.status(400).json({
        message: 'User with this email already exists'
      });
    }
    
    // Generate verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Create new user
    const user = new User({
      name: fullName, // Map fullName to name
      email,
      phone: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, // Generate unique temp phone to avoid index conflict
      passwordHash: password, // Will be hashed by pre-save middleware
      emailVerified: false,
      verificationCode,
      roles: ['user'],
      status: 'active',
      profileComplete: false
    });    
    await user.save();

    
    // Send verification email
    try {
      const emailData = {
        to: user.email,
        subject: 'Verify Your NexaBid Account',
        template: 'verification',
        data: {
          name: user.name,
          verificationCode: verificationCode
        }
      };
      
      await emailService.sendEmail(emailData);
    } catch (emailError) {
      console.error('Error sending verification email:', emailError);
      // Optionally, notify the user that there was an issue sending the email
    }
    
    res.status(201).json({
      message: 'Registration successful. Please check your email for verification code.',
      redirect: '/verification'
    });
    
  } catch (error) {
    res.status(500).json({
      message: 'Internal server error'
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;
    
    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }
    
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        message: 'Invalid credentials'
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
    
    // Regenerate session to clear any existing session
    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({
          message: 'Session error. Please try again.'
        });
      }
      
      // Create fresh user session
      req.session.user = user.getPublicProfile();
      req.session.isAuthenticated = true;
      req.session.isAdmin = false;
      req.session.userRole = 'user';
      req.session.user.isAuthenticated = true;

      // Save session explicitly
      req.session.save((err) => {
        if (err) {
          return res.status(500).json({
            message: 'Session error. Please try again.'
          });
        }
        
        // Determine redirect based on user role
        let redirectUrl = '/dashboard';
        
        if (user.roles && user.roles.includes('admin')) {
          redirectUrl = '/admin/dashboard';
        } else if (user.roles && user.roles.includes('vendor')) {
          redirectUrl = '/dashboard/vendor';
        }
        
        res.json({
          success: true,
          message: 'Login successful',
          user: user.getPublicProfile(),
          redirect: redirectUrl
        });
      });
    });
  } catch (error) {
    res.status(500).json({
      message: 'Login failed. Please try again.'
    });
  }
};

// Logout user
const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        message: 'Logout failed'
      });
    }
    
    // Clear session cookie
    res.clearCookie('connect.sid');
    
    res.json({
      message: 'Logout successful',
      redirect: '/auth/login',
      preventBack: true
    });
  });
};

// Get current user
const getCurrentUser = (req, res) => {
  if (req.session && req.session.user) {
    res.json({
      user: req.session.user,
      isAuthenticated: req.session.isAuthenticated
    });
  } else {
    res.status(401).json({
      message: 'Not authenticated'
    });
  }
};

// Get login page
const getLoginPage = (req, res) => {
  res.render('auth/login', {
    title: 'Login - NexaBid',
    page: 'login'
  });
};

// Get register page
const getRegisterPage = (req, res) => {
  res.render('auth/register', {
    title: 'Register - NexaBid',
    page: 'register'
  });
};

// Get verification page
const getVerificationPage = (req, res) => {
  res.render('auth/verification', {
    title: 'Email Verification - NexaBid',
    page: 'verification'
  });
};

// Get forgot password page
const getForgotPasswordPage = (req, res) => {
  res.render('auth/forgot-password', {
    title: 'Forgot Password - NexaBid',
    page: 'forgot-password'
  });
};

// Get check email page
const getCheckEmailPage = (req, res) => {
  res.render('auth/check-email', {
    title: 'Check Your Email - NexaBid',
    page: 'check-email'
  });
};

// Get reset password page
const getResetPasswordPage = (req, res) => {
  res.render('auth/reset-password', {
    title: 'Reset Password - NexaBid',
    page: 'reset-password'
  });
};


// Get current user from session
const getCurrentUserFromSession = (req, res) => {
  if (req.session && req.session.user) {
    res.json({
      success: true,
      user: req.session.user,
      isAuthenticated: req.session.isAuthenticated
    });
  } else {
    res.json({
      success: false,
      message: 'Not authenticated'
    });
  }
};

// Placeholder functions for routes that don't exist yet
const requestOTP = (req, res) => {
  res.status(501).json({ message: 'OTP functionality not implemented yet' });
};

const verifyOTP = (req, res) => {
  res.status(501).json({ message: 'OTP functionality not implemented yet' });
};

const resendOTP = (req, res) => {
  res.status(501).json({ message: 'OTP functionality not implemented yet' });
};

const forgotPassword = (req, res) => {
  res.status(501).json({ message: 'Forgot password functionality not implemented yet' });
};

const resetPassword = (req, res) => {
  res.status(501).json({ message: 'Reset password functionality not implemented yet' });
};

const validateResetToken = (req, res) => {
  res.status(501).json({ message: 'Reset token validation not implemented yet' });
};

const verifyEmail = (req, res) => {
  res.status(501).json({ message: 'Email verification not implemented yet' });
};

const resendVerificationCode = (req, res) => {
  res.status(501).json({ message: 'Resend verification not implemented yet' });
};

const updateProfile = (req, res) => {
  res.status(501).json({ message: 'Update profile not implemented yet' });
};

const changePassword = (req, res) => {
  res.status(501).json({ message: 'Change password not implemented yet' });
};

// Universal logout handler
const handleUniversalLogout = (req, res) => {
  if (!req.session) {
    return res.json({ 
      success: true, 
      message: 'Already logged out',
      redirect: '/auth/login',
      preventBack: true
    });
  }
  
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Logout failed' });
    }
    res.clearCookie('connect.sid');
    res.json({ 
      success: true, 
      message: 'Logged out successfully',
      redirect: '/auth/login',
      preventBack: true
    });
  });
};

// Google OAuth callback handler
const handleGoogleCallback = (req, res) => {
  try {
    console.log('=== Google OAuth Callback Reached ===');
    console.log('Query params:', req.query);
    console.log('Session before:', {
      oauthReturnTo: req.session.oauthReturnTo,
      isAuthenticated: req.session.isAuthenticated
    });
    
    if (!req.user) {
      console.log('❌ No user found in request - redirecting to login');
      return res.redirect('/auth/login?error=google-auth-failed');
    }
    
    const user = req.user;
    console.log('User data:', {
      id: user._id,
      email: user.email,
      name: user.name,
    });
    
    
    
    // Proceed with normal login
    console.log('Proceeding with direct login');
    
    // Use Passport's req.login() method - this is the proper way
    req.login(req.user, (err) => {
      if (err) {
        console.error('❌ Error during req.login:', err);
        return res.redirect('/auth/login?error=session-error');
      }
      
      console.log('✅ User logged in successfully via Passport');
      
      // Use getPublicProfile() to ensure all user data is included
      req.session.user = req.user.getPublicProfile();
      req.session.isAuthenticated = true;
      req.session.loginMethod = 'google';
      
      console.log('Session data set:', {
        user: req.session.user ? 'exists' : 'not exists',
        isAuthenticated: req.session.isAuthenticated,
        loginMethod: req.session.loginMethod
      });
      
      console.log('=== Google OAuth Session Debug ===');
      console.log('================================');
      
      // Save the session
      req.session.save((err) => {
        if (err) {
          console.error('❌ Error saving session:', err);
          return res.redirect('/auth/login?error=session-error');
        }
        
        console.log('✅ Session saved successfully');
        
        // Get returnTo from session or default to dashboard
        const returnTo = req.session.oauthReturnTo || req.query.returnTo || '/dashboard';
        console.log('✅ Redirecting to:', returnTo);
        
        // Clear the returnTo from session after use
        delete req.session.oauthReturnTo;
        
        res.redirect(returnTo);
      });
    });
    
  } catch (error) {
    console.error('❌ Google OAuth callback error:', error);
    res.redirect('/auth/login?error=google-auth-failed');
  }
};

// Handle Google OAuth not configured
const handleGoogleNotConfigured = (req, res) => {
  res.redirect('/auth/login?error=google-oauth-not-configured');
};

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  validateResetToken,
  verifyEmail,
  resendVerificationCode,
  requestOTP,
  verifyOTP,
  resendOTP,
  getLoginPage,
  getRegisterPage,
  getVerificationPage,
  getForgotPasswordPage,
  getCheckEmailPage,
  getResetPasswordPage,
  getCurrentUserFromSession,
  handleUniversalLogout,
  handleGoogleCallback,
  handleGoogleNotConfigured
};
