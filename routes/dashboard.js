const express = require('express');
const router = express.Router();
const multer = require('multer');
const { requireAuth } = require('../middleware/auth');
const dashboardController = require('../controllers/dashboardController');
const authController = require('../controllers/authController');
const { requireUser, preventCaching } = require('../middleware/roleProtection');
const { uploadProfilePhoto } = require('../middleware/upload');

// ===========================================
// DASHBOARD PAGES (GET)
// ===========================================
router.get('/',                    preventCaching, requireUser, dashboardController.getDashboard);
router.get('/vendor',              preventCaching, requireUser, dashboardController.getVendorDashboard);
router.get('/account',             requireAuth, dashboardController.getAccountNavigation);
router.get('/account/settings',    requireAuth, dashboardController.getAccountSettings);
router.get('/profile',             requireAuth, dashboardController.getProfile);
router.get('/tenders',             requireAuth, dashboardController.getTenders);
router.get('/api/tenders/load-more', requireAuth, dashboardController.loadMoreUserTenders);
router.post('/api/tenders/filter', requireAuth, dashboardController.filterUserTenders);
router.get('/my-listings',         requireAuth, dashboardController.getMyListings);
router.get('/api/my-listings/load-more', requireAuth, dashboardController.loadMoreMyListings);
router.get('/my-participation',    requireAuth, dashboardController.getMyParticipation);
router.get('/transactions',        requireAuth, dashboardController.getTransactionHistory);
router.get('/notifications',       requireAuth, dashboardController.getNotifications);
router.get('/saved-listings',      requireAuth, dashboardController.getSavedListings);

// ===========================================
// VERIFICATION PAGES (GET)
// ===========================================
router.get('/verification',           requireAuth, dashboardController.getVerificationStatus);
router.get('/verification/review',     requireAuth, dashboardController.getReviewDocuments);
router.get('/verification/progress',  requireAuth, dashboardController.getVerificationProgress);

// ===========================================
// API ROUTES (GET)
// ===========================================
router.get('/my-participation/tenders',   requireAuth, dashboardController.getTenderParticipation);
router.get('/my-participation/properties', requireAuth, dashboardController.getPropertyParticipation);
router.get('/transactions/data',          requireAuth, dashboardController.getTransactionHistoryData);

// ===========================================
// PROFILE API ROUTES (POST)
// ===========================================
router.post('/profile/update', requireAuth, dashboardController.updateProfile);
router.post('/profile/upload-photo', requireAuth, uploadProfilePhoto, dashboardController.uploadProfilePhoto);


// ===========================================
// SAVED LISTINGS API ROUTES (POST)
// ===========================================
router.post('/saved-listings/property/:propertyId', requireAuth, dashboardController.toggleSaveProperty);
router.post('/saved-listings/tender/:tenderId', requireAuth, dashboardController.toggleSaveTender);

// ===========================================
// AUTHENTICATION APIS (POST)
// ===========================================
router.post('/logout', authController.logout);

module.exports = router;