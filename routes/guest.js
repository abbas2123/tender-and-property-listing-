const express = require('express');
const router = express.Router();
const { setGuestFlag, ensureGuest } = require('../middleware/guest');
const {
  getHomepage,
  getTendersPage,
  loadMoreTenders,
  getAboutPage,
  getContactPage,
  getPrivacyPolicyPage,
  getTermsPage,
  getSearchResults,
  handleContactFormSubmission
} = require('../controllers/guestController');

// const { loadMoreProperties } = require('../controllers/propertiesController'); // Not used

// ===========================================
// PUBLIC PAGES (GET) - Redirect authenticated users to dashboard
// ===========================================
router.get('/',              setGuestFlag, ensureGuest, getHomepage);
// Guest properties route completely removed - handled by main properties route
router.get('/tenders',       setGuestFlag, ensureGuest, getTendersPage);
router.get('/about',         setGuestFlag, ensureGuest, getAboutPage);
router.get('/contact',       setGuestFlag, ensureGuest, getContactPage);
router.get('/privacy-policy', setGuestFlag, ensureGuest, getPrivacyPolicyPage);
router.get('/terms',         setGuestFlag, ensureGuest, getTermsPage);
router.get('/search',        setGuestFlag, ensureGuest, getSearchResults);

// ===========================================
// AJAX API ROUTES
// ===========================================
router.get('/api/tenders/load-more', loadMoreTenders);
// router.get('/api/properties/load-more', loadMoreProperties); // Removed - handled by main properties route

// ===========================================
// PUBLIC APIS (POST) - Redirect authenticated users to dashboard
// ===========================================
router.post('/contact', setGuestFlag, ensureGuest, handleContactFormSubmission);

// ===========================================
// REDIRECT ROUTES (GET) - Redirect authenticated users to dashboard
// ===========================================
// Note: These routes are only for root-level redirects, not for admin paths
// Admin paths are handled by /admin routes
// Removed conflicting routes that interfere with admin paths

module.exports = router;
