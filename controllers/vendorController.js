const User = require('../models/User');
const path = require('path');
const fs = require('fs').promises;
const { markStepCompleted } = require('../middleware/vendorVerification');

// Get vendor step 1 - basic information page
const getVendorStep1Page = (req, res) => {
  try {
    res.render('vendor/vendor-step1-basic-info', {
      title: 'Vendor Verification - Step 1 - NexaBid',
      page: 'vendor-verification',
      isAuthenticated: req.session.isAuthenticated || false,
      user: req.session.user || null,
      isGuest: true
    });
  } catch (error) {
    res.status(500).render('error', {
      title: 'Error - NexaBid',
      message: 'An error occurred while loading the vendor verification page.',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// Get vendor step 2 - document upload page
const getVendorStep2Page = (req, res) => {
  try {
    res.render('vendor/vendor-step2-documents', {
      title: 'Vendor Verification - Step 2 - NexaBid',
      page: 'vendor-verification',
      isAuthenticated: req.session.isAuthenticated || false,
      user: req.session.user || null,
      isGuest: true
    });
  } catch (error) {
    res.status(500).render('error', {
      title: 'Error - NexaBid',
      message: 'An error occurred while loading the document upload page.',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// Get vendor step 3 - review page
const getVendorStep3Page = (req, res) => {
  try {
    res.render('vendor/vendor-step3-review', {
      title: 'Vendor Verification - Step 3 - NexaBid',
      page: 'vendor-verification',
      isAuthenticated: req.session.isAuthenticated || false,
      user: req.session.user || null,
      isGuest: true
    });
  } catch (error) {
    res.status(500).render('error', {
      title: 'Error - NexaBid',
      message: 'An error occurred while loading the review page.',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};


// Complete step 1 - basic information
const completeStep1 = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      fullName,
      email,
      phone,
      dob,
      gender,
      businessName,
      businessType,
      panNumber,
      gstNumber, // Optional field
      addressLine1,
      addressLine2,
      city,
      state,
      zip
    } = req.body;

    // Validate required fields (GST is optional)
    if (!firstName || !lastName || !email || !phone || !dob || !gender || 
        !businessName || !businessType || !panNumber || !addressLine1 || 
        !city || !state || !zip) {
      return res.status(400).json({
        message: 'Please fill in all required fields (GST is optional)'
      });
    }

    const userId = req.session.user?._id;
    if (!userId) {
      return res.status(401).json({
        message: 'User not authenticated'
      });
    }

    // Find the user and update their vendor verification data
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Update user's basic info
    user.name = fullName;
    user.phone = phone;
    
    res.json({
      userId: user._id,
      name: user.name,
      phone: user.phone,
      hasVendorVerification: !!user.vendorVerification,
      hasVendorVerificationProgress: !!user.vendorVerificationProgress
    });
    
    // Initialize vendor verification data if it doesn't exist
    if (!user.vendorVerification) {
      user.vendorVerification = {};
    }
    
    // Set step1 data - simplified for testing
    user.vendorVerification.step1 = {
      firstName,
      lastName,
      fullName,
      email,
      phone,
      dob: dob, // Keep as string for now
      gender,
      businessName,
      businessType,
      panNumber,
      gstNumber: gstNumber || null,
      address: {
        line2: addressLine2 || null,
        city,
        state,
        zip
      },
      completedAt: new Date().toISOString()
    };
    
    res.json({
      step1: user.vendorVerification.step1
    });
    
    // Mark step 1 as completed
    if (!user.vendorVerificationProgress) {
      user.vendorVerificationProgress = {};
    }
    user.vendorVerificationProgress.step1Completed = true;
    user.vendorVerificationProgress.currentStep = 2;
    user.vendorVerificationProgress.lastUpdated = new Date();

    // Save to database
    try {
      const savedUser = await user.save();
      res.json({
        userId: savedUser._id,
        name: savedUser.name,
        phone: savedUser.phone,
        hasVendorVerification: !!savedUser.vendorVerification,
        hasVendorVerificationProgress: !!savedUser.vendorVerificationProgress
      });
      
      // Update session user data
      req.session.user.name = savedUser.name;
      req.session.user.phone = savedUser.phone;
      req.session.save();
      
    } catch (saveError) {
      res.status(500).json({
        message: saveError.message,
        name: saveError.name,
        errors: saveError.errors
      });
      throw saveError;
    }

    // Also store in session for immediate access
    req.session.vendorVerificationData = {
      ...req.session.vendorVerificationData,
      step1: user.vendorVerification.step1
    };

    // Save session
    req.session.save((err) => {
      if (err) {
        return res.status(500).json({
          message: 'Failed to save session'
        });
      }

      res.json({
        message: 'Step 1 completed successfully and saved to database',
        redirectUrl: '/vendor/step2-documents'
      });
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to complete step 1',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Complete step 2 - document upload
const completeStep2 = async (req, res) => {
  try {
    const userId = req.session.user?._id;
    if (!userId) {
      return res.status(401).json({
        message: 'User not authenticated'
      });
    }

    // Find the user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Update step 2 completion status
    user.vendorVerificationProgress = {
      ...user.vendorVerificationProgress,
      currentStep: 3,
      lastUpdated: new Date()
    };

    // Mark step 2 as completed in vendor verification
    if (!user.vendorVerification) {
      user.vendorVerification = {};
    }
    user.vendorVerification.step2 = {
      ...user.vendorVerification.step2,
      completedAt: new Date()
    };

    // Save to database
    await user.save();

    res.json({
      message: 'Step 2 completed successfully and saved to database',
      redirectUrl: '/vendor/step3-review'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to complete step 2'
    });
  }
};

// Handle document upload
const uploadDocument = async (req, res) => {
  try {
    const { documentType } = req.body;
    const userId = req.session.user?._id;
    
    if (!userId) {
      return res.status(401).json({
        message: 'Authentication required'
      });
    }
    
    if (!req.file) {
      return res.status(400).json({
        message: 'No file uploaded'
      });
    }
    
    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        message: 'Invalid file type. Please upload PDF, JPG, PNG, DOC, or DOCX files.'
      });
    }
    
    // Validate file size (max 10MB)
    if (req.file.size > 10 * 1024 * 1024) {
      return res.status(400).json({
        message: 'File size must be less than 10MB'
      });
    }
    
    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(__dirname, '../uploads/vendor-documents');
    await fs.mkdir(uploadsDir, { recursive: true });
    
    // Generate unique filename
    const fileExtension = path.extname(req.file.originalname);
    const fileName = `${userId}_${documentType}_${Date.now()}${fileExtension}`;
    const filePath = path.join(uploadsDir, fileName);
    
    // Save file
    await fs.writeFile(filePath, req.file.buffer);
    
    // Update user document in database
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }
    
    // Initialize vendorDocs if it doesn't exist
    if (!user.vendorDocs) {
      user.vendorDocs = [];
    }
    
    // Remove existing document of same type
    user.vendorDocs = user.vendorDocs.filter(doc => doc.type !== documentType);
    
    // Add new document
    user.vendorDocs.push({
      originalName: req.file.originalname,
      uploadedAt: new Date(),
      status: 'pending'
    });
    
    await user.save();
    
    
    res.json({
      message: `${documentType.toUpperCase()} document uploaded successfully`,
      document: {
        originalName: req.file.originalname,
        uploadedAt: new Date()
      }
    });
    
  } catch (error) {
    res.status(500).json({
      message: 'Document upload failed'
    });
  }
};

// Submit vendor verification
const submitVendorVerification = async (req, res) => {
  try {
    const userId = req.session.user?._id;
    
    if (!userId) {
      return res.status(401).json({
        message: 'Authentication required'
      });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }
    
    // Check if all required documents are uploaded
    const requiredDocuments = ['license', 'gst', 'pan', 'dsc'];
    const uploadedDocuments = user.vendorDocs || [];
    const missingDocuments = requiredDocuments.filter(docType => 
      !uploadedDocuments.some(doc => doc.type === docType)
    );
    
    if (missingDocuments.length > 0) {
      return res.status(400).json({
        message: `Please upload the following documents: ${missingDocuments.join(', ').toUpperCase()}`,
        missingDocuments
      });
    }
    
    // Update user verification status
    user.vendorVerified = false; // Will be verified by admin
    user.kycStatus = 'pending';
    user.verificationSubmittedAt = new Date();
    
    // Mark step 3 as completed
    user.vendorVerificationProgress = {
      ...user.vendorVerificationProgress,
      lastUpdated: new Date()
    };

    // Update step 3 in vendor verification
    if (!user.vendorVerification) {
      user.vendorVerification = {};
    }
    user.vendorVerification.step3 = {
      submittedAt: new Date(),
      status: 'pending',
      adminFeedback: null
    };
    
    await user.save();
    
    
    res.json({
      message: 'Vendor verification submitted successfully. Your documents are under review.',
      verificationStatus: {
        status: 'pending',
        submittedAt: new Date()
      }
    });
    
  } catch (error) {
    res.status(500).json({
      message: 'Vendor verification submission failed'
    });
  }
};

// Get vendor verification status
const getVendorVerificationStatus = async (req, res) => {
  try {
    const userId = req.session.user?._id;
    
    if (!userId) {
      return res.status(401).json({
        message: 'Authentication required'
      });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }
    
    res.json({
      userId: user._id,
      hasVendorVerification: !!user.vendorVerification,
      hasVendorVerificationProgress: !!user.vendorVerificationProgress,
      vendorVerification: user.vendorVerification,
      vendorVerificationProgress: user.vendorVerificationProgress
    });
    
    const verificationStatus = {
      vendorVerified: user.vendorVerified || false,
      kycStatus: user.kycStatus || 'none',
      verificationSubmittedAt: user.verificationSubmittedAt || null,
      documents: user.vendorDocs || [],
      vendorVerification: user.vendorVerification || null,
      vendorVerificationProgress: user.vendorVerificationProgress || null,
      progress: {
        total: 4,
        uploaded: (user.vendorDocs || []).length,
        percentage: Math.round(((user.vendorDocs || []).length / 4) * 100)
      }
    };
    
    res.json({
      verificationStatus
    });
    
  } catch (error) {
    res.status(500).json({
      message: 'Failed to get verification status'
    });
  }
};

// Get uploaded documents
const getUploadedDocuments = async (req, res) => {
  try {
    const userId = req.session.user?._id;
    
    if (!userId) {
      return res.status(401).json({
        message: 'Authentication required'
      });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }
    
    const documents = (user.vendorDocs || []).map(doc => ({
      type: doc.type,
      fileName: doc.fileName,
      originalName: doc.originalName,
      uploadedAt: doc.uploadedAt,
      status: doc.status || 'pending'
    }));
    
    res.json({
      documents
    });
    
  } catch (error) {
    res.status(500).json({
      message: 'Failed to get uploaded documents'
    });
  }
};

// Delete document
const deleteDocument = async (req, res) => {
  try {
    const userId = req.session.user?._id;
    const { documentType } = req.params;
    
    if (!userId) {
      return res.status(401).json({
        message: 'Authentication required'
      });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }
    
    // Find and remove document
    const documentIndex = (user.vendorDocs || []).findIndex(doc => doc.type === documentType);
    
    if (documentIndex === -1) {
      return res.status(404).json({
        message: 'Document not found'
      });
    }
    
    const document = user.vendorDocs[documentIndex];
    
    // Delete file from filesystem
    try {
      await fs.unlink(document.filePath);
    } catch (fileError) {
    }
    
    // Remove from database
    user.vendorDocs.splice(documentIndex, 1);
    await user.save();
    
    
    res.json({
      message: `${documentType.toUpperCase()} document deleted successfully`
    });
    
  } catch (error) {
    res.status(500).json({
      message: 'Document deletion failed'
    });
  }
};

module.exports = {
  getVendorStep1Page,
  getVendorStep2Page,
  getVendorStep3Page,
  completeStep1,
  completeStep2,
  uploadDocument,
  submitVendorVerification,
  getVendorVerificationStatus,
  getUploadedDocuments,
  deleteDocument
};
