// Admin Users Management JavaScript - V2

// Clean up any existing event listeners
function cleanupEventListeners() {
    
    // Remove any existing click handlers
    const existingButtons = document.querySelectorAll('button[data-user-id]');
    existingButtons.forEach(button => {
        button.onclick = null;
    });
    
    // Clear any existing timeouts
    if (window.viewUserTimeout) {
        clearTimeout(window.viewUserTimeout);
        window.viewUserTimeout = null;
    }
    
    // Reset click counters
    window.viewUserClicks = 0;
}

document.addEventListener('DOMContentLoaded', function() {
    
    // Clean up first
    cleanupEventListeners();
    
    // Load users data
    loadUsersData();
    
    // Setup event listeners
    setupEventListeners();
});

// Load users data from API
async function loadUsersData() {
    try {
        
        const response = await fetch('/admin/api/users');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            
            displayUsers(data.users);
            updateUserCounts(data.users);
        } else {
            showError('Failed to load users data');
        }
    } catch (error) {
        showError('Error loading users data: ' + error.message);
    }
}

// Display users in the table
function displayUsers(users) {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) {
        return;
    }
    
    tbody.innerHTML = '';
    
    users.forEach((user, index) => {
        const row = createUserRow(user);
        tbody.appendChild(row);
    });
}

// Create a user table row
function createUserRow(user) {
    const row = document.createElement('tr');
    
    const statusBadge = getStatusBadge(user.status);
    const roleBadge = getRoleBadge(user.role);
    const verificationBadge = getVerificationBadge(user.verified);
    
    
    row.innerHTML = `
        <td>
            <div class="font-mono text-sm">${user.shortId}</div>
        </td>
        <td>
            <div class="flex items-center gap-3">
                <div class="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                    <i class="fas fa-user text-gray-600"></i>
                </div>
                <div>
                    <div class="font-medium">${user.name}</div>
                    <div class="text-sm text-gray-500">${user.email}</div>
                    <div class="text-sm text-gray-500">${user.phone}</div>
                </div>
            </div>
        </td>
        <td>${roleBadge}</td>
        <td>${statusBadge}</td>
        <td>${verificationBadge}</td>
        <td>
            <div class="text-sm">
                ${user.licenseExpiry ? new Date(user.licenseExpiry).toLocaleDateString() : 'N/A'}
            </div>
        </td>
        <td>
            <div class="flex gap-2">
                <button class="btn btn-sm btn-outline" data-user-id="${user.id}">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline" data-user-id="${user.id}">
                    <i class="fas fa-eye"></i>
                </button>
                ${user.status === 'active' ? 
                    `<button class="btn btn-sm btn-danger" data-user-id="${user.id}">
                        <i class="fas fa-ban"></i>
                    </button>` :
                    `<button class="btn btn-sm btn-success" data-user-id="${user.id}">
                        <i class="fas fa-check"></i>
                    </button>`
                }
                <button class="btn btn-sm btn-danger" data-user-id="${user.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </td>
    `;
    
    return row;
}

// Get status badge HTML
function getStatusBadge(status) {
    const statusConfig = {
        'active': { class: 'badge-success', text: 'Active' },
        'inactive': { class: 'badge-warning', text: 'Inactive' },
        'blocked': { class: 'badge-danger', text: 'Blocked' }
    };
    
    const config = statusConfig[status] || statusConfig['active'];
    return `<span class="badge ${config.class}">${config.text}</span>`;
}

// Get role badge HTML
function getRoleBadge(role) {
    const roleConfig = {
        'admin': { class: 'badge-danger', text: 'Admin' },
        'vendor': { class: 'badge-warning', text: 'Vendor' },
        'user': { class: 'badge-info', text: 'User' }
    };
    
    const config = roleConfig[role] || roleConfig['user'];
    return `<span class="badge ${config.class}">${config.text}</span>`;
}

// Get verification badge HTML
function getVerificationBadge(verified) {
    if (verified) {
        return '<span class="badge badge-success"><i class="fas fa-check"></i> Verified</span>';
    } else {
        return '<span class="badge badge-secondary"><i class="fas fa-clock"></i> Pending</span>';
    }
}

// Update user counts
function updateUserCounts(users) {
    const totalUsers = users.length;
    const verifiedVendors = users.filter(user => user.verified && user.role === 'vendor').length;
    const expiringLicenses = users.filter(user => {
        if (!user.licenseExpiry) return false;
        const expiryDate = new Date(user.licenseExpiry);
        const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        return expiryDate <= thirtyDaysFromNow;
    }).length;
    
    // Update counts in the UI
    const totalUsersEl = document.getElementById('totalUsers');
    const verifiedCountEl = document.getElementById('verifiedCount');
    const expiringCountEl = document.getElementById('expiringCount');
    
    if (totalUsersEl) totalUsersEl.textContent = totalUsers;
    if (verifiedCountEl) verifiedCountEl.textContent = verifiedVendors;
    if (expiringCountEl) expiringCountEl.textContent = expiringLicenses;
}

