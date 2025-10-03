const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const contactController = require('../controllers/contactController');
const { setGuestFlag, ensureGuest } = require('../middleware/guest');
const { requireAdmin, preventCaching } = require('../middleware/roleProtection');

// ===========================================
// ADMIN LOGIN (GET/POST) - No authentication required
// ===========================================
router.get('/login', setGuestFlag, ensureGuest, adminController.getAdminLoginPage);
router.post('/login', adminController.handleAdminLogin);

// ===========================================
// ADMIN PAGES (GET) - Require admin authentication
// ===========================================
router.get('/dashboard', preventCaching, requireAdmin, adminController.getDashboard);
router.get('/users', preventCaching, requireAdmin, adminController.getUsers);
router.get('/tenders', preventCaching, requireAdmin, adminController.getTenders);
router.get('/properties', preventCaching, requireAdmin, adminController.getProperties);
router.get('/verification', preventCaching, requireAdmin, adminController.getVerification);
router.get('/reports', preventCaching, requireAdmin, adminController.getReports);
router.get('/contact-messages', preventCaching, requireAdmin, (req, res) => {
  res.render('admin/contact-messages', {
    title: 'Contact Messages - Admin',
    page: 'contact-messages'
  });
});

// ===========================================
// ADMIN APIS (GET) - Require admin authentication
// ===========================================
router.get('/api/dashboard', requireAdmin, adminController.getDashboardData);
router.get('/api/users', adminController.getUsersData);
router.get('/api/tenders', requireAdmin, adminController.getTendersData);
router.get('/api/properties', requireAdmin, adminController.getPropertiesData);
router.get('/api/verification', requireAdmin, adminController.getVerificationData);
router.get('/api/reports', requireAdmin, adminController.getReportsData);

// ===========================================
// CONTACT MESSAGE APIS
// ===========================================
router.get('/api/contact-messages', requireAdmin, contactController.getAllContactMessages);
router.get('/api/contact-messages/:id', requireAdmin, contactController.getContactMessage);
router.put('/api/contact-messages/:id', requireAdmin, contactController.updateContactMessage);
router.delete('/api/contact-messages/:id', requireAdmin, contactController.deleteContactMessage);

// ===========================================
// USER MANAGEMENT APIS (POST/PUT/DELETE)
// ===========================================
router.post('/users/create', requireAdmin, adminController.createUser);
router.get('/api/users/:userId', adminController.getUserById);
router.put('/users/:userId/update', adminController.updateUser);
router.post('/api/users/:userId/block', requireAdmin, adminController.blockUser);
router.post('/api/users/:userId/unblock', requireAdmin, adminController.unblockUser);
router.delete('/api/users/:userId', requireAdmin, adminController.deleteUser);

// ===========================================
// TENDER MANAGEMENT APIS (POST/PUT/DELETE)
// ===========================================
router.post('/tenders/create', requireAdmin, adminController.createTender);
router.get('/api/tenders/:tenderId', requireAdmin, adminController.getTenderById);
router.put('/tenders/:tenderId/update', requireAdmin, adminController.updateTender);
router.delete('/api/tenders/:tenderId', requireAdmin, adminController.deleteTender);
router.post('/api/tenders/:tenderId/publish', requireAdmin, adminController.publishTender);
router.post('/api/tenders/:tenderId/close', requireAdmin, adminController.closeTender);

// ===========================================
// PROPERTY MANAGEMENT APIS (POST/PUT/DELETE)
// ===========================================
router.post('/properties/create', requireAdmin, adminController.createProperty);
router.get('/api/properties/:propertyId', requireAdmin, adminController.getPropertyById);
router.put('/properties/:propertyId/update', requireAdmin, adminController.updateProperty);
router.delete('/api/properties/:propertyId', requireAdmin, adminController.deleteProperty);
router.post('/api/properties/:propertyId/approve', requireAdmin, adminController.approveProperty);
router.post('/api/properties/:propertyId/reject', requireAdmin, adminController.rejectProperty);

// ===========================================
// VERIFICATION APIS (POST/PUT)
// ===========================================
router.post('/api/verification/vendor/:vendorId/approve', requireAdmin, adminController.approveVendor);
router.post('/api/verification/vendor/:vendorId/reject', requireAdmin, adminController.rejectVendor);
router.post('/api/verification/vendor/:vendorId/request-info', requireAdmin, adminController.requestVendorInfo);
router.post('/verification/property/:propertyId', requireAdmin, adminController.verifyProperty);

// ===========================================
// REPORTS APIS (POST)
// ===========================================
router.post('/reports/export', requireAdmin, adminController.exportReport);

// ===========================================
// ADMIN LOGOUT
// ===========================================
router.post('/logout', requireAdmin, adminController.logout);

module.exports = router;
