// Admin Dashboard JavaScript Functions

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupNavigation();
    setupTabs();
    setupModals();
    setupMobileMenu();
    updateCurrentDate();
    setupFormHandlers();
    setupTableInteractions();
    loadDashboardData();
    
    // Set up keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Handle window resize
    window.addEventListener('resize', handleWindowResize);
    
}

// Navigation Functions
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link[href]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Navigation is handled by server-side routing
            // No need to prevent default or handle client-side navigation
        });
    });
}

// Tab Functions
function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            const tabsContainer = this.closest('.tabs');
            
            if (tabId && tabsContainer) {
                switchTab(tabsContainer, tabId, this);
            }
        });
    });
}

function switchTab(tabsContainer, tabId, activeButton) {
    // Update active tab button
    const tabButtons = tabsContainer.querySelectorAll('.tab-button');
    tabButtons.forEach(button => {
        button.classList.remove('active');
    });
    activeButton.classList.add('active');
    
    // Show corresponding tab content
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => {
        content.classList.remove('active');
    });
    
    const targetContent = document.getElementById(tabId);
    if (targetContent) {
        targetContent.classList.add('active');
    }
}

// Modal Functions
function setupModals() {
    // Close modal when clicking outside
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeModal(this.id);
            }
        });
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Focus first input in modal
        const firstInput = modal.querySelector('input, textarea, select, button');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
        
        // Clear form data if it's a form modal
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
        }
    }
}

// Global modal functions for HTML onclick handlers
window.openCreateUserModal = function() {
    openModal('createUserModal');
};

window.openCreateTenderModal = function() {
    openModal('createTenderModal');
};

window.openCreatePropertyModal = function() {
    openModal('createPropertyModal');
};

window.openVerificationModal = function(vendorId) {
    openModal('vendorVerificationModal');
    loadVendorData(vendorId);
};

window.closeModal = closeModal;

// Mobile Menu Functions
function setupMobileMenu() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('open');
        });
    }
}

function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.remove('open');
    }
}

// Date Functions
function updateCurrentDate() {
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        dateElement.textContent = now.toLocaleDateString('en-US', options);
    }
}

// Form Handlers
function setupFormHandlers() {
    // Handle create user form
    const createUserForm = document.getElementById('createUserForm');
    if (createUserForm) {
        createUserForm.addEventListener('submit', handleCreateUser);
    }
    
    // Handle create tender form
    const createTenderForm = document.getElementById('createTenderForm');
    if (createTenderForm) {
        createTenderForm.addEventListener('submit', handleCreateTender);
    }
    
    // Handle create property form
    const createPropertyForm = document.getElementById('createPropertyForm');
    if (createPropertyForm) {
        createPropertyForm.addEventListener('submit', handleCreateProperty);
    }
    
    // Handle edit user form
    const editUserForm = document.getElementById('editUserForm');
    if (editUserForm) {
        editUserForm.addEventListener('submit', handleEditUser);
    }
    
    // Handle edit tender form
    const editTenderForm = document.getElementById('editTenderForm');
    if (editTenderForm) {
        editTenderForm.addEventListener('submit', handleEditTender);
    }
    
    // Handle edit property form
    const editPropertyForm = document.getElementById('editPropertyForm');
    if (editPropertyForm) {
        editPropertyForm.addEventListener('submit', handleEditProperty);
    }
    
    // Handle property verification form
    const propertyVerificationForm = document.getElementById('propertyVerificationForm');
    if (propertyVerificationForm) {
        propertyVerificationForm.addEventListener('submit', handlePropertyVerification);
    }
    
    // Handle export report form
    const exportReportForm = document.getElementById('exportReportForm');
    if (exportReportForm) {
        exportReportForm.addEventListener('submit', handleExportReport);
    }
    
    // Handle search inputs
    const searchInputs = document.querySelectorAll('input[placeholder*="Search"]');
    searchInputs.forEach(input => {
        input.addEventListener('input', debounce(handleSearch, 300));
    });
    
    // Handle filter selects
    const filterSelects = document.querySelectorAll('select');
    filterSelects.forEach(select => {
        select.addEventListener('change', handleFilterChange);
    });
}

