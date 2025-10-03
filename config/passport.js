const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

// Only configure Google OAuth if credentials are provided
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/auth/google/callback"
    },
  async (accessToken, refreshToken, profile, done) => {
    console.log('Google OAuth Strategy - Profile received:', {
      id: profile.id,
      email: profile.emails[0]?.value,
      name: profile.displayName
    });
    
    const googleProfile = {
      id: profile.id,
      email: profile.emails[0].value,
      name: profile.displayName
    };
    
    try {
      // Check if user already exists
      let user = await User.findOne({ email: profile.emails[0].value });
      console.log('Existing user found:', !!user);
      
      if (user) {
        // Update Google ID if not set
        if (!user.googleId) {
          user.googleId = profile.id;
          await user.save();
          console.log('Updated user with Google ID');
        }
        console.log('Returning existing user:', user._id);
        return done(null, user);
      }
      
      // Create new user
      console.log('Creating new user with Google OAuth');
      user = new User({
        googleId: profile.id,
        name: profile.displayName,
        email: profile.emails[0].value,
        roles: ['user'],
        status: 'active',
        emailVerified: true // Google emails are pre-verified
      });
      
      await user.save();
      console.log('New user created:', user._id);
      return done(null, user);
    } catch (error) {
      console.error('Google OAuth Strategy error:', error);
      return done(error, null);
    }
  }
));
} else {
}

passport.serializeUser((user, done) => {
  console.log('Passport serializeUser - User ID:', user._id);
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    console.log('Passport deserializeUser - Looking for user ID:', id);
    const user = await User.findById(id);
    console.log('Passport deserializeUser - User found:', !!user);
    if (user) {
      console.log('Passport deserializeUser - User email:', user.email);
    }
    done(null, user);
  } catch (error) {
    console.error('Passport deserializeUser error:', error);
    done(error, null);
  }
});

module.exports = passport;
