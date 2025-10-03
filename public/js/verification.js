// Verification Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const verificationForm = document.getElementById('verificationForm');
    const verifyBtn = document.getElementById('verifyBtn');
    const resendBtn = document.getElementById('resendBtn');
    const codeInputs = document.querySelectorAll('.code-input');
    
    // Initialize verification functionality
    initializeVerification();
    
    // Form submission
    if (verificationForm) {
        verificationForm.addEventListener('submit', handleVerification);
    }
    
    // Resend code button
    if (resendBtn) {
        resendBtn.addEventListener('click', handleResendCode);
    }
});

// Initialize verification functionality
function initializeVerification() {
    const codeInputs = document.querySelectorAll('.code-input');
    
    // Add event listeners to each input
    codeInputs.forEach((input, index) => {
        // Handle input events
        input.addEventListener('input', function(e) {
            handleCodeInput(e, index);
        });
        
        // Handle keydown events
        input.addEventListener('keydown', function(e) {
            handleKeyDown(e, index);
        });
        
        // Handle paste events
        input.addEventListener('paste', function(e) {
            handlePaste(e, index);
        });
        
        // Handle focus events
        input.addEventListener('focus', function() {
            input.select();
        });
    });
}

// Handle code input
function handleCodeInput(event, currentIndex) {
    const input = event.target;
    const value = input.value;
    
    // Only allow numbers
    if (!/^\d*$/.test(value)) {
        input.value = value.replace(/\D/g, '');
        return;
    }
    
    // Limit to 1 character
    if (value.length > 1) {
        input.value = value.slice(0, 1);
    }
    
    // Add filled class for animation
    if (input.value) {
        input.classList.add('filled');
        setTimeout(() => input.classList.remove('filled'), 300);
    }
    
    // Move to next input if current is filled
    if (input.value && currentIndex < 5) {
        const nextInput = document.getElementById(`digit${currentIndex + 2}`);
        if (nextInput) {
            nextInput.focus();
        }
    }
    
    // Check if all fields are filled
    checkAllFieldsFilled();
}

// Handle keydown events
function handleKeyDown(event, currentIndex) {
    const input = event.target;
    
    // Handle backspace
    if (event.key === 'Backspace') {
        if (!input.value && currentIndex > 0) {
            // Move to previous input
            const prevInput = document.getElementById(`digit${currentIndex}`);
            if (prevInput) {
                prevInput.focus();
            }
        }
    }
    
    // Handle arrow keys
    if (event.key === 'ArrowLeft' && currentIndex > 0) {
        const prevInput = document.getElementById(`digit${currentIndex}`);
        if (prevInput) {
            prevInput.focus();
        }
    }
    
    if (event.key === 'ArrowRight' && currentIndex < 5) {
        const nextInput = document.getElementById(`digit${currentIndex + 2}`);
        if (nextInput) {
            nextInput.focus();
        }
    }
}

// Handle paste events
function handlePaste(event, startIndex) {
    event.preventDefault();
    
    const pastedData = (event.clipboardData || window.clipboardData).getData('text');
    const digits = pastedData.replace(/\D/g, '').slice(0, 6);
    
    // Fill inputs with pasted digits
    for (let i = 0; i < digits.length && (startIndex + i) < 6; i++) {
        const input = document.getElementById(`digit${startIndex + i + 1}`);
        if (input) {
            input.value = digits[i];
            input.classList.add('filled');
            setTimeout(() => input.classList.remove('filled'), 300);
        }
    }
    
    // Focus on the next empty input or the last filled input
    const nextEmptyIndex = digits.length + startIndex;
    if (nextEmptyIndex < 6) {
        const nextInput = document.getElementById(`digit${nextEmptyIndex + 1}`);
        if (nextInput) {
            nextInput.focus();
        }
    } else {
        const lastInput = document.getElementById('digit6');
        if (lastInput) {
            lastInput.focus();
        }
    }
    
    checkAllFieldsFilled();
}

// Check if all fields are filled
function checkAllFieldsFilled() {
    const codeInputs = document.querySelectorAll('.code-input');
    const allFilled = Array.from(codeInputs).every(input => input.value);
    
    const verifyBtn = document.getElementById('verifyBtn');
    if (verifyBtn) {
        verifyBtn.disabled = !allFilled;
    }
}

