const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const propertiesController = require('../controllers/propertiesController');

// ===========================================
// PROPERTY PAGES (GET) - Handle both authenticated and guest users
// ===========================================
router.get('/', propertiesController.getAllProperties);

// ===========================================
// PROPERTY API ENDPOINTS (Must be before /:id routes)
// ===========================================
router.post('/api/load-more', propertiesController.loadMoreProperties);

// ===========================================
// PROPERTY DETAILS (Parameterized routes) - Require authentication
// ===========================================
router.get('/:id', requireAuth, propertiesController.getPropertyById);

module.exports = router;