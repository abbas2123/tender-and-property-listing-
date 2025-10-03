// Properties page JavaScript functionality
document.addEventListener('DOMContentLoaded', function() {
    
    const loadMoreBtn = document.getElementById('load-more-btn');
    const propertiesContainer = document.querySelector('.properties-list');
    const loadMoreContainer = document.getElementById('load-more-container');
    
    // Track loaded pages to prevent duplicates
    let loadedPages = new Set();
    
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', function() {
            const nextPage = this.getAttribute('data-page');
            loadMoreProperties(nextPage);
        });
    }
    
    function loadMoreProperties(page) {
        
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
        fetch(`/api/properties/load-more?page=${page}`)
            .then(response => response.json())
            .then(data => {
                
                if (data.success) {
                    // Mark page as loaded
                    loadedPages.add(page);
                    
                    // Append new properties to the container
                    appendProperties(data.properties);
                    
                    // Update pagination
                    updatePagination(data.pagination);
                } else {
                    showError('Failed to load more properties. Please try again.');
                }
            })
            .catch(error => {
                showError('Failed to load more properties. Please try again.');
            })
            .finally(() => {
                // Hide loading state
                btnText.classList.remove('d-none');
                spinner.classList.add('d-none');
                loadMoreBtn.disabled = false;
            });
    }
    
    function appendProperties(properties) {
        
        if (properties.length === 0) {
            return;
        }
        
        // Filter out properties that are already displayed
        const existingProperties = Array.from(propertiesContainer.querySelectorAll('.property-item')).map(item => {
            const titleElement = item.querySelector('h5');
            return titleElement ? titleElement.textContent.trim() : '';
        });
        
        const newProperties = properties.filter(property => !existingProperties.includes(property.title));
        
        if (newProperties.length === 0) {
            return;
        }
        
        // Create HTML for new properties
        const propertiesHTML = newProperties.map(property => createPropertyHTML(property)).join('');
        
        // Append to container
        if (propertiesContainer) {
            propertiesContainer.insertAdjacentHTML('beforeend', propertiesHTML);
        }
    }
    
    function createPropertyHTML(property) {
        const price = property.basePrice ? `₹${(property.basePrice / 100000).toFixed(1)}L` : 'Price on request';
        const location = property.location ? `${property.location.district}, ${property.location.state}` : 'Location not specified';
        const description = property.description ? property.description.substring(0, 100) + '...' : 'Property listing';
        const imageUrl = property.media && property.media.length > 0 ? property.media[0] : 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80';
        
        return `
            <div class="property-item mb-4 p-4 bg-dark border border-secondary rounded">
                <div class="row align-items-center">
                    <div class="col-md-8">
                        <h5 class="fw-bold mb-2">${property.title}</h5>
                        <p class="text-white-50 mb-3">${description}</p>
                        <div class="d-flex gap-2 mb-3">
                            <span class="badge bg-primary">${property.type.charAt(0).toUpperCase() + property.type.slice(1)}</span>
                            <span class="badge bg-success">Available</span>
                            <span class="badge bg-info">${price}</span>
                        </div>
                        <div class="property-details mb-2">
                            <small class="text-white-50">
                                <i class="fas fa-map-marker-alt me-1"></i>
                                ${location}
                            </small>
                        </div>
                        <button class="btn btn-primary" disabled>
                            <i class="fas fa-lock me-1"></i>
                            Login to View Details
                        </button>
                    </div>
                    <div class="col-md-4 text-end">
                        <img src="${imageUrl}" 
                             alt="${property.title}" class="img-fluid rounded property-image">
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
            noMoreMsg.textContent = 'No more properties to load';
            loadMoreContainer.appendChild(noMoreMsg);
        }
    }
    
    function showError(message) {
        // Implement a more user-friendly error display (e.g., SweetAlert2)
        alert(message);
    }
});