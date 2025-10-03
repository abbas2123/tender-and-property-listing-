// Check Email JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Add any interactive functionality if needed
    
    // Optional: Add auto-redirect after a certain time
    // setTimeout(() => {
    //     window.location.href = '/login';
    // }, 30000); // 30 seconds
});

// Optional: Add keyboard navigation
document.addEventListener('keydown', function(e) {
    // Allow Enter key to trigger back to login
    if (e.key === 'Enter') {
        const backToLoginBtn = document.querySelector('.back-to-login-btn');
        if (backToLoginBtn) {
            backToLoginBtn.click();
        }
    }
    
    // Allow Escape key to go back to login
    if (e.key === 'Escape') {
        window.location.href = '/login';
    }
});