// Setup event listeners
function setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('userSearch');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            filterUsers(this.value);
        });
    }
    
    // Role filter
    const roleFilter = document.getElementById('roleFilter');
    if (roleFilter) {
        roleFilter.addEventListener('change', function() {
            filterUsersByRole(this.value);
        });
    }
    
    // Tab switching
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });
    
    // Create user form
    const createUserForm = document.getElementById('createUserForm');
    if (createUserForm) {
        createUserForm.addEventListener('submit', handleCreateUser);
    }
    
    // Edit user form
    const editUserForm = document.getElementById('editUserForm');
    if (editUserForm) {
        editUserForm.addEventListener('submit', handleEditUser);
    }
    
    // Use event delegation for action buttons to prevent multiple listeners
    const usersTable = document.getElementById('usersTableBody');
    if (usersTable) {
        // Remove any existing listeners first
        usersTable.removeEventListener('click', handleTableClick);
        
        // Add the new listener
        usersTable.addEventListener('click', handleTableClick);
    }
}

// Separate function for table click handling
function handleTableClick(e) {
    const target = e.target.closest('button');
    if (!target) return;
    
    const userId = target.getAttribute('data-user-id');
    if (!userId) return;
    
    // Prevent default and stop propagation
    e.preventDefault();
    e.stopPropagation();
    
    // Add a small delay to prevent rapid clicking
    if (target.disabled) return;
    target.disabled = true;
    
    setTimeout(() => {
        target.disabled = false;
    }, 1000);
    
    // Call the appropriate function based on button content
    if (target.innerHTML.includes('fa-edit')) {
        editUser(userId);
    } else if (target.innerHTML.includes('fa-eye')) {
        viewUser(userId);
    } else if (target.innerHTML.includes('fa-ban')) {
        blockUser(userId);
    } else if (target.innerHTML.includes('fa-check')) {
        unblockUser(userId);
    } else if (target.innerHTML.includes('fa-trash')) {
        deleteUser(userId);
    }
}

// Filter users by search term
function filterUsers(searchTerm) {
    const rows = document.querySelectorAll('#usersTableBody tr');
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        const matches = text.includes(searchTerm.toLowerCase());
        row.style.display = matches ? '' : 'none';
    });
}

// Filter users by role
function filterUsersByRole(role) {
    const rows = document.querySelectorAll('#usersTableBody tr');
    
    rows.forEach((row, index) => {
        if (!role) {
            row.style.display = '';
            return;
        }
        
        const roleCell = row.querySelector('td:nth-child(3)');
        if (roleCell) {
            const roleText = roleCell.textContent.toLowerCase();
            const hasRole = roleText.includes(role.toLowerCase());
            row.style.display = hasRole ? '' : 'none';
        }
    });
}

// Switch tabs
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
}

// Open create user modal
function openCreateUserModal() {
    const modal = document.getElementById('createUserModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

// Close modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Handle create user form submission
async function handleCreateUser(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = Object.fromEntries(formData.entries());
    
    // Validate passwords match
    if (userData.password !== userData.confirmPassword) {
        showError('Passwords do not match');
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
            showSuccess('User created successfully');
            closeModal('createUserModal');
            e.target.reset();
            loadUsersData(); // Reload users
        } else {
            showError(result.message || 'Failed to create user');
        }
    } catch (error) {
        showError('Error creating user');
    }
}

// Handle edit user form submission
async function handleEditUser(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = Object.fromEntries(formData.entries());
    
    try {
        const response = await fetch(`/admin/users/${userData.userId}/update`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include', // Include cookies for authentication
            body: JSON.stringify(userData)
        });
        
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            showSuccess('User updated successfully');
            closeModal('editUserModal');
            
            // Add a small delay to ensure database update is complete
            setTimeout(() => {
                loadUsersData(); // Reload users
            }, 500);
        } else {
            showError(result.message || 'Failed to update user');
        }
    } catch (error) {
        showError('Error updating user: ' + error.message);
    }
}

