/**
 * Universal Logout Handler
 * Works on all pages with logout functionality
 */

// Initialize logout functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeLogout();
});

function initializeLogout() {
    // Handle logout button clicks
    const logoutButtons = document.querySelectorAll('#logoutBtn, #footerLogoutBtn, #adminLogoutBtn, #vendorLogoutBtn, a[href*="logout"], button[data-logout]');
    
    logoutButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            handleLogout();
        });
    });
}

async function handleLogout() {
    console.log('Logout function called');
    try {
        // Show confirmation dialog
        const result = await Swal.fire({
            title: 'Logout Confirmation',
            text: 'Are you sure you want to logout?',
            icon: 'question',
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, logout!',
            cancelButtonText: 'Cancel'
        });
        
        // If user cancels, don't proceed with logout
        if (!result.isConfirmed) {
            return;
        }
        
        // Show loading state
        Swal.fire({
            title: 'Logging out...',
            text: 'Please wait while we log you out.',
            icon: 'info',
            didOpen: () => {
                Swal.showLoading();
            }
        });
        
        // Determine the correct logout endpoint based on current page
        let logoutEndpoint = '/auth/logout'; // Default to universal logout
        
        if (window.location.pathname.startsWith('/admin')) {
            logoutEndpoint = '/admin/logout';
        } else if (window.location.pathname.startsWith('/dashboard')) {
            logoutEndpoint = '/dashboard/logout';
        }
        
        
        // Call logout API
        console.log('Calling logout endpoint:', logoutEndpoint);
        const response = await fetch(logoutEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            credentials: 'same-origin'
        });
        
        console.log('Logout response:', response);
        const data = await response.json();
        console.log('Logout data:', data);
        
        if (data.success || data.message === 'Logged out successfully') {
            // Show success message
            Swal.fire({
                title: 'Logged Out Successfully!',
                text: 'You have been logged out successfully.',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false
            }).then(() => {
                // Redirect to appropriate login page
                let redirectUrl = '/auth/login';
                if (window.location.pathname.startsWith('/admin')) {
                    redirectUrl = '/admin/login';
                }
                
                // Clear any cached data
                if (typeof(Storage) !== "undefined") {
                    localStorage.clear();
                    sessionStorage.clear();
                }
                
                // Redirect to login page
                window.location.replace(redirectUrl);
            });
        } else {
            // Show error message
            Swal.fire({
                title: 'Logout Failed',
                text: data.message || 'Failed to logout. Please try again.',
                icon: 'error',
                confirmButtonText: 'OK'
            });
        }
        
    } catch (error) {
        
        // Show error message
        Swal.fire({
            title: 'Logout Error',
            text: 'An error occurred during logout. Please try again.',
            icon: 'error',
            confirmButtonText: 'OK'
        });
    }
}

// Also handle direct logout links (fallback)
document.addEventListener('click', function(e) {
    // Check if clicked element is a logout link
    if (e.target.matches('a[href*="logout"]') || e.target.closest('a[href*="logout"]')) {
        const link = e.target.matches('a[href*="logout"]') ? e.target : e.target.closest('a[href*="logout"]');
        
        // Skip if it's already handled by the button click handler
        if (link.id === 'logoutBtn' || link.id === 'footerLogoutBtn' || link.id === 'adminLogoutBtn' || link.id === 'vendorLogoutBtn' || link.hasAttribute('data-logout')) {
            return;
        }
        
        e.preventDefault();
        handleLogout();
    }
});

// Export for use in other scripts
window.handleLogout = handleLogout;
