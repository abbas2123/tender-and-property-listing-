// Universal Load More functionality for all pages
class LoadMoreHandler {
    constructor(config) {
        this.config = {
            buttonId: 'load-more-btn',
            containerSelector: '.load-more-container',
            itemsContainerSelector: '.items-container',
            apiEndpoint: '',
            itemsPerPage: 6,
            ...config
        };
        
        this.loadedPages = new Set();
        this.currentPage = 1;
        this.init();
    }
    
    init() {
        this.loadMoreBtn = document.getElementById(this.config.buttonId);
        this.container = document.querySelector(this.config.containerSelector);
        this.itemsContainer = document.querySelector(this.config.itemsContainerSelector);
        
        if (this.loadMoreBtn) {
            this.loadMoreBtn.addEventListener('click', () => {
                const nextPage = this.loadMoreBtn.getAttribute('data-page');
                this.loadMore(nextPage);
            });
        }
    }
    
    async loadMore(page) {
        // Prevent loading the same page multiple times
        if (this.loadedPages.has(page)) {
            return;
        }
        
        // Prevent multiple simultaneous requests
        if (this.loadMoreBtn.disabled) {
            return;
        }
        
        // Show loading state
        this.showLoadingState();
        
        try {
            const response = await fetch(this.config.apiEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ page: page })
            });
            const data = await response.json();
            
            if (data.success) {
                // Mark page as loaded
                this.loadedPages.add(page);
                
                // Append new items to the container
                this.appendItems(data.items || data.tenders || data.properties);
                
                // Update pagination
                this.updatePagination(data.pagination);
            } else {
                this.showError('Failed to load more items. Please try again.');
            }
        } catch (error) {
            console.error('Load more error:', error);
            this.showError('Failed to load more items. Please try again.');
        } finally {
            this.hideLoadingState();
        }
    }
    
    showLoadingState() {
        const btnText = this.loadMoreBtn.querySelector('.btn-text');
        const spinner = this.loadMoreBtn.querySelector('.spinner-border');
        
        if (btnText) btnText.classList.add('d-none');
        if (spinner) spinner.classList.remove('d-none');
        this.loadMoreBtn.disabled = true;
    }
    
    hideLoadingState() {
        const btnText = this.loadMoreBtn.querySelector('.btn-text');
        const spinner = this.loadMoreBtn.querySelector('.spinner-border');
        
        if (btnText) btnText.classList.remove('d-none');
        if (spinner) spinner.classList.add('d-none');
        this.loadMoreBtn.disabled = false;
    }
    
    appendItems(items) {
        if (!items || items.length === 0) {
            return;
        }
        
        // Filter out items that are already displayed
        const existingItems = Array.from(this.itemsContainer.querySelectorAll('.item-card')).map(card => {
            const titleElement = card.querySelector('.card-title, h5, .item-title');
            return titleElement ? titleElement.textContent.trim() : '';
        });
        
        const newItems = items.filter(item => !existingItems.includes(item.title));
        
        if (newItems.length === 0) {
            return;
        }
        
        // Create HTML for new items
        const itemsHTML = newItems.map(item => this.createItemHTML(item)).join('');
        
        // Append to container
        if (this.itemsContainer) {
            this.itemsContainer.insertAdjacentHTML('beforeend', itemsHTML);
        }
    }
    
    createItemHTML(item) {
        // This method should be overridden by specific implementations
        return `<div class="item-card">${JSON.stringify(item)}</div>`;
    }
    
    updatePagination(pagination) {
        if (pagination.hasNext) {
            // Update the button's data-page attribute for next load
            this.loadMoreBtn.setAttribute('data-page', pagination.nextPage);
            this.loadMoreBtn.style.display = 'block';
        } else {
            // Hide load more button and show "no more" message
            this.loadMoreBtn.style.display = 'none';
            const noMoreMsg = document.createElement('p');
            noMoreMsg.className = 'text-muted text-center mt-3';
            noMoreMsg.textContent = 'No more items to load';
            this.container.appendChild(noMoreMsg);
        }
    }
    
    showError(message) {
        // Create error alert
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-danger alert-dismissible fade show mt-3';
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        `;
        
        // Insert at top of container
        if (this.container) {
            this.container.insertBefore(alertDiv, this.container.firstChild);
        }
        
        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }
}

// Tender-specific implementation
class TenderLoadMore extends LoadMoreHandler {
    constructor() {
        super({
            buttonId: 'load-more-btn',
            containerSelector: '#load-more-container',
            itemsContainerSelector: '.tenders-grid',
            apiEndpoint: '/api/tenders/load-more'
        });
    }
    
    createItemHTML(tender) {
        const deadline = new Date(tender.bidEndAt).toLocaleDateString('en-GB');
        const emdAmount = tender.emdAmount ? `₹${tender.emdAmount.toLocaleString()}` : 'Not specified';
        const categoryIcon = this.getCategoryIcon(tender.category);
        
        return `
            <div class="col-lg-6 mb-4">
                <div class="card h-100 bg-dark border-secondary tender-card">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <div class="d-flex align-items-center">
                                <i class="${categoryIcon} text-primary me-2"></i>
                                <span class="badge bg-${this.getStatusColor(tender.status)}">${tender.status}</span>
                            </div>
                            <small class="text-muted">${deadline}</small>
                        </div>
                        
                        <h5 class="card-title text-white mb-2">${tender.title}</h5>
                        <p class="card-text text-muted mb-3">${tender.description}</p>
                        
                        <div class="row text-center mb-3">
                            <div class="col-6">
                                <small class="text-muted">Department</small>
                                <div class="fw-bold text-white">${tender.dept}</div>
                            </div>
                            <div class="col-6">
                                <small class="text-muted">EMD Amount</small>
                                <div class="fw-bold text-success">${emdAmount}</div>
                            </div>
                        </div>
                        
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="badge bg-secondary">${tender.category}</span>
                            <button class="btn btn-outline-primary btn-sm">View Details</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    getCategoryIcon(category) {
        const icons = {
            'Construction': 'fas fa-hammer',
            'IT Services': 'fas fa-laptop-code',
            'Healthcare': 'fas fa-hospital',
            'Education': 'fas fa-graduation-cap',
            'Transportation': 'fas fa-bus',
            'Security': 'fas fa-shield-alt',
            'Maintenance': 'fas fa-tools',
            'Consulting': 'fas fa-user-tie'
        };
        return icons[category] || 'fas fa-file-contract';
    }
    
    getStatusColor(status) {
        const colors = {
            'published': 'success',
            'draft': 'warning',
            'closed': 'danger',
            'cancelled': 'secondary'
        };
        return colors[status] || 'secondary';
    }
}

