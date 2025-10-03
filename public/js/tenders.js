// Tenders page JavaScript functionality
document.addEventListener('DOMContentLoaded', function() {
    
    const loadMoreBtn = document.getElementById('load-more-btn');
    const tendersContainer = document.querySelector('.tenders-grid');
    const loadMoreContainer = document.getElementById('load-more-container');
    
    // Track loaded pages to prevent duplicates
    let loadedPages = new Set();
    
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', function() {
            const nextPage = this.getAttribute('data-page');
            loadMoreTenders(nextPage);
        });
    }
    
    function loadMoreTenders(page) {
        
        // Prevent loading the same page multiple times
        if (loadedPages.has(page)) {
            return;
        }
        
        // Prevent multiple simultaneous requests
        if (loadMoreBtn.disabled) {
            return;
        }
        
        // Show loading state
        const btnText = loadMoreBtn.querySelector('.btn-text');
        const spinner = loadMoreBtn.querySelector('.spinner-border');
        
        btnText.classList.add('d-none');
        spinner.classList.remove('d-none');
        loadMoreBtn.disabled = true;
        
        // Make AJAX request
        fetch(`/api/tenders/load-more?page=${page}`)
            .then(response => response.json())
            .then(data => {
                
                if (data.success) {
                    // Mark page as loaded
                    loadedPages.add(page);
                    
                    // Append new tenders to the container
                    appendTenders(data.tenders);
                    
                    // Update pagination
                    updatePagination(data.pagination);
                } else {
                    showError('Failed to load more tenders. Please try again.');
                }
            })
            .catch(error => {
                showError('Failed to load more tenders. Please try again.');
            })
            .finally(() => {
                // Hide loading state
                btnText.classList.remove('d-none');
                spinner.classList.add('d-none');
                loadMoreBtn.disabled = false;
            });
    }
    
    function appendTenders(tenders) {
        
        if (tenders.length === 0) {
            return;
        }
        
        // Filter out tenders that are already displayed
        const existingTenders = Array.from(tendersContainer.querySelectorAll('.tender-card')).map(card => {
            const titleElement = card.querySelector('.card-title');
            return titleElement ? titleElement.textContent.trim() : '';
        });
        
        const newTenders = tenders.filter(tender => !existingTenders.includes(tender.title));
        
        if (newTenders.length === 0) {
            return;
        }
        
        // Create HTML for new tenders
        const tendersHTML = newTenders.map(tender => createTenderHTML(tender)).join('');
        
        // Append to container
        if (tendersContainer) {
            tendersContainer.insertAdjacentHTML('beforeend', tendersHTML);
        }
    }
    
    function createTenderHTML(tender) {
        const deadline = new Date(tender.bidEndAt).toLocaleDateString();
        const emdAmount = tender.emdAmount ? `₹${tender.emdAmount.toLocaleString()}` : 'Not specified';
        
        // Get category icon
        const categoryIcon = getCategoryIcon(tender.category);
        
        return `
            <div class="col-lg-6 mb-4">
                <div class="card h-100 bg-dark border-secondary tender-card">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <div class="d-flex align-items-center">
                                <i class="${categoryIcon} text-primary me-2"></i>
                                <span class="badge bg-${getStatusColor(tender.status)}">${tender.status}</span>
                            </div>
                            <small class="text-muted">${deadline}</small>
                        </div>
                        
                        <h5 class="card-title text-white mb-2">${tender.title}</h5>
                        <p class="card-text text-muted mb-3">${tender.description}</p>
                        
                        <div class="row text-center mb-3">
                            <div class="col-6">
                                <small class="text-muted">Department</small>
                                <div class="fw-bold text-white">${tender.department}</div>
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
    
    function updatePagination(pagination) {
        
        if (pagination.hasNext) {
            // Update the button's data-page attribute for next load
            loadMoreBtn.setAttribute('data-page', pagination.nextPage);
            loadMoreBtn.style.display = 'block';
        } else {
            // Hide load more button and show "no more" message
            loadMoreBtn.style.display = 'none';
            const noMoreMsg = document.createElement('p');
            noMoreMsg.className = 'text-muted';
            noMoreMsg.textContent = 'No more tenders to load';
            loadMoreContainer.appendChild(noMoreMsg);
        }
    }
    
    function getCategoryIcon(category) {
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
    
    function getStatusColor(status) {
        const colors = {
            'published': 'success',
            'draft': 'warning',
            'closed': 'danger',
            'cancelled': 'secondary'
        };
        return colors[status] || 'secondary';
    }
    
    function showError(message) {
        // Create error alert
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-danger alert-dismissible fade show';
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        `;
        
        // Insert at top of main content
        const mainContent = document.querySelector('.container');
        if (mainContent) {
            mainContent.insertBefore(alertDiv, mainContent.firstChild);
        }
        
        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }
});