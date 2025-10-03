// Dashboard JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
});

function initializeDashboard() {
    // Initialize search functionality
    initializeSearch();
    
    // Initialize notifications
    initializeNotifications();
    
    // Initialize quick actions
    initializeQuickActions();
    
    // Initialize property and tender interactions
    initializeCardInteractions();
    
    // Initialize logout functionality
    initializeLogout();
}


// Search functionality
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const query = e.target.value.trim();
            
            if (query.length > 2) {
                // Simulate search with debouncing
                clearTimeout(this.searchTimeout);
                this.searchTimeout = setTimeout(() => {
                    performSearch(query);
                }, 300);
            }
        });
        
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = e.target.value.trim();
                if (query) {
                    performSearch(query);
                }
            }
        });
    }
}

function performSearch(query) {
    
    // In a real application, you would make an API call here
    // For now, we'll just show a message
    showSearchResults(query);
}

function showSearchResults(query) {
    // Create a simple search results display
    const resultsContainer = document.createElement('div');
    resultsContainer.className = 'search-results position-absolute bg-dark border border-secondary rounded p-3';
    resultsContainer.style.cssText = 'top: 100%; left: 0; right: 0; z-index: 1000; max-height: 300px; overflow-y: auto;';
    resultsContainer.innerHTML = `
        <div class="text-white">
            <h6>Search Results for "${query}"</h6>
            <div class="list-group list-group-flush">
                <a href="#" class="list-group-item list-group-item-action bg-dark text-white border-secondary">
                    <i class="fas fa-home me-2"></i>Properties (3 results)
                </a>
                <a href="#" class="list-group-item list-group-item-action bg-dark text-white border-secondary">
                    <i class="fas fa-file-contract me-2"></i>Tenders (2 results)
                </a>
                <a href="#" class="list-group-item list-group-item-action bg-dark text-white border-secondary">
                    <i class="fas fa-building me-2"></i>Vendors (1 result)
                </a>
            </div>
        </div>
    `;
    
    // Remove existing results
    const existingResults = document.querySelector('.search-results');
    if (existingResults) {
        existingResults.remove();
    }
    
    // Add new results
    const searchContainer = document.querySelector('.search-container');
    if (searchContainer) {
        searchContainer.style.position = 'relative';
        searchContainer.appendChild(resultsContainer);
        
        // Remove results when clicking outside
        document.addEventListener('click', function(e) {
            if (!searchContainer.contains(e.target)) {
                resultsContainer.remove();
            }
        });
    }
}

// Notifications functionality
function initializeNotifications() {
    const notificationBtn = document.getElementById('notificationBtn');
    
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            showNotifications();
        });
    }
}

function showNotifications() {
    // Create notifications dropdown
    const notificationsDropdown = document.createElement('div');
    notificationsDropdown.className = 'notifications-dropdown position-absolute bg-dark border border-secondary rounded p-3';
    notificationsDropdown.style.cssText = 'top: 100%; right: 0; z-index: 1000; width: 300px; max-height: 400px; overflow-y: auto;';
    notificationsDropdown.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="text-white mb-0">Notifications</h6>
            <button class="btn btn-sm btn-outline-secondary" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="list-group list-group-flush">
            <div class="list-group-item bg-dark text-white border-secondary">
                <div class="d-flex align-items-start">
                    <i class="fas fa-bell text-warning me-2 mt-1"></i>
                    <div>
                        <h6 class="mb-1">New Tender Available</h6>
                        <p class="mb-1 small text-muted">Construction project in Kochi</p>
                        <small class="text-muted">2 hours ago</small>
                    </div>
                </div>
            </div>
            <div class="list-group-item bg-dark text-white border-secondary">
                <div class="d-flex align-items-start">
                    <i class="fas fa-home text-info me-2 mt-1"></i>
                    <div>
                        <h6 class="mb-1">Property Update</h6>
                        <p class="mb-1 small text-muted">New property added to your watchlist</p>
                        <small class="text-muted">4 hours ago</small>
                    </div>
                </div>
            </div>
            <div class="list-group-item bg-dark text-white border-secondary">
                <div class="d-flex align-items-start">
                    <i class="fas fa-check-circle text-success me-2 mt-1"></i>
                    <div>
                        <h6 class="mb-1">Verification Complete</h6>
                        <p class="mb-1 small text-muted">Your vendor verification is complete</p>
                        <small class="text-muted">1 day ago</small>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing dropdown
    const existingDropdown = document.querySelector('.notifications-dropdown');
    if (existingDropdown) {
        existingDropdown.remove();
    }
    
    // Add new dropdown
    const notificationContainer = document.querySelector('#notificationBtn').parentElement;
    notificationContainer.style.position = 'relative';
    notificationContainer.appendChild(notificationsDropdown);
    
    // Remove dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!notificationContainer.contains(e.target)) {
            notificationsDropdown.remove();
        }
    });
}