// Form Submission Handlers
async function handleCreateUser(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        role: formData.get('role'),
        password: formData.get('password'),
        confirmPassword: formData.get('confirmPassword')
    };
    
    // Validate passwords match
    if (userData.password !== userData.confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    try {
        const response = await fetch('/admin/users/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('User created successfully!', 'success');
            closeModal('createUserModal');
            loadUsersData();
        } else {
            showNotification(result.message || 'Failed to create user', 'error');
        }
    } catch (error) {
        showNotification('Error creating user', 'error');
    }
}

async function handleCreateTender(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const tenderData = {
        title: formData.get('title'),
        description: formData.get('description'),
        budget: formData.get('budget'),
        closingDate: formData.get('closingDate'),
        startDate: formData.get('startDate'),
        endDate: formData.get('endDate'),
        category: formData.get('category'),
        location: formData.get('location'),
        requirements: formData.get('requirements'),
        status: formData.get('status')
    };
    
    try {
        const response = await fetch('/admin/tenders/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(tenderData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Tender created successfully!', 'success');
            closeModal('createTenderModal');
            loadTendersData();
        } else {
            showNotification(result.message || 'Failed to create tender', 'error');
        }
    } catch (error) {
        showNotification('Error creating tender', 'error');
    }
}

async function handleCreateProperty(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const propertyData = {
        title: formData.get('title'),
        description: formData.get('description'),
        type: formData.get('type'),
        price: formData.get('price'),
        area: formData.get('area'),
        bedrooms: formData.get('bedrooms'),
        bathrooms: formData.get('bathrooms'),
        parking: formData.get('parking'),
        address: formData.get('address'),
        city: formData.get('city'),
        state: formData.get('state'),
        ownerName: formData.get('ownerName'),
        ownerEmail: formData.get('ownerEmail'),
        ownerPhone: formData.get('ownerPhone'),
        status: formData.get('status')
    };
    
    try {
        const response = await fetch('/admin/properties/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(propertyData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Property created successfully!', 'success');
            closeModal('createPropertyModal');
            loadPropertiesData();
        } else {
            showNotification(result.message || 'Failed to create property', 'error');
        }
    } catch (error) {
        showNotification('Error creating property', 'error');
    }
}

async function handleEditUser(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userId = formData.get('userId');
    const userData = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        role: formData.get('role'),
        status: formData.get('status')
    };
    
    try {
        const response = await fetch(`/admin/users/${userId}/update`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('User updated successfully!', 'success');
            closeModal('editUserModal');
            loadUsersData();
        } else {
            showNotification(result.message || 'Failed to update user', 'error');
        }
    } catch (error) {
        showNotification('Error updating user', 'error');
    }
}