// Property-specific implementation
class PropertyLoadMore extends LoadMoreHandler {
    constructor() {
        super({
            buttonId: 'properties-load-more-btn',
            containerSelector: '#properties-load-more-container',
            itemsContainerSelector: '.properties-grid',
            apiEndpoint: '/properties/api/load-more'
        });
    }
    
    createItemHTML(property) {
        const price = property.basePrice ? `₹${(property.basePrice / 100000).toFixed(1)}L` : 'Price on request';
        const location = property.location ? `${property.location.district}, ${property.location.state}` : 'Location not specified';
        const details = `${property.bedrooms || 'N/A'}BHK | ${property.bathrooms || 'N/A'} Bath | ${property.area ? property.area + ' sqft' : 'Area not specified'}`;
        const statusClass = `status-${property.status}`;
        const imageUrl = property.media && property.media.length > 0 ? property.media[0] : 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300&h=200&fit=crop';
        
        return `
            <div class="col-lg-2 col-md-4 col-sm-6 mb-4">
                <div class="property-card" data-property-id="${property._id}">
                    <img src="${imageUrl}" 
                         alt="${property.title}" class="property-image">
                    <div class="property-content">
                        <h3 class="property-title">${property.title}</h3>
                        <p class="property-location">
                            <i class="fas fa-map-marker-alt me-1"></i>
                            ${location}
                        </p>
                        <p class="property-details">${details}</p>
                        <div class="property-price">${price}</div>
                        <span class="property-status ${statusClass}">${property.status}</span>
                    </div>
                </div>
            </div>
        `;
    }
}

// Dashboard Load More for Tenders
class DashboardTenderLoadMore extends LoadMoreHandler {
    constructor() {
        super({
            buttonId: 'load-more-btn',
            containerSelector: '#load-more-container',
            itemsContainerSelector: '.tenders-grid',
            apiEndpoint: '/tenders/api/load-more'
        });
    }
    
