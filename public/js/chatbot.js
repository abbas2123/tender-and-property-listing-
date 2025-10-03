// NexaBid Support Chatbot JavaScript

class NexaBidChatbot {
    constructor() {
        this.isOpen = false;
        this.isMinimized = false;
        this.messages = [];
        this.currentStep = 'welcome';
        this.userContext = {};
        
        this.init();
    }

    init() {
        console.log('Chatbot init() called');
        this.createChatbotHTML();
        this.bindEvents();
        this.loadWelcomeMessage();
        
        // Debug: Check if chatbot elements exist
        console.log('Chatbot elements check:', {
            toggle: document.getElementById('chatbot-toggle'),
            window: document.getElementById('chatbot-window'),
            messages: document.getElementById('chatbot-messages')
        });
    }

    createChatbotHTML() {
        // Check if chatbot exists
        if (!document.getElementById('nexabid-chatbot')) {
            return;
        }
        
        
        // Add CSS if not already added
        if (!document.getElementById('chatbot-css')) {
            const link = document.createElement('link');
            link.id = 'chatbot-css';
            link.rel = 'stylesheet';
            link.href = '/css/chatbot.css';
            document.head.appendChild(link);
        }
    }

    bindEvents() {
        // Toggle chatbot
        const toggleBtn = document.getElementById('chatbot-toggle');
        if (toggleBtn) {
            console.log('Chatbot toggle button found, adding event listener');
            toggleBtn.addEventListener('click', () => {
                console.log('Chatbot toggle clicked');
                this.toggleChatbot();
            });
        } else {
            console.error('Chatbot toggle button not found');
        }

        // Minimize chatbot
        document.getElementById('chatbot-minimize').addEventListener('click', () => {
            this.minimizeChatbot();
        });

        // Close chatbot
        document.getElementById('chatbot-close').addEventListener('click', () => {
            this.closeChatbot();
        });

        // Send message
        document.getElementById('chatbot-send').addEventListener('click', () => {
            this.sendMessage();
        });

        // Enter key to send
        document.getElementById('chatbot-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Quick actions
        document.querySelectorAll('.quick-action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.getAttribute('data-action');
                this.handleQuickAction(action);
            });
        });

        // Hide badge after opening
        document.getElementById('chatbot-window').addEventListener('click', () => {
            this.hideBadge();
        });
    }

    toggleChatbot() {
        const window = document.getElementById('chatbot-window');
        const container = document.getElementById('nexabid-chatbot');
        
        if (this.isOpen) {
            this.closeChatbot();
        } else {
            this.openChatbot();
        }
    }

    openChatbot() {
        console.log('Opening chatbot...');
        const window = document.getElementById('chatbot-window');
        const container = document.getElementById('nexabid-chatbot');
        
        console.log('Chatbot elements:', { window, container });
        
        if (window) {
            window.classList.add('show');
            console.log('Added show class to chatbot window');
        } else {
            console.error('Chatbot window not found');
        }
        
        if (container) {
            container.classList.remove('minimized', 'closed');
            console.log('Removed minimized/closed classes from container');
        } else {
            console.error('Chatbot container not found');
        }
        
        this.isOpen = true;
        this.isMinimized = false;
        console.log('Chatbot opened successfully');
        
        // Focus input
        setTimeout(() => {
            const input = document.getElementById('chatbot-input');
            if (input) {
                input.focus();
            }
        }, 300);
    }

    closeChatbot() {
        const window = document.getElementById('chatbot-window');
        const container = document.getElementById('nexabid-chatbot');
        
        window.classList.remove('show');
        container.classList.add('closed');
        this.isOpen = false;
    }

    minimizeChatbot() {
        const window = document.getElementById('chatbot-window');
        const container = document.getElementById('nexabid-chatbot');
        
        window.classList.remove('show');
        container.classList.add('minimized');
        this.isMinimized = true;
        this.isOpen = false;
    }

    hideBadge() {
        const badge = document.getElementById('chatbot-badge');
        badge.style.display = 'none';
    }

    loadWelcomeMessage() {
        this.addBotMessage("Hello! I'm your NexaBid support assistant. How can I help you today?");
        this.addBotMessage("I can help you with:", [
            "• Browsing and bidding on properties",
            "• Creating and listing your own properties",
            "• Viewing and bidding on tenders", 
            "• Account and registration issues",
            "• Vendor verification (for tenders)",
            "• Website navigation"
        ]);
    }

    addBotMessage(text, suggestions = null) {
        const messagesContainer = document.getElementById('chatbot-messages');
        
        if (!messagesContainer) {
            return;
        }
        
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chatbot-message bot-message';
        
        let content = `<p>${text}</p>`;
        if (suggestions) {
            content += '<div class="help-suggestions">';
            suggestions.forEach(suggestion => {
                content += `<div class="help-suggestion" data-suggestion="${suggestion}">${suggestion}</div>`;
            });
            content += '</div>';
        }
        
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
                ${content}
                <div class="message-time">${this.getCurrentTime()}</div>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
        
        // Bind suggestion clicks
        if (suggestions) {
            messageDiv.querySelectorAll('.help-suggestion').forEach(suggestion => {
                suggestion.addEventListener('click', () => {
                    this.handleSuggestion(suggestion.textContent);
                });
            });
        }
    }

    addUserMessage(text) {
        const messagesContainer = document.getElementById('chatbot-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chatbot-message user-message';
        
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-user"></i>
            </div>
            <div class="message-content">
                <p>${text}</p>
                <div class="message-time">${this.getCurrentTime()}</div>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    handleQuickAction(action) {
        switch (action) {
            case 'browse-properties':
                this.addUserMessage("I want to browse properties");
                this.showTyping();
                setTimeout(() => {
                    this.addBotMessage("Great! You can browse properties by visiting our Properties page. Here's what you can do:");
                    this.addBotMessage("• Use filters to find properties by type, budget, and location", [
                        "• Click on any property to view details",
                        "• Use the search bar to find specific properties",
                        "• Contact agents for more information"
                    ]);
                    this.addBotMessage("Would you like me to help you with anything specific about property browsing?");
                }, 1000);
                break;
                
            case 'view-tenders':
                this.addUserMessage("I want to view tenders");
                this.showTyping();
                setTimeout(() => {
                    this.addBotMessage("Perfect! Our Tenders page has all the information you need:");
                    this.addBotMessage("• Browse active tenders by department and category", [
                        "• Filter by location, status, and deadline",
                        "• View tender details and requirements",
                        "• Submit bids (requires registration)"
                    ]);
                    this.addBotMessage("Need help with bidding or registration? I'm here to help!");
                }, 1000);
                break;
                
            case 'account-help':
                this.addUserMessage("I need help with my account");
                this.showTyping();
                setTimeout(() => {
                    this.addBotMessage("I can help you with account-related issues:");
                    this.addBotMessage("• Registration and login problems", [
                        "• Password reset and security",
                        "• Profile and settings",
                        "• Verification process"
                    ]);
                    this.addBotMessage("What specific account issue are you experiencing?");
                }, 1000);
                break;
                
            case 'contact-support':
                this.addUserMessage("I want to contact support");
                this.showTyping();
                setTimeout(() => {
                    this.addBotMessage("I can help you get in touch with our support team:");
                    this.addBotMessage("• Email: support@nexabid.com", [
                        "• Phone: +91-9876543210",
                        "• Live chat: Available 24/7",
                        "• Contact form: Available on our Contact page"
                    ]);
                    this.addBotMessage("Is there something specific I can help you with first?");
                }, 1000);
                break;
        }
    }

    handleSuggestion(suggestion) {
        this.addUserMessage(suggestion);
        this.showTyping();
        setTimeout(() => {
            this.processMessage(suggestion);
        }, 1000);
    }

    sendMessage() {
        console.log('sendMessage() called');
        const input = document.getElementById('chatbot-input');
        const message = input.value.trim();
        
        console.log('Message:', message);
        
        if (message) {
            console.log('Processing message:', message);
            this.addUserMessage(message);
            input.value = '';
            this.showTyping();
            setTimeout(() => {
                this.processMessage(message);
            }, 1000);
        } else {
            console.log('Empty message, not processing');
        }
    }

    processMessage(message) {
        console.log('processMessage() called with:', message);
        const lowerMessage = message.toLowerCase();
        
        console.log('Processing lowercased message:', lowerMessage);
        
        // Property-related queries
        if (lowerMessage.includes('property') || lowerMessage.includes('home') || lowerMessage.includes('house')) {
            if (lowerMessage.includes('list') || lowerMessage.includes('create') || lowerMessage.includes('sell')) {
                this.addBotMessage("Great! I can help you list your property. Here's the simple process:");
                this.addBotMessage("To list a property:", [
                    "1. Create an account or log in to your dashboard",
                    "2. Click 'List Property' or 'Create Property'", 
                    "3. Fill in property details (title, description, location)",
                    "4. Upload photos and documents",
                    "5. Set your pricing and availability",
                    "6. Submit your listing - it will be live immediately!",
                    "7. Manage your listings from your dashboard"
                ]);
                this.addBotMessage("No vendor verification needed for properties! Would you like help with any specific step?");
            } else {
                this.addBotMessage("I can help you with properties! Here's what you can do:");
                this.addBotMessage("• Browse our property listings", [
                    "• Use filters to find what you're looking for",
                    "• Contact property agents",
                    "• Schedule property visits",
                    "• Bid on properties you're interested in",
                    "• Create and list your own properties (no verification needed!)"
                ]);
                this.addBotMessage("Would you like help with anything specific about properties?");
            }
        }
        // Tender-related queries
        else if (lowerMessage.includes('tender') || lowerMessage.includes('bid') || lowerMessage.includes('contract')) {
            this.addBotMessage("Great! I can help you with tenders:");
            this.addBotMessage("• View active tenders", [
                "• Submit bids (requires registration)",
                "• Track your bid status",
                "• Get tender notifications"
            ]);
            this.addBotMessage("Note: To create and publish tenders, you need to become a verified vendor. Do you need help with bidding or finding specific tenders?");
        }
        // Create/List related queries
        else if (lowerMessage.includes('create') || lowerMessage.includes('list') || lowerMessage.includes('sell') || lowerMessage.includes('publish')) {
            this.addBotMessage("I can help you create and list properties!");
            this.addBotMessage("To list a property, here's what you need to do:", [
                "1. Create an account or log in",
                "2. Go to your dashboard", 
                "3. Click 'List Property' or 'Create Property'",
                "4. Fill in property details (title, description, location)",
                "5. Upload photos and documents",
                "6. Set your pricing and availability",
                "7. Submit your listing - it will be live immediately!"
            ]);
            this.addBotMessage("Note: For tenders, you need vendor verification. Would you like help with creating a property listing?");
        }
        // Vendor verification queries
        else if (lowerMessage.includes('vendor') || lowerMessage.includes('verification') || lowerMessage.includes('verified')) {
            this.addBotMessage("I can help you with vendor verification:");
            this.addBotMessage("• Complete vendor verification process", [
                "• Submit required documents",
                "• Track verification status",
                "• Get verified to create and publish tenders"
            ]);
            this.addBotMessage("Note: You can create properties without verification. Vendor verification is only needed for tenders. Would you like help with the vendor verification process?");
        }
        // Account-related queries
        else if (lowerMessage.includes('account') || lowerMessage.includes('login') || lowerMessage.includes('register')) {
            this.addBotMessage("I can help you with account issues:");
            this.addBotMessage("• Registration process", [
                "• Login problems",
                "• Password reset",
                "• Account verification"
            ]);
            this.addBotMessage("What specific account help do you need?");
        }
        // Navigation queries
        else if (lowerMessage.includes('navigate') || lowerMessage.includes('find') || lowerMessage.includes('where')) {
            this.addBotMessage("I can help you navigate our website:");
            this.addBotMessage("• Homepage: Overview and featured listings", [
                "• Properties: Browse and search properties",
                "• Tenders: View and bid on tenders",
                "• About: Learn about NexaBid",
                "• Contact: Get in touch with us"
            ]);
            this.addBotMessage("Is there a specific page or feature you're looking for?");
        }
        // General help
        else if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
            this.addBotMessage("I'm here to help! I can assist you with:");
            this.addBotMessage("• Website navigation and features", [
                "• Browsing and bidding on properties/tenders",
                "• Creating and listing your own properties",
                "• Vendor verification (for tenders)",
                "• Account and registration help",
                "• General questions about NexaBid"
            ]);
            this.addBotMessage("What would you like to know more about?");
        }
        // Escalation for complex queries
        else {
            this.addBotMessage("I understand you're looking for help with: \"" + message + "\"");
            this.addBotMessage("Let me connect you with our human support team for personalized assistance.");
            this.addBotMessage("In the meantime, you can:", [
                "• Email us at support@nexabid.com",
                "• Call us at +91-9876543210",
                "• Use our contact form"
            ]);
            this.addBotMessage("Is there anything else I can help you with while you wait?");
        }
    }

    showTyping() {
        const typing = document.getElementById('chatbot-typing');
        typing.style.display = 'flex';
        this.scrollToBottom();
    }

    hideTyping() {
        const typing = document.getElementById('chatbot-typing');
        typing.style.display = 'none';
    }

    scrollToBottom() {
        const messagesContainer = document.getElementById('chatbot-messages');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    getCurrentTime() {
        return new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    
    // Only initialize if not already initialized
    if (!window.nexabidChatbot) {
        try {
            window.nexabidChatbot = new NexaBidChatbot();
        } catch (error) {
        }
    } else {
    }
});

// Also try to initialize after a short delay in case DOM is not fully ready
setTimeout(function() {
    if (!window.nexabidChatbot && document.getElementById('nexabid-chatbot')) {
        try {
            console.log('Initializing NexaBid Chatbot...');
            window.nexabidChatbot = new NexaBidChatbot();
            console.log('NexaBid Chatbot initialized successfully');
        } catch (error) {
            console.error('Error initializing NexaBid Chatbot:', error);
        }
    } else {
        console.log('Chatbot element not found or already initialized');
    }
}, 1000);

// Export for use in other scripts
window.NexaBidChatbot = NexaBidChatbot;
