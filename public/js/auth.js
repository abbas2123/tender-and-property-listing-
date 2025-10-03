// Authentication JavaScript

// Registration Form Handling
document.addEventListener('DOMContentLoaded', function() {
    
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    
    
    // Registration form handling
    if (registerForm) {
        handleRegistrationForm();
    }
    
    // Login form handling - DISABLED to prevent conflicts
    // if (loginForm) {
    //     handleLoginForm();
    // }
});

// Registration Form Handler
function handleRegistrationForm() {
    const form = document.getElementById('registerForm');
    const registerBtn = document.getElementById('registerBtn');
    const passwordToggle = document.getElementById('passwordToggle');
    const confirmPasswordToggle = document.getElementById('confirmPasswordToggle');
    const googleSignUp = document.getElementById('googleSignUp');
    
    // Password toggle functionality
    if (passwordToggle) {
        passwordToggle.addEventListener('click', function() {
            togglePassword('password', passwordToggle);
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
        
        try {
            // Get form data
            const formData = new FormData(form);
            const data = {
                fullName: formData.get('fullName'),
                email: formData.get('email'),
                password: formData.get('password'),
                confirmPassword: formData.get('confirmPassword'),
                termsCheck: formData.get('termsCheck')
            };
            
            
            // Make API call
            const response = await fetch('/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (result.success) {
                swal("Account Created!", "Your account has been created successfully. Sending verification code...", "success");
                // Redirect to verification page
                setTimeout(() => {
                    window.location.href = result.redirect || '/auth/verification';
                }, 2000);
            } else {
                swal("Registration Failed!", result.message || "Registration failed. Please try again.", "error");
            }
            
        } catch (error) {
            swal("Registration Failed!", error.message || "Registration failed. Please try again.", "error");
        }
        
        // Validate form
        if (!validateRegistrationForm()) {
            return;
        }
        
        // Show loading state
        showLoadingState(registerBtn, true);
        
        try {
            // Get form data
            const formData = new FormData(form);
            const data = {
                fullName: formData.get('fullName'),
                email: formData.get('email'),
                password: formData.get('password'),
                confirmPassword: formData.get('confirmPassword'),
                termsCheck: formData.get('termsCheck')
            };
            
            // Make API call
            await simulateRegistration(data);
            
            // After successful registration, automatically send OTP
            await Swal.fire({
                icon: 'success',
                title: 'Account Created!',
                text: 'Your account has been created successfully. Sending verification code...',
                timer: 2000,
                timerProgressBar: true
            });
            await handleOtpRequest();
            
        } catch (error) {
            // Check if it's a duplicate user error
            if (error.message.includes('already exists') || error.message.includes('Email already')) {
                await Swal.fire({
                    icon: 'error',
                    title: 'User Already Exists!',
                    text: 'An account with this email already exists. Please try logging in instead.',
                    confirmButtonText: 'Go to Login',
                    cancelButtonText: 'Try Different Email'
                }).then((result) => {
                    if (result.isConfirmed) {
                        window.location.href = '/login';
                    }
                });
            } else {
                await Swal.fire({
                    icon: 'error',
                    title: 'Registration Failed!',
                    text: error.message || 'Registration failed. Please try again.',
                    confirmButtonText: 'Try Again'
                });
            }
        } finally {
            showLoadingState(registerBtn, false);
        }
    });
    
    // Google Sign Up
    if (googleSignUp) {
        googleSignUp.addEventListener('click', function() {
            handleGoogleSignUp();
        });
    }
}

// Login Form Handler
function handleLoginForm() {
    const form = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');
    const passwordToggle = document.getElementById('passwordToggle');
    const googleSignIn = document.getElementById('googleSignIn');
    
    // Password toggle functionality
    if (passwordToggle) {
        passwordToggle.addEventListener('click', function() {
            togglePassword('password', passwordToggle);
        });
    }
    
    // Form submission
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            try {
                // Get form data
                const formData = new FormData(form);
                const data = {
                    email: formData.get('email'),
                    password: formData.get('password'),
                    rememberMe: formData.get('rememberMe')
                };
                
                
                // Make API call
                const response = await fetch('/auth/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Welcome back!',
                        text: `Hello ${data.email.split('@')[0]}! You have successfully logged in.`,
                        timer: 2000,
                        timerProgressBar: true
                    });
                    setTimeout(() => {
                        window.location.href = result.redirect || '/dashboard';
                    }, 2000);
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Login Failed!',
                        text: result.message || "Login failed. Please try again.",
                        confirmButtonText: 'Try Again'
                    });
                }
                
            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'Login Failed!',
                    text: error.message || "Login failed. Please try again.",
                    confirmButtonText: 'Try Again'
                });
            }
            
            // Validate form
            if (!validateLoginForm()) {
                return;
            }
            
            // Show loading state
            showLoadingState(loginBtn, true);
            
            try {
                // Get form data
                const formData = new FormData(form);
                const data = {
                    email: formData.get('email'),
                    password: formData.get('password'),
                    rememberMe: formData.get('rememberMe')
                };
                
                // First try regular login
                try {
                    const result = await simulateLogin(data);
                    // Show welcome message with SweetAlert
                    await Swal.fire({
                        icon: 'success',
                        title: 'Welcome back!',
                        text: `Hello ${data.email.split('@')[0]}! You have successfully logged in.`,
                        timer: 2000,
                        timerProgressBar: true
                    });
                    setTimeout(() => {
                        window.location.href = result.redirect || '/dashboard';
                    }, 2000);
                    return;
                } catch (loginError) {
                    // If login fails, automatically send OTP
                    await handleOtpRequest();
                }
                
            } catch (error) {
                // Check if it's a wrong credentials error
                if (error.message.includes('Invalid') || error.message.includes('wrong') || error.message.includes('incorrect')) {
                    await Swal.fire({
                        icon: 'error',
                        title: 'Wrong Credentials!',
                        text: 'The email or password you entered is incorrect. Please try again.',
                        confirmButtonText: 'Try Again'
                    });
                } else {
                    await Swal.fire({
                        icon: 'error',
                        title: 'Login Failed!',
                        text: error.message || 'Authentication failed. Please try again.',
                        confirmButtonText: 'Try Again'
                    });
                }
            } finally {
                showLoadingState(loginBtn, false);
            }
        });
    }
    
    // Google Sign In
    if (googleSignIn) {
        googleSignIn.addEventListener('click', function() {
            handleGoogleSignIn();
        });
    } else {
    }
}