    createItemHTML(tender) {
        const deadline = new Date(tender.bidEndAt).toLocaleDateString('en-GB');
        const emdAmount = tender.emdAmount ? `₹${(tender.emdAmount / 10000000).toFixed(1)}Cr` : 'Not specified';
        const categoryIcon = this.getCategoryIcon(tender.category);
        
        return `
            <div class="col-lg-6 mb-4">
                <div class="tender-card bg-dark border border-secondary rounded p-3">
                    <div class="row align-items-center">
                        <div class="col-md-8">
                            <div class="d-flex align-items-center mb-2">
                                <i class="${categoryIcon} text-primary me-2"></i>
                                <span class="badge bg-${this.getStatusColor(tender.status)}">${tender.status}</span>
                            </div>
                            <h5 class="tender-title text-white mb-2">${tender.title}</h5>
                            <p class="tender-department text-muted mb-2">${tender.dept}</p>
                            <div class="tender-deadline text-warning mb-2">
                                <i class="fas fa-clock me-1"></i>
                                Deadline: ${deadline}
                            </div>
                            <div class="tender-budget text-warning fw-bold">${emdAmount}</div>
                        </div>
                        <div class="col-md-4 text-end">
                            <button class="btn btn-outline-primary btn-sm">View Details</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    getCategoryIcon(category) {
        const icons = {
            'Construction': 'fas fa-hammer',
            'IT Services': 'fas fa-laptop-code',
            'Healthcare': 'fas fa-hospital',
            'Education': 'fas fa-graduation-cap',
            'Transportation': 'fas fa-bus',
            'Security': 'fas fa-shield-alt',
            'Maintenance': 'fas fa-tools',
            'Consulting': 'fas fa-user-tie'
        };
        return icons[category] || 'fas fa-file-contract';
    }
    
    getStatusColor(status) {
        const colors = {
            'published': 'success',
            'draft': 'warning',
            'closed': 'danger',
            'cancelled': 'secondary'
        };
        return colors[status] || 'secondary';
    }
}

// My Listings Load More
class MyListingsLoadMore extends LoadMoreHandler {
    constructor() {
        super({
            buttonId: 'load-more-btn',
            containerSelector: '#load-more-container',
            itemsContainerSelector: '.listings-grid',
            apiEndpoint: '/api/my-listings/load-more'
        });
    }
    
    createItemHTML(listing) {
        const price = listing.basePrice ? `₹${(listing.basePrice / 100000).toFixed(1)}L` : 'Price on request';
        const statusColor = this.getStatusColor(listing.status);
        
        return `
            <div class="col-lg-6 mb-4">
                <div class="card h-100 bg-dark border-secondary">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <span class="badge bg-${statusColor}">${listing.status}</span>
                            <small class="text-muted">${new Date(listing.createdAt).toLocaleDateString()}</small>
                        </div>
                        <h5 class="card-title text-white mb-2">${listing.title}</h5>
                        <p class="card-text text-muted mb-3">${listing.description ? listing.description.substring(0, 100) + '...' : 'Property listing'}</p>
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="text-success fw-bold">${price}</span>
                            <button class="btn btn-outline-primary btn-sm">View Details</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    getStatusColor(status) {
        const colors = {
            'listed': 'success',
            'draft': 'warning',
            'sold': 'info',
            'cancelled': 'danger'
        };
        return colors[status] || 'secondary';
    }
}

// Initialize load more functionality based on page
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on tenders page
    if (document.querySelector('.tenders-grid')) {
        new TenderLoadMore();
    }
    
    // Check if we're on properties page
    if (document.querySelector('.properties-grid')) {
        new PropertyLoadMore();
    }
    
    // Check if we're on dashboard with tenders
    if (document.querySelector('.tenders-grid') && document.querySelector('.dashboard-container')) {
        new DashboardTenderLoadMore();
    }
    
    // Check if we're on user tender page
    if (document.querySelector('.tenders-grid') && document.querySelector('#tendersGrid')) {
        new DashboardTenderLoadMore();
    }
    
    // Check if we're on my-listings page
    if (document.querySelector('.listings-grid')) {
        new MyListingsLoadMore();
    }
});
