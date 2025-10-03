// Vendor Verification Middleware
// Ensures users can only access vendor verification steps in sequence

const checkVendorStepCompletion = (requiredStep) => {
  return (req, res, next) => {
    const session = req.session;
    const vendorProgress = session.vendorVerificationProgress || {};
    
    // Check if user is trying to access a step they haven't completed prerequisites for
    if (requiredStep === 2 && !vendorProgress.step1Completed) {
      req.flash('error', 'Please complete Step 1 (Basic Information) before proceeding to Step 2.');
      return res.redirect('/vendor/step1-basic-info');
    }
    
    if (requiredStep === 3 && !vendorProgress.step2Completed) {
      req.flash('error', 'Please complete Step 2 (Document Upload) before proceeding to Step 3.');
      return res.redirect('/vendor/step2-documents');
    }
    
    next();
  };
};

const markStepCompleted = (stepNumber) => {
  return (req, res, next) => {
    const session = req.session;
    if (!session.vendorVerificationProgress) {
      session.vendorVerificationProgress = {};
    }
    
    // Mark the current step as completed
    session.vendorVerificationProgress[`step${stepNumber}Completed`] = true;
    session.vendorVerificationProgress.currentStep = stepNumber + 1;
    
    // Save session
    session.save((err) => {
      if (err) {
      }
      next();
    });
  };
};

const resetVendorProgress = (req, res, next) => {
  const session = req.session;
  session.vendorVerificationProgress = {
    currentStep: 1
  };
  
  session.save((err) => {
    if (err) {
    }
    next();
  });
};

module.exports = {
  checkVendorStepCompletion,
  markStepCompleted,
  resetVendorProgress
};