// Edit user
async function editUser(userId) {
    
    try {
        // Show loading
        showLoading('Loading user data...');
        
        const response = await fetch(`/admin/api/users/${userId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include' // Include cookies for authentication
        });
        
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
        }
        
        const result = await response.json();
        
        // Close loading
        Swal.close();
        
        if (result.success) {
            const user = result.user;
            
            // Check if form elements exist
            const editUserId = document.getElementById('editUserId');
            const editFirstName = document.getElementById('editFirstName');
            const editLastName = document.getElementById('editLastName');
            const editEmail = document.getElementById('editEmail');
            const editPhone = document.getElementById('editPhone');
            const editRole = document.getElementById('editRole');
            const editStatus = document.getElementById('editStatus');
            
                editUserId: !!editUserId,
                editFirstName: !!editFirstName,
                editLastName: !!editLastName,
                editEmail: !!editEmail,
                editPhone: !!editPhone,
                editRole: !!editRole,
                editStatus: !!editStatus
            });
            
            if (!editUserId || !editFirstName || !editLastName || !editEmail || !editPhone || !editRole || !editStatus) {
                showError('Edit form not found. Please refresh the page.');
                return;
            }
            
            // Populate edit form
            editUserId.value = user.id;
            editFirstName.value = user.name ? user.name.split(' ')[0] || '' : '';
            editLastName.value = user.name ? user.name.split(' ').slice(1).join(' ') || '' : '';
            editEmail.value = user.email || '';
            editPhone.value = user.phone || '';
            editRole.value = user.role || 'user';
            editStatus.value = user.status || 'active';
            
                userId: editUserId.value,
                firstName: editFirstName.value,
                lastName: editLastName.value,
                email: editEmail.value,
                phone: editPhone.value,
                role: editRole.value,
                status: editStatus.value
            });
            
            // Open modal
            openEditUserModal();
        } else {
            showError('Failed to load user data: ' + (result.message || 'Unknown error'));
        }
    } catch (error) {
        // Close loading
        Swal.close();
        showError('Error loading user data: ' + error.message);
    }
}

// Open edit user modal
function openEditUserModal() {
    const modal = document.getElementById('editUserModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

// View user details
async function viewUser(userId) {
    
    try {
        // Close any existing dialogs first
        Swal.close();
        
        // Show loading state
        showLoading('Loading user details...');
        
        // Fetch user details from API
        const response = await fetch(`/admin/api/users/${userId}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            const user = result.user;
            if (user) {
                // Close loading dialog
                Swal.close();
                showUserDetailsModal(user);
            } else {
                // Close loading dialog
                Swal.close();
                showError('No user data received from server');
            }
        } else {
            // Close loading dialog
            Swal.close();
            showError('Failed to load user details: ' + (result.message || 'Unknown error'));
        }
    } catch (error) {
        // Close loading dialog
        Swal.close();
        showError('Error loading user details: ' + error.message);
    }
}