async function handleEditTender(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const tenderId = formData.get('tenderId');
    const tenderData = {
        title: formData.get('title'),
        description: formData.get('description'),
        budget: formData.get('budget'),
        closingDate: formData.get('closingDate'),
        startDate: formData.get('startDate'),
        endDate: formData.get('endDate'),
        category: formData.get('category'),
        location: formData.get('location'),
        requirements: formData.get('requirements'),
        status: formData.get('status')
    };
    
    try {
        const response = await fetch(`/admin/tenders/${tenderId}/update`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(tenderData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Tender updated successfully!', 'success');
            closeModal('editTenderModal');
            loadTendersData();
        } else {
            showNotification(result.message || 'Failed to update tender', 'error');
        }
    } catch (error) {
        showNotification('Error updating tender', 'error');
    }
}

async function handleEditProperty(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const propertyId = formData.get('propertyId');
    const propertyData = {
        title: formData.get('title'),
        description: formData.get('description'),
        type: formData.get('type'),
        price: formData.get('price'),
        area: formData.get('area'),
        bedrooms: formData.get('bedrooms'),
        bathrooms: formData.get('bathrooms'),
        parking: formData.get('parking'),
        address: formData.get('address'),
        city: formData.get('city'),
        state: formData.get('state'),
        ownerName: formData.get('ownerName'),
        ownerEmail: formData.get('ownerEmail'),
        ownerPhone: formData.get('ownerPhone'),
        status: formData.get('status')
    };
    
    try {
        const response = await fetch(`/admin/properties/${propertyId}/update`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(propertyData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Property updated successfully!', 'success');
            closeModal('editPropertyModal');
            loadPropertiesData();
        } else {
            showNotification(result.message || 'Failed to update property', 'error');
        }
    } catch (error) {
        showNotification('Error updating property', 'error');
    }
}

async function handlePropertyVerification(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const propertyId = formData.get('propertyId');
    const verificationData = {
        decision: formData.get('decision'),
        comments: formData.get('comments')
    };
    
    try {
        const response = await fetch(`/admin/verification/property/${propertyId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(verificationData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Property verification submitted!', 'success');
            closeModal('propertyVerificationModal');
            loadVerificationData();
        } else {
            showNotification(result.message || 'Failed to submit verification', 'error');
        }
    } catch (error) {
        showNotification('Error submitting verification', 'error');
    }
}

async function handleExportReport(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const reportData = {
        reportType: formData.get('reportType'),
        dateRange: formData.get('dateRange'),
        startDate: formData.get('startDate'),
        endDate: formData.get('endDate'),
        format: formData.get('format')
    };
    
    try {
        const response = await fetch('/admin/reports/export', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(reportData)
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `report.${reportData.format}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            showNotification('Report exported successfully!', 'success');
            closeModal('exportReportModal');
        } else {
            showNotification('Failed to export report', 'error');
        }
    } catch (error) {
        showNotification('Error exporting report', 'error');
    }
}

// Data Loading Functions
async function loadDashboardData() {
    try {
        const response = await fetch('/admin/api/dashboard');
        const data = await response.json();
        
        if (data.success) {
            updateDashboardStats(data.stats);
        }
    } catch (error) {
    }
}

async function loadUsersData() {
    try {
        const response = await fetch('/admin/api/users');
        const data = await response.json();
        
        if (data.success) {
            updateUsersTable(data.users);
        }
    } catch (error) {
    }
}

async function loadTendersData() {
    try {
        const response = await fetch('/admin/api/tenders');
        const data = await response.json();
        
        if (data.success) {
            updateTendersTable(data.tenders);
        }
    } catch (error) {
    }
}

async function loadPropertiesData() {
    try {
        const response = await fetch('/admin/api/properties');
        const data = await response.json();
        
        if (data.success) {
            updatePropertiesTable(data.properties);
        }
    } catch (error) {
    }
}

async function loadVerificationData() {
    try {
        const response = await fetch('/admin/api/verification');
        const data = await response.json();
        
        if (data.success) {
            updateVerificationTable(data.verifications);
        }
    } catch (error) {
    }
}

// Table Update Functions
function updateDashboardStats(stats) {
    if (stats.totalPending) document.getElementById('totalPending').textContent = stats.totalPending;
    if (stats.vendorApps) document.getElementById('vendorApps').textContent = stats.vendorApps;
    if (stats.properties) document.getElementById('properties').textContent = stats.properties;
    if (stats.reviewCount) document.getElementById('reviewCount').textContent = stats.reviewCount;
    if (stats.monthlyRevenue) document.getElementById('monthlyRevenue').textContent = stats.monthlyRevenue;
    if (stats.revenueGrowth) document.getElementById('revenueGrowth').textContent = stats.revenueGrowth;
    if (stats.successRate) document.getElementById('successRate').textContent = stats.successRate;
    if (stats.activeVendors) document.getElementById('activeVendors').textContent = stats.activeVendors;
    if (stats.verifiedVendors) document.getElementById('verifiedVendors').textContent = stats.verifiedVendors;
    if (stats.activeTenders) document.getElementById('activeTenders').textContent = stats.activeTenders;
    if (stats.listedProperties) document.getElementById('listedProperties').textContent = stats.listedProperties;
    if (stats.monthlyRevenueStat) document.getElementById('monthlyRevenueStat').textContent = stats.monthlyRevenueStat;
}

function updateUsersTable(users) {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = users.map(user => `
        <tr>
            <td><code>${user.id}</code></td>
            <td>
                <div>
                    <strong>${user.name}</strong><br>
                    <small style="color: var(--muted-foreground);">
                        <i class="fas fa-envelope"></i> ${user.email}<br>
                        <i class="fas fa-phone"></i> ${user.phone || 'N/A'}<br>
                        <i class="fas fa-building"></i> ${user.businessName || 'N/A'}
                    </small>
                </div>
            </td>
            <td><span class="status-badge" style="background: #8b5cf6; color: white;">${user.role}</span></td>
            <td><span class="status-badge ${user.status === 'active' ? 'status-active' : user.status === 'blocked' ? 'status-rejected' : 'status-pending'}">${user.status}</span></td>
            <td>
                <span class="status-badge" style="background: ${user.verified ? 'var(--success)' : 'var(--muted)'}; color: white;">
                    <i class="fas fa-check-circle"></i> ${user.verified ? 'Verified' : 'Pending'}
                </span>
            </td>
            <td>
                <div class="flex items-center" style="color: ${user.licenseExpiry ? 'var(--warning)' : 'var(--muted-foreground)'};">
                    <i class="fas fa-calendar"></i>
                    <span style="margin-left: 0.25rem;">${user.licenseExpiry || 'N/A'}</span>
                    ${user.licenseExpiry ? '<i class="fas fa-exclamation-triangle" style="margin-left: 0.5rem;"></i>' : ''}
                </div>
            </td>
            <td>
                <div class="flex gap-2">
                    <button class="btn btn-secondary" onclick="editUser('${user.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-secondary" onclick="${user.status === 'blocked' ? 'unblockUser' : 'blockUser'}('${user.id}')">
                        <i class="fas fa-${user.status === 'blocked' ? 'unlock' : 'lock'}"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function updateTendersTable(tenders) {
    const activeTbody = document.getElementById('activeTendersTableBody');
    const closedTbody = document.getElementById('closedTendersTableBody');
    const draftTbody = document.getElementById('draftTendersTableBody');
    
    if (activeTbody) {
        const activeTenders = tenders.filter(t => t.status === 'active');
        activeTbody.innerHTML = activeTenders.map(tender => `
            <tr>
                <td><code>${tender.id}</code></td>
                <td>
                    <div>
                        <strong>${tender.title}</strong><br>
                        <small style="color: var(--muted-foreground);">${tender.description}</small>
                    </div>
                </td>
                <td>₹${tender.budget}</td>
                <td>${tender.closingDate}</td>
                <td><span class="status-badge" style="background: var(--muted); color: var(--foreground);">${tender.bidCount} bids</span></td>
                <td><span class="status-badge status-active">Active</span></td>
                <td>
                    <button class="btn btn-secondary" onclick="viewBids('${tender.id}')">
                        <i class="fas fa-eye"></i> View Bids
                    </button>
                </td>
            </tr>
        `).join('');
    }
    
    if (closedTbody) {
        const closedTenders = tenders.filter(t => t.status === 'closed');
        closedTbody.innerHTML = closedTenders.map(tender => `
            <tr>
                <td><code>${tender.id}</code></td>
                <td>
                    <div>
                        <strong>${tender.title}</strong><br>
                        <small style="color: var(--muted-foreground);">${tender.description}</small>
                    </div>
                </td>
                <td>₹${tender.budget}</td>
                <td>${tender.closingDate}</td>
                <td>
                    <span class="status-badge status-active">
                        <i class="fas fa-award"></i> ${tender.awardedTo || 'N/A'}
                    </span>
                </td>
                <td><span class="status-badge" style="background: var(--primary); color: white;">Closed</span></td>
            </tr>
        `).join('');
    }
    
    if (draftTbody) {
        const draftTenders = tenders.filter(t => t.status === 'draft');
        draftTbody.innerHTML = draftTenders.map(tender => `
            <tr>
                <td><code>${tender.id}</code></td>
                <td>
                    <div>
                        <strong>${tender.title}</strong><br>
                        <small style="color: var(--muted-foreground);">${tender.description}</small>
                    </div>
                </td>
                <td>₹${tender.budget}</td>
                <td>${tender.closingDate}</td>
                <td><span class="status-badge" style="background: var(--muted); color: var(--foreground);">Draft</span></td>
                <td>
                    <button class="btn btn-secondary" onclick="editTender('${tender.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                </td>
            </tr>
        `).join('');
    }
}

function updatePropertiesTable(properties) {
    const tbody = document.getElementById('propertiesTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = properties.map(property => `
        <tr>
            <td><code>${property.id}</code></td>
            <td>
                <div>
                    <strong>${property.title}</strong><br>
                    <small style="color: var(--muted-foreground);">
                        <i class="fas fa-map-marker-alt"></i> ${property.location}<br>
                        ${property.area} sq ft
                    </small>
                </div>
            </td>
            <td><span class="status-badge" style="background: var(--primary); color: white;">${property.type}</span></td>
            <td>
                <div class="flex items-center">
                    <i class="fas fa-rupee-sign" style="margin-right: 0.25rem;"></i>
                    ${property.price}
                </div>
            </td>
            <td>
                <div>
                    <strong>${property.ownerName}</strong><br>
                    <small style="color: var(--muted-foreground);">${property.ownerPhone}</small>
                </div>
            </td>
            <td><span class="status-badge ${property.status === 'active' ? 'status-active' : property.status === 'pending' ? 'status-pending' : 'status-rejected'}">${property.status}</span></td>
            <td>
                <button class="btn btn-secondary" onclick="reviewProperty('${property.id}')">
                    <i class="fas fa-eye"></i> Review
                </button>
            </td>
        </tr>
    `).join('');
}

function updateVerificationTable(verifications) {
    const vendorTbody = document.getElementById('vendorAppsTableBody');
    const propertyTbody = document.getElementById('propertyVerificationsTableBody');
    
    if (vendorTbody) {
        const vendorApps = verifications.filter(v => v.type === 'vendor');
        vendorTbody.innerHTML = vendorApps.map(app => `
            <tr>
                <td><code>${app.id}</code></td>
                <td>
                    <div>
                        <strong>${app.businessName}</strong><br>
                        <small style="color: var(--muted-foreground);">${app.email}</small>
                    </div>
                </td>
                <td><code>${app.gstNumber}</code></td>
                <td><span class="status-badge ${app.status === 'new' ? 'status-new' : app.status === 'pending' ? 'status-pending' : app.status === 'approved' ? 'status-active' : 'status-rejected'}">${app.status}</span></td>
                <td>${app.submittedDate}</td>
                <td>
                    <button class="btn btn-secondary" onclick="openVerificationModal('${app.id}')">
                        <i class="fas fa-eye"></i> View Details
                    </button>
                </td>
            </tr>
        `).join('');
    }
    
    if (propertyTbody) {
        const propertyVerifications = verifications.filter(v => v.type === 'property');
        propertyTbody.innerHTML = propertyVerifications.map(verification => `
            <tr>
                <td><code>${verification.id}</code></td>
                <td>
                    <div>
                        <strong>${verification.title}</strong><br>
                        <small style="color: var(--muted-foreground);">
                            <i class="fas fa-map-marker-alt"></i> ${verification.location}
                        </small>
                    </div>
                </td>
                <td>${verification.ownerName}</td>
                <td><span class="status-badge ${verification.status === 'pending' ? 'status-pending' : verification.status === 'approved' ? 'status-active' : 'status-rejected'}">${verification.status}</span></td>
                <td>${verification.submittedDate}</td>
                <td>
                    <button class="btn btn-secondary" onclick="reviewPropertyVerification('${verification.id}')">
                        <i class="fas fa-eye"></i> View Details
                    </button>
                </td>
            </tr>
        `).join('');
    }
}

// Action Functions
async function editUser(userId) {
    try {
        const response = await fetch(`/admin/api/users/${userId}`);
        const data = await response.json();
        
        if (data.success) {
            const user = data.user;
            document.getElementById('editUserId').value = user.id;
            document.getElementById('editFirstName').value = user.firstName;
            document.getElementById('editLastName').value = user.lastName;
            document.getElementById('editEmail').value = user.email;
            document.getElementById('editPhone').value = user.phone || '';
            document.getElementById('editRole').value = user.role;
            document.getElementById('editStatus').value = user.status;
            
            openModal('editUserModal');
        }
    } catch (error) {
        showNotification('Error loading user data', 'error');
    }
}

async function editTender(tenderId) {
    try {
        const response = await fetch(`/admin/api/tenders/${tenderId}`);
        const data = await response.json();
        
        if (data.success) {
            const tender = data.tender;
            document.getElementById('editTenderId').value = tender.id;
            document.getElementById('editTitle').value = tender.title;
            document.getElementById('editDescription').value = tender.description;
            document.getElementById('editBudget').value = tender.budget;
            document.getElementById('editClosingDate').value = tender.closingDate;
            document.getElementById('editStartDate').value = tender.startDate || '';
            document.getElementById('editEndDate').value = tender.endDate || '';
            document.getElementById('editCategory').value = tender.category || '';
            document.getElementById('editLocation').value = tender.location || '';
            document.getElementById('editRequirements').value = tender.requirements || '';
            document.getElementById('editStatus').value = tender.status;
            
            openModal('editTenderModal');
        }
    } catch (error) {
        showNotification('Error loading tender data', 'error');
    }
}

async function blockUser(userId) {
    try {
        const response = await fetch(`/admin/api/users/${userId}/block`, {
            method: 'POST'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('User blocked successfully', 'success');
            loadUsersData();
        } else {
            showNotification(result.message || 'Failed to block user', 'error');
        }
    } catch (error) {
        showNotification('Error blocking user', 'error');
    }
}

async function unblockUser(userId) {
    try {
        const response = await fetch(`/admin/api/users/${userId}/unblock`, {
            method: 'POST'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('User unblocked successfully', 'success');
            loadUsersData();
        } else {
            showNotification(result.message || 'Failed to unblock user', 'error');
        }
    } catch (error) {
        showNotification('Error unblocking user', 'error');
    }
}

async function approveVendor(vendorId) {
    try {
        const response = await fetch(`/admin/api/verification/vendor/${vendorId}/approve`, {
            method: 'POST'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Vendor application approved!', 'success');
            closeModal('vendorVerificationModal');
            loadVerificationData();
        } else {
            showNotification(result.message || 'Failed to approve vendor', 'error');
        }
    } catch (error) {
        showNotification('Error approving vendor', 'error');
    }
}

async function rejectVendor(vendorId) {
    try {
        const response = await fetch(`/admin/api/verification/vendor/${vendorId}/reject`, {
            method: 'POST'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Vendor application rejected', 'success');
            closeModal('vendorVerificationModal');
            loadVerificationData();
        } else {
            showNotification(result.message || 'Failed to reject vendor', 'error');
        }
    } catch (error) {
        showNotification('Error rejecting vendor', 'error');
    }
}

async function requestMoreInfo(vendorId) {
    try {
        const response = await fetch(`/admin/api/verification/vendor/${vendorId}/request-info`, {
            method: 'POST'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Information request sent to vendor', 'success');
            closeModal('vendorVerificationModal');
            loadVerificationData();
        } else {
            showNotification(result.message || 'Failed to send request', 'error');
        }
    } catch (error) {
        showNotification('Error requesting more info', 'error');
    }
}

// Search and Filter Functions
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const table = e.target.closest('.page-section').querySelector('.table tbody');
    
    if (table) {
        const rows = table.querySelectorAll('tr');
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
    }
}

function handleFilterChange(e) {
    const filterValue = e.target.value;
    
    // Implement filtering logic here
    // This would typically involve updating the table data
}

// Utility Functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showNotification(message, type = 'info') {
    Swal.fire({
        title: type === 'success' ? 'Success!' : type === 'error' ? 'Error!' : 'Info',
        timer: 3000,
        showConfirmButton: false
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0
    }).format(amount);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Keyboard Shortcuts
function handleKeyboardShortcuts(e) {
    // Escape key to close modals
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            closeModal(activeModal.id);
        }
    }
    
    // Ctrl/Cmd + K for quick search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[placeholder*="Search"]');
        if (searchInput) {
            searchInput.focus();
        }
    }
}

// Window Resize Handler
function handleWindowResize() {
    if (window.innerWidth > 768) {
        closeMobileSidebar();
    }
}

// Table Interactions
function setupTableInteractions() {
    // Add hover effects to table rows
    const tableRows = document.querySelectorAll('.table tbody tr');
    tableRows.forEach(row => {
        row.addEventListener('mouseenter', function() {
            this.style.backgroundColor = 'var(--sidebar-accent)';
        });
        
        row.addEventListener('mouseleave', function() {
            this.style.backgroundColor = '';
        });
    });
}

// Export functions for global access
window.editUser = editUser;
window.editTender = editTender;
window.blockUser = blockUser;
window.unblockUser = unblockUser;
window.approveVendor = approveVendor;
window.rejectVendor = rejectVendor;
window.requestMoreInfo = requestMoreInfo;
window.showNotification = showNotification;

