// Social Media Links Handler
document.addEventListener('DOMContentLoaded', function() {
    initializeSocialMediaLinks();
});

function initializeSocialMediaLinks() {
    // Handle all social media links
    const socialLinks = document.querySelectorAll('a[href*="facebook.com"], a[href*="instagram.com"], a[href*="x.com"], a[href*="twitter.com"]');
    
    socialLinks.forEach(link => {
        // Ensure proper attributes for external links
        if (!link.hasAttribute('rel')) {
            link.setAttribute('rel', 'noopener noreferrer');
        }
        
        if (!link.hasAttribute('target')) {
            link.setAttribute('target', '_blank');
        }
        
        // Add click tracking
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            const platform = getPlatformFromUrl(href);
            
            console.log(`Social media link clicked: ${platform} - ${href}`);
            
            // Optional: Add analytics tracking here
            // trackSocialMediaClick(platform, href);
        });
        
        // Add hover effects for better UX
        link.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
            this.style.transition = 'transform 0.2s ease';
        });
        
        link.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

function getPlatformFromUrl(url) {
    if (url.includes('facebook.com')) return 'Facebook';
    if (url.includes('instagram.com')) return 'Instagram';
    if (url.includes('x.com') || url.includes('twitter.com')) return 'Twitter/X';
    if (url.includes('linkedin.com')) return 'LinkedIn';
    return 'Social Media';
}

// Optional: Analytics tracking function
function trackSocialMediaClick(platform, url) {
    // Add your analytics tracking code here
    // Example: gtag('event', 'social_media_click', { platform: platform, url: url });
    console.log(`Analytics: Social media click - ${platform}: ${url}`);
}