// Show user details modal
function showUserDetailsModal(user) {
    
    // Check if user data is valid
    if (!user) {
        showError('No user data available');
        return;
    }
    
    // Create modal HTML
    const modalHTML = `
        <div class="modal" id="userDetailsModal" style="display: flex;">
            <div class="modal-content" style="max-width: 800px; width: 90%;">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h2>User Details</h2>
                        <p style="color: var(--muted-foreground);">Complete user information and activity</p>
                    </div>
                    <button onclick="closeModal('userDetailsModal')" style="background: none; border: none; color: var(--muted-foreground); cursor: pointer; font-size: 1.5rem;">×</button>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <!-- Personal Information -->
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">Personal Information</h3>
                        </div>
                        <div class="space-y-3">
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Full Name:</span>
                                <span class="font-medium">${user?.name || 'N/A'}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Email:</span>
                                <span class="font-medium">${user?.email || 'N/A'}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Phone:</span>
                                <span class="font-medium">${user?.phone || 'N/A'}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">User ID:</span>
                                <span class="font-mono text-xs">${user?.id || 'N/A'}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Registration Date:</span>
                                <span class="font-medium">${user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Account Status -->
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">Account Status</h3>
                        </div>
                        <div class="space-y-3">
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Role:</span>
                                <span class="badge ${getRoleBadgeClass(user?.role)}">${(user?.role || 'USER').toUpperCase()}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Status:</span>
                                <span class="badge ${getStatusBadgeClass(user?.status)}">${(user?.status || 'ACTIVE').toUpperCase()}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Email Verified:</span>
                                <span class="badge ${user?.emailVerified ? 'badge-success' : 'badge-warning'}">
                                    ${user?.emailVerified ? 'VERIFIED' : 'PENDING'}
                                </span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">KYC Status:</span>
                                <span class="badge ${getKYCBadgeClass(user?.kycStatus)}">${(user?.kycStatus || 'NONE').toUpperCase()}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Profile Complete:</span>
                                <span class="badge ${user?.profileComplete ? 'badge-success' : 'badge-warning'}">
                                    ${user?.profileComplete ? 'COMPLETE' : 'INCOMPLETE'}
                                </span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Vendor Information -->
                    ${user?.role === 'vendor' ? `
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">Vendor Information</h3>
                        </div>
                        <div class="space-y-3">
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Vendor Verified:</span>
                                <span class="badge ${user?.vendorVerified ? 'badge-success' : 'badge-warning'}">
                                    ${user?.vendorVerified ? 'VERIFIED' : 'PENDING'}
                                </span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Business Name:</span>
                                <span class="font-medium">${user?.businessName || 'N/A'}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">License Expiry:</span>
                                <span class="font-medium">${user?.licenseExpiry ? new Date(user.licenseExpiry).toLocaleDateString() : 'N/A'}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Verification Progress:</span>
                                <span class="font-medium">${user?.vendorVerificationProgress ? 'IN PROGRESS' : 'NOT STARTED'}</span>
                            </div>
                        </div>
                    </div>
                    ` : ''}
                    
                    <!-- Activity Summary -->
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">Activity Summary</h3>
                        </div>
                        <div class="space-y-3">
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Properties Listed:</span>
                                <span class="font-medium">${user?.propertiesListed || 0}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Bids Placed:</span>
                                <span class="font-medium">${user?.bidsPlaced || 0}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Tender Bids:</span>
                                <span class="font-medium">${user?.tenderBids || 0}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-sm text-gray-500">Total Transactions:</span>
                                <span class="font-medium">${user?.totalTransactions || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="flex justify-end gap-3 mt-6">
                    <button onclick="closeModal('userDetailsModal')" class="btn btn-outline">Close</button>
                    <button onclick="editUser('${user?.id || ''}')" class="btn btn-primary">Edit User</button>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if any
    const existingModal = document.getElementById('userDetailsModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Helper functions for badge classes
function getRoleBadgeClass(role) {
    const classes = {
        'admin': 'badge-danger',
        'vendor': 'badge-warning', 
        'user': 'badge-info'
    };
    return classes[role] || 'badge-secondary';
}

function getStatusBadgeClass(status) {
    const classes = {
        'active': 'badge-success',
        'inactive': 'badge-warning',
        'blocked': 'badge-danger'
    };
    return classes[status] || 'badge-secondary';
}

function getKYCBadgeClass(kycStatus) {
    const classes = {
        'approved': 'badge-success',
        'pending': 'badge-warning',
        'rejected': 'badge-danger',
        'none': 'badge-secondary'
    };
    return classes[kycStatus] || 'badge-secondary';
}

// Show loading state
function showLoading(message) {
    Swal.fire({
        title: 'Loading...',
        timer: 10000, // Auto-close after 10 seconds
        color: '#f8fafc',
        background: '#1f2937',
        didOpen: () => {
            Swal.showLoading();
        }
    });
}

// Close modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.remove();
    }
}

// Block user
async function blockUser(userId) {
    if (!confirm('Are you sure you want to block this user?')) return;
    
    try {
        const response = await fetch(`/admin/api/users/${userId}/block`, {
            method: 'POST'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showSuccess('User blocked successfully');
            loadUsersData(); // Reload users
        } else {
            showError(result.message || 'Failed to block user');
        }
    } catch (error) {
        showError('Error blocking user');
    }
}

// Unblock user
async function unblockUser(userId) {
    if (!confirm('Are you sure you want to unblock this user?')) return;
    
    try {
        const response = await fetch(`/admin/api/users/${userId}/unblock`, {
            method: 'POST'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showSuccess('User unblocked successfully');
            loadUsersData(); // Reload users
        } else {
            showError(result.message || 'Failed to unblock user');
        }
    } catch (error) {
        showError('Error unblocking user');
    }
}

// Delete user
async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    
    try {
        const response = await fetch(`/admin/api/users/${userId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showSuccess('User deleted successfully');
            loadUsersData(); // Reload users
        } else {
            showError(result.message || 'Failed to delete user');
        }
    } catch (error) {
        showError('Error deleting user');
    }
}

// Show success message
function showSuccess(message) {
    Swal.fire({
        icon: 'success',
        title: 'Success',
        timer: 3000,
        color: '#f8fafc',
        background: '#1f2937'
    });
}

// Show error message
function showError(message) {
    Swal.fire({
        icon: 'error',
        title: 'Error',
        color: '#f8fafc',
        background: '#1f2937'
    });
}
