const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const tendersController = require('../controllers/tendersController');

// ===========================================
// TENDER PAGES (GET)
// ===========================================
router.get('/',              tendersController.getAllTenders);

// ===========================================
// TENDER API ENDPOINTS (Must be before /:id routes)
// ===========================================
router.post('/api/load-more', tendersController.loadMoreTenders);

// ===========================================
// TENDER DETAILS (Parameterized routes)
// ===========================================
router.get('/:id',           tendersController.getTenderById);
router.get('/:id/submit',     requireAuth, tendersController.getSubmitTenderBid);

// ===========================================
// TENDER APIS (POST)
// ===========================================
router.post('/:id/submit',   requireAuth, tendersController.submitTenderBid);

module.exports = router;
