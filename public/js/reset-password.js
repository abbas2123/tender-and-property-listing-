// Reset Password JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const resetPasswordForm = document.getElementById('resetPasswordForm');
    if (resetPasswordForm) {
        handleResetPasswordForm();
    }
});

function handleResetPasswordForm() {
    const form = document.getElementById('resetPasswordForm');
    const newPasswordInput = document.getElementById('newPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const newPasswordToggle = document.getElementById('newPasswordToggle');
    const confirmPasswordToggle = document.getElementById('confirmPasswordToggle');
    const resetPasswordBtn = document.getElementById('resetPasswordBtn');

    // Password toggle functionality
    if (newPasswordToggle) {
        newPasswordToggle.addEventListener('click', function() {
            togglePassword('newPassword', newPasswordToggle);
        });
    }
    
    if (confirmPasswordToggle) {
        confirmPasswordToggle.addEventListener('click', function() {
            togglePassword('confirmPassword', confirmPasswordToggle);
        });
    }

    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Validate form
        if (!validateResetPasswordForm()) {
            return;
        }
        
        // Show loading state
        showLoadingState(resetPasswordBtn, true);
        
        try {
            // Get form data
            const formData = new FormData(form);
            const data = {
                newPassword: formData.get('newPassword'),
                confirmPassword: formData.get('confirmPassword'),
                token: getResetTokenFromURL() // Get token from URL parameters
            };
            
            // Call the reset password API
            const response = await fetch('/auth/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Show success message
                showSuccessMessage(result.message);
                
                // Redirect to login page after a delay with preventBack parameter
                setTimeout(() => {
                    window.location.href = '/login?preventBack=true';
                }, 2000);
            } else {
                showErrorMessage(result.message);
            }
            
        } catch (error) {
            showErrorMessage('Failed to reset password. Please try again.');
        } finally {
            showLoadingState(resetPasswordBtn, false);
        }
    });
}

// Generic password toggle function
function togglePassword(inputId, toggleBtn) {
    const input = document.getElementById(inputId);
    const icon = toggleBtn.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Form validation
function validateResetPasswordForm() {
    const newPasswordInput = document.getElementById('newPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    // Clear previous validation
    clearValidation();
    
    let isValid = true;
    
    // New Password validation
    if (!newPasswordInput.value) {
        showFieldError(newPasswordInput, 'New password is required');
        isValid = false;
    } else if (newPasswordInput.value.length < 8) {
        showFieldError(newPasswordInput, 'Password must be at least 8 characters long');
        isValid = false;
    } else if (!isStrongPassword(newPasswordInput.value)) {
        showFieldError(newPasswordInput, 'Password must include uppercase, lowercase, numbers, and symbols');
        isValid = false;
    } else {
        showFieldSuccess(newPasswordInput);
    }
    
    // Confirm Password validation
    if (!confirmPasswordInput.value) {
        showFieldError(confirmPasswordInput, 'Please confirm your password');
        isValid = false;
    } else if (newPasswordInput.value !== confirmPasswordInput.value) {
        showFieldError(confirmPasswordInput, 'Passwords do not match');
        isValid = false;
    } else {
        showFieldSuccess(confirmPasswordInput);
    }
    
    return isValid;
}

// Utility functions
function isStrongPassword(password) {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSymbols = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    return hasUpperCase && hasLowerCase && hasNumbers && hasSymbols;
}

function getResetTokenFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('token');
}

function showFieldError(field, message) {
    field.classList.add('is-invalid');
    field.classList.remove('is-valid');
    
    // Remove existing feedback
    const existingFeedback = field.parentNode.querySelector('.invalid-feedback');
    if (existingFeedback) {
        existingFeedback.remove();
    }
    
    // Add new feedback
    const feedback = document.createElement('div');
    feedback.className = 'invalid-feedback';
    feedback.textContent = message;
    field.parentNode.appendChild(feedback);
}

function showFieldSuccess(field) {
    field.classList.add('is-valid');
    field.classList.remove('is-invalid');
    
    // Remove existing feedback
    const existingFeedback = field.parentNode.querySelector('.invalid-feedback');
    if (existingFeedback) {
        existingFeedback.remove();
    }
}

function clearValidation() {
    const fields = document.querySelectorAll('.form-control');
    fields.forEach(field => {
        field.classList.remove('is-valid', 'is-invalid');
        const feedback = field.parentNode.querySelector('.invalid-feedback, .valid-feedback');
        if (feedback) {
            feedback.remove();
        }
    });
}

function showLoadingState(button, isLoading) {
    const btnText = button.querySelector('.btn-text');
    const btnLoading = button.querySelector('.btn-loading');
    
    if (isLoading) {
        button.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
    } else {
        button.disabled = false;
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
    }
}

function showSuccessMessage(message) {
    // Create success alert
    const alert = document.createElement('div');
    alert.className = 'alert alert-success alert-dismissible fade show position-fixed';
    alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alert.innerHTML = `
        <i class="fas fa-check-circle me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alert);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 5000);
}

function showErrorMessage(message) {
    // Create error alert
    const alert = document.createElement('div');
    alert.className = 'alert alert-danger alert-dismissible fade show position-fixed';
    alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alert.innerHTML = `
        <i class="fas fa-exclamation-circle me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alert);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 5000);
}