// Password Toggle Function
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

// Registration Form Validation
function validateRegistrationForm() {
    const fullName = document.getElementById('fullName');
    const email = document.getElementById('email');
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirmPassword');
    const termsCheck = document.getElementById('termsCheck');
    
    let isValid = true;
    
    // Clear previous validation
    clearValidation();
    
    // Full Name validation
    if (!fullName.value.trim()) {
        showFieldError(fullName, 'Full name is required');
        isValid = false;
    } else if (fullName.value.trim().length < 2) {
        showFieldError(fullName, 'Full name must be at least 2 characters');
        isValid = false;
    } else {
        showFieldSuccess(fullName);
    }
    
    // Email validation
    if (!email.value.trim()) {
        showFieldError(email, 'Email is required');
        isValid = false;
    } else if (!isValidEmail(email.value)) {
        showFieldError(email, 'Please enter a valid email address');
        isValid = false;
    } else {
        showFieldSuccess(email);
    }
    
    // Password validation
    if (!password.value) {
        showFieldError(password, 'Password is required');
        isValid = false;
    } else if (password.value.length < 8) {
        showFieldError(password, 'Password must be at least 8 characters');
        isValid = false;
    } else if (!isStrongPassword(password.value)) {
        showFieldError(password, 'Password must contain at least one uppercase letter, one lowercase letter, and one number');
        isValid = false;
    } else {
        showFieldSuccess(password);
    }
    
    // Confirm Password validation
    if (!confirmPassword.value) {
        showFieldError(confirmPassword, 'Please confirm your password');
        isValid = false;
    } else if (password.value !== confirmPassword.value) {
        showFieldError(confirmPassword, 'Passwords do not match');
        isValid = false;
    } else {
        showFieldSuccess(confirmPassword);
    }
    
    // Terms and Conditions validation
    if (!termsCheck.checked) {
        showFieldError(termsCheck, 'You must agree to the Terms and Conditions');
        isValid = false;
    } else {
        showFieldSuccess(termsCheck);
    }
    
    return isValid;
}

// Login Form Validation
function validateLoginForm() {
    const email = document.getElementById('email');
    const password = document.getElementById('password');
    
    let isValid = true;
    
    // Clear previous validation
    clearValidation();
    
    // Email validation
    if (!email.value.trim()) {
        showFieldError(email, 'Email is required');
        isValid = false;
    } else if (!isValidEmail(email.value)) {
        showFieldError(email, 'Please enter a valid email address');
        isValid = false;
    } else {
        showFieldSuccess(email);
    }
    
    // Password validation
    if (!password.value) {
        showFieldError(password, 'Password is required');
        isValid = false;
    } else {
        showFieldSuccess(password);
    }
    
    return isValid;
}

// Utility Functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isStrongPassword(password) {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    return hasUpperCase && hasLowerCase && hasNumbers;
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
    const fields = document.querySelectorAll('.form-control, .form-check-input');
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

// Simulate API calls
async function simulateRegistration(data) {
    try {
        const response = await fetch('/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            return result;
        } else {
            throw new Error(result.message || 'Registration failed');
        }
    } catch (error) {
        throw new Error(error.message || 'Network error. Please try again.');
    }
}

async function simulateLogin(data) {
    try {
        const response = await fetch('/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            return result;
        } else {
            throw new Error(result.message || 'Login failed');
        }
    } catch (error) {
        throw new Error(error.message || 'Network error. Please try again.');
    }
}

// Google Authentication Handlers
function handleGoogleSignUp() {
    // Redirect to Google OAuth
    window.location.href = '/auth/google';
}

function handleGoogleSignIn() {
    // Redirect to Google OAuth
    window.location.href = '/auth/google';
}

// OTP Request Handler - now integrated into login/register forms

async function handleOtpRequest() {
    const emailInput = document.getElementById('email');
    
    // Validate email
    if (!emailInput.value || !isValidEmail(emailInput.value)) {
        showErrorMessage('Please enter a valid email address first.');
        emailInput.focus();
        return;
    }
    
    try {
        // Call the OTP request API
        const response = await fetch('/request-otp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: emailInput.value })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Show success message with simple swal
            swal("Code Sent!", "Verification code has been sent to your email. Please check your inbox.", "success");
            
            // Redirect to verification page
            setTimeout(() => {
                window.location.href = result.redirect || '/auth/verification';
            }, 2000);
        } else {
            swal("Failed to Send Code!", result.message || "Failed to send verification code. Please try again.", "error");
        }
        
    } catch (error) {
        swal("Network Error!", "Failed to send verification code. Please check your connection and try again.", "error");
    }
}