// Quick actions functionality
function initializeQuickActions() {
    const createPropertiesBtn = document.querySelector('.quick-actions-sidebar .btn-primary:first-of-type');
    const exploreTendersBtn = document.querySelector('.quick-actions-sidebar .btn-primary:nth-of-type(2)');
    const becomeVendorBtn = document.querySelector('.quick-actions-sidebar .btn-secondary');
    
    if (createPropertiesBtn) {
        createPropertiesBtn.addEventListener('click', function() {
            handleCreateProperties();
        });
    }
    
    if (exploreTendersBtn) {
        exploreTendersBtn.addEventListener('click', function() {
            handleExploreTenders();
        });
    }
    
    if (becomeVendorBtn) {
        becomeVendorBtn.addEventListener('click', function() {
            handleBecomeVendor();
        });
    }
}

function handleCreateProperties() {
    // In a real application, this would redirect to a property creation page
    showMessage('Redirecting to property creation page...', 'info');
    
    // Simulate redirect after a short delay
    setTimeout(() => {
        window.location.href = '/properties/create';
    }, 1000);
}

function handleExploreTenders() {
    // In a real application, this would redirect to the tenders page
    showMessage('Redirecting to tenders page...', 'info');
    
    // Simulate redirect after a short delay
    setTimeout(() => {
        window.location.href = '/tenders';
    }, 1000);
}

function handleBecomeVendor() {
    // In a real application, this would redirect to vendor verification
    showMessage('Redirecting to vendor verification...', 'info');
    
    // Simulate redirect after a short delay
    setTimeout(() => {
        window.location.href = '/vendor/verification';
    }, 1000);
}

// Card interactions
function initializeCardInteractions() {
    // Property cards
    const propertyCards = document.querySelectorAll('.property-card');
    propertyCards.forEach(card => {
        card.addEventListener('click', function() {
            const title = this.querySelector('.property-title').textContent;
            handlePropertyClick(title);
        });
    });
    
    // Tender cards
    const tenderCards = document.querySelectorAll('.tender-card');
    tenderCards.forEach(card => {
        card.addEventListener('click', function() {
            const title = this.querySelector('.tender-title').textContent;
            handleTenderClick(title);
        });
    });
}

function handlePropertyClick(propertyTitle) {
    showMessage(`Viewing details for: ${propertyTitle}`, 'info');
    
    // In a real application, this would redirect to property details
    setTimeout(() => {
        window.location.href = '/properties/details';
    }, 1000);
}

function handleTenderClick(tenderTitle) {
    showMessage(`Viewing details for: ${tenderTitle}`, 'info');
    
    // In a real application, this would redirect to tender details
    setTimeout(() => {
        window.location.href = '/tenders/details';
    }, 1000);
}

// Logout functionality
function initializeLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            handleLogout();
        });
    }
}

async function handleLogout() {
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
    
    try {
        // Show loading state
        Swal.fire({
            title: 'Logging out...',
            text: 'Please wait while we log you out.',
            icon: 'info',
            didOpen: () => {
                Swal.showLoading();
            }
        });
        
        
        // Call logout API
        const response = await fetch('/dashboard/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        const result = await response.json();
        
        if (result.success || result.message === 'Logout successful') {
            // Show success message
            Swal.fire({
                title: 'Logged Out Successfully!',
                text: 'You have been logged out successfully.',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false
            }).then(() => {
                // Redirect to login page
                window.location.replace('/auth/login');
            });
        } else {
            // Show error message
            Swal.fire({
                title: 'Logout Failed',
                text: result.message || 'Failed to logout. Please try again.',
                icon: 'error',
                confirmButtonText: 'OK'
            });
        }
        
    } catch (error) {
        Swal.fire({
            title: 'Logout Error',
            text: 'An error occurred while logging out. Please try again.',
            icon: 'error',
            confirmButtonText: 'OK'
        });
    }
}

// Utility functions
function showMessage(message, type = 'info') {
    let alertClass, icon;
    
    switch(type) {
        case 'success':
            alertClass = 'alert-success';
            icon = 'fas fa-check-circle';
            break;
        case 'error':
            alertClass = 'alert-danger';
            icon = 'fas fa-exclamation-circle';
            break;
        case 'warning':
            alertClass = 'alert-warning';
            icon = 'fas fa-exclamation-triangle';
            break;
        case 'info':
        default:
            alertClass = 'alert-info';
            icon = 'fas fa-info-circle';
            break;
    }
    
    const alert = document.createElement('div');
    alert.className = `alert ${alertClass} alert-dismissible fade show position-fixed`;
    alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alert.innerHTML = `
        <i class="${icon} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alert);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 3000);
}
