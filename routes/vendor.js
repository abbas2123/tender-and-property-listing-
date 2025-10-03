const express = require('express');
const router = express.Router();
const multer = require('multer');
const vendorController = require('../controllers/vendorController');
const { requireAuth } = require('../middleware/auth');
const { checkVendorStepCompletion, markStepCompleted, resetVendorProgress } = require('../middleware/vendorVerification');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow specific file types
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Please upload PDF, JPG, PNG, DOC, or DOCX files.'), false);
    }
  }
});

// ===========================================
// VENDOR PAGES (GET) - Require authentication
// ===========================================
router.get('/verification', requireAuth, resetVendorProgress, (req, res) => {
  res.redirect('/vendor/step1-basic-info');
});
router.get('/step1-basic-info', requireAuth, vendorController.getVendorStep1Page);
router.get('/step2-documents', requireAuth, checkVendorStepCompletion(2), vendorController.getVendorStep2Page);
router.get('/step3-review', requireAuth, checkVendorStepCompletion(3), vendorController.getVendorStep3Page);

// ===========================================
// VENDOR APIS (POST/PUT/DELETE) - Require authentication
// ===========================================

router.post('/step1-complete', requireAuth, markStepCompleted(1), vendorController.completeStep1);
router.post('/step2-complete', requireAuth, markStepCompleted(2), vendorController.completeStep2);
router.post('/upload-document', requireAuth, upload.single('document'), vendorController.uploadDocument);
router.post('/submit-verification', requireAuth, vendorController.submitVendorVerification);
router.get('/verification-status', requireAuth, vendorController.getVendorVerificationStatus);
router.get('/documents', requireAuth, vendorController.getUploadedDocuments);
router.delete('/document/:documentType', requireAuth, vendorController.deleteDocument);

module.exports = router;
