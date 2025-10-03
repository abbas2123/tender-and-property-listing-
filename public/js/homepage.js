// Homepage Specific JavaScript

document.addEventListener('DOMContentLoaded', function() {
    
    // Initialize homepage features
    initCategoryButtons();
    initFeaturedCards();
    initHeroAnimations();
    initSearchBar();
});

// Category Button Functionality
function initCategoryButtons() {
    const categoryButtons = document.querySelectorAll('.category-btn');
    
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Get category name
            const category = this.textContent.trim();
            
            // Filter content based on category (placeholder for now)
            filterContentByCategory(category);
            
            // Show notification
            if (window.NexaBid) {
                window.NexaBid.showNotification(`Filtering by: ${category}`, 'info');
            }
        });
    });
}

function filterContentByCategory(category) {
    // This would filter the featured listings based on category
    // For now, we'll just log the category
    
    // In a real implementation, you would:
    // 1. Make an AJAX request to get filtered content
    // 2. Update the DOM with new content
    // 3. Show loading states
}

// Featured Cards Functionality
function initFeaturedCards() {
    const featuredCards = document.querySelectorAll('.featured-card');
    
    featuredCards.forEach(card => {
        // Add click handler for card interaction
        card.addEventListener('click', function() {
            const title = this.querySelector('h5').textContent;
            
            // In a real implementation, you would:
            // 1. Navigate to property/tender detail page
            // 2. Or open a modal with more information
        });
        
        // Add hover effects
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px)';
            this.style.boxShadow = '0 15px 40px rgba(0, 123, 255, 0.3)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.1)';
        });
    });
}

// Hero Section Animations
function initHeroAnimations() {
    const heroSection = document.querySelector('.hero-section');
    const heroContent = document.querySelector('.hero-content');
    
    if (heroSection && heroContent) {
        // Add scroll effect to hero section
        window.addEventListener('scroll', function() {
            const scrolled = window.pageYOffset;
            const parallax = scrolled * 0.5;
            
            if (heroSection) {
                heroSection.style.transform = `translateY(${parallax}px)`;
            }
        });
        
        // Add typing effect to hero title (optional)
        const heroTitle = document.querySelector('.hero-title');
        if (heroTitle) {
            addTypingEffect(heroTitle, heroTitle.textContent);
        }
    }
}

function addTypingEffect(element, text) {
    element.textContent = '';
    let i = 0;
    
    const typeWriter = () => {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 100);
        }
    };
    
    // Start typing effect after a short delay
    setTimeout(typeWriter, 1000);
}

// Search Bar Functionality
function initSearchBar() {
    const searchInput = document.querySelector('.search-section input[type="text"]');
    
    if (searchInput) {
        // Add focus/blur effects
        searchInput.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
            this.parentElement.style.boxShadow = '0 0 20px rgba(0, 123, 255, 0.3)';
        });
        
        searchInput.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
            this.parentElement.style.boxShadow = 'none';
        });
        
        // Add search suggestions (placeholder)
        searchInput.addEventListener('input', function() {
            const query = this.value;
            if (query.length > 2) {
                showSearchSuggestions(query);
            } else {
                hideSearchSuggestions();
            }
        });
    }
}

function showSearchSuggestions(query) {
    // This would show search suggestions based on the query
    
    // In a real implementation, you would:
    // 1. Make an AJAX request for suggestions
    // 2. Display a dropdown with suggestions
    // 3. Handle suggestion selection
}

function hideSearchSuggestions() {
    // Hide search suggestions
}

// Call-to-Action Button Handlers
function initCTAButtons() {
    const ctaButtons = document.querySelectorAll('.btn-primary-custom');
    
    ctaButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            const buttonText = this.textContent.trim();
            
            // Add click animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
            
            // Show loading state
            const originalText = this.textContent;
            this.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Loading...';
            this.disabled = true;
            
            // Simulate loading (in real app, this would be an actual navigation)
            setTimeout(() => {
                this.innerHTML = originalText;
                this.disabled = false;
                
                // Navigate to the appropriate page
                const href = this.getAttribute('href');
                if (href) {
                    window.location.href = href;
                }
            }, 1000);
        });
    });
}

// Initialize CTA buttons when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initCTAButtons();
});

// Scroll to Top Functionality
function initScrollToTop() {
    // Create scroll to top button
    const scrollToTopBtn = document.createElement('button');
    scrollToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    scrollToTopBtn.className = 'btn btn-primary position-fixed';
    scrollToTopBtn.style.cssText = 'bottom: 20px; right: 20px; z-index: 999; display: none; border-radius: 50%; width: 50px; height: 50px;';
    scrollToTopBtn.setAttribute('aria-label', 'Scroll to top');
    
    document.body.appendChild(scrollToTopBtn);
    
    // Show/hide button based on scroll position
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            scrollToTopBtn.style.display = 'block';
        } else {
            scrollToTopBtn.style.display = 'none';
        }
    });
    
    // Scroll to top when clicked
    scrollToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Initialize scroll to top
document.addEventListener('DOMContentLoaded', function() {
    initScrollToTop();
});