// Handle verification form submission
async function handleVerification(event) {
    event.preventDefault();
    
    const verifyBtn = document.getElementById('verifyBtn');
    const codeInputs = document.querySelectorAll('.code-input');
    
    // Get the verification code
    const code = Array.from(codeInputs).map(input => input.value).join('');
    
    // Validate code
    if (code.length !== 6) {
        showErrorMessage('Please enter a complete 6-digit code.');
        return;
    }
    
    // Show loading state
    showLoadingState(verifyBtn, true);
    
    try {
        // Call the actual API
        const response = await fetch('/auth/verify-otp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ code }),
            credentials: 'same-origin' // Include cookies
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Show success message with SweetAlert2
            Swal.fire({
                icon: 'success',
                title: 'Success!',
                text: result.message,
                timer: 2000,
                showConfirmButton: false
            }).then(() => {
                // Redirect to dashboard or next page
                window.location.href = result.redirect || '/dashboard';
            });
        } else {
            // Show error animation
            showCodeError();
            
            // Show error message with SweetAlert2
            Swal.fire({
                icon: 'error',
                title: 'Verification Failed',
                text: result.message,
                confirmButtonText: 'Try Again'
            });
            
            // Clear all inputs
            clearAllInputs();
        }
        
    } catch (error) {
        // Show error animation
        showCodeError();
        
        // Show error message with SweetAlert2
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Verification failed. Please try again.',
            confirmButtonText: 'OK'
        });
        
        // Clear all inputs
        clearAllInputs();
    } finally {
        showLoadingState(verifyBtn, false);
    }
}

// Handle resend code
async function handleResendCode() {
    const resendBtn = document.getElementById('resendBtn');
    
    // Show loading state
    showLoadingState(resendBtn, true);
    
    try {
        // Call the actual API
        const response = await fetch('/auth/resend-otp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'same-origin' // Include cookies
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Show success message with SweetAlert2
            Swal.fire({
                icon: 'success',
                title: 'Code Resent!',
                text: result.message,
                timer: 2000,
                showConfirmButton: false
            });
            
            // Clear all inputs
            clearAllInputs();
            
            // Focus on first input
            const firstInput = document.getElementById('digit1');
            if (firstInput) {
                firstInput.focus();
            }
            
            // If redirect is provided, follow it
            if (result.redirect) {
                setTimeout(() => {
                    window.location.href = result.redirect;
                }, 2000);
            }
        } else {
            // Show error message with SweetAlert2
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: result.message,
                confirmButtonText: 'OK'
            });
        }
        
    } catch (error) {
        // Show error message with SweetAlert2
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to resend code. Please try again.',
            confirmButtonText: 'OK'
        });
    } finally {
        showLoadingState(resendBtn, false);
    }
}

// Show code error animation
function showCodeError() {
    const codeInputs = document.querySelectorAll('.code-input');
    
    codeInputs.forEach(input => {
        input.classList.add('error');
        setTimeout(() => input.classList.remove('error'), 500);
    });
}

// Clear all inputs
function clearAllInputs() {
    const codeInputs = document.querySelectorAll('.code-input');
    
    codeInputs.forEach(input => {
        input.value = '';
        input.classList.remove('success', 'error', 'filled');
    });
    
    // Focus on first input
    const firstInput = document.getElementById('digit1');
    if (firstInput) {
        firstInput.focus();
    }
    
    // Disable verify button
    const verifyBtn = document.getElementById('verifyBtn');
    if (verifyBtn) {
        verifyBtn.disabled = true;
    }
}

// Show loading state
function showLoadingState(button, isLoading) {
    const btnText = button.querySelector('.btn-text');
    const btnLoading = button.querySelector('.btn-loading');
    
    // Safety check - if elements don't exist, just handle the button state
    if (!btnText || !btnLoading) {
        if (isLoading) {
            button.disabled = true;
            button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Loading...';
        } else {
            button.disabled = false;
            button.innerHTML = button.getAttribute('data-original-text') || 'Resend code';
        }
        return;
    }
    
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

// Show success message
function showSuccessMessage(message) {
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

// Show error message
function showErrorMessage(message) {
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

// Note: Real API calls are now used instead of simulation functions
