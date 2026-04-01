// Global variables
let bookings = JSON.parse(localStorage.getItem('itBookings')) || [];
let technicians = JSON.parse(localStorage.getItem('technicians')) || [
    { id: 1, name: 'Juan Santos', specialty: 'Hardware/Software', status: 'available', email: 'juan@itsupport.com', phone: '09123456789' },
    { id: 2, name: 'Maria Reyes', specialty: 'Network/Security', status: 'available', email: 'maria@itsupport.com', phone: '09123456790' },
    { id: 3, name: 'Mike Dela Cruz', specialty: 'Data Recovery/Virus', status: 'busy', email: 'mike@itsupport.com', phone: '09123456791' }
];
let currentCustomer = JSON.parse(localStorage.getItem('currentCustomer')) || null;
let currentAdmin = JSON.parse(localStorage.getItem('currentAdmin')) || null;
let currentUserType = localStorage.getItem('userType') || null;

// Initialize based on page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Page loaded. User type:', currentUserType);
    
    // Check if on login page
    if (document.getElementById('loginForm')) {
        initLogin();
    } 
    // Check if on customer dashboard
    else if (document.querySelector('.dashboard-container') && currentUserType === 'customer') {
        console.log('Initializing customer dashboard...');
        initCustomerDashboard();
    }
    // Check if on admin dashboard
    else if (document.querySelector('.dashboard-container') && currentUserType === 'admin') {
        console.log('Initializing admin dashboard...');
        initAdminDashboard();
    }
    // Redirect to login if no valid session
    else if (!currentUserType && !window.location.href.includes('login.html')) {
        console.log('No session, redirecting to login...');
        window.location.href = 'login.html';
    }
});

// Login initialization
function initLogin() {
    console.log('Login page initialized');
    
    // User type selector
    const userTypeBtns = document.querySelectorAll('.user-type-btn');
    let selectedType = 'customer';
    
    userTypeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            userTypeBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            selectedType = this.getAttribute('data-type');
            console.log('Selected user type:', selectedType);
        });
    });
    
    // Login form submission
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        console.log('Login attempt:', { email, selectedType });
        
        // Customer login
        if (selectedType === 'customer' && email === 'customer@email.com' && password === 'customer123') {
            const currentCustomer = {
                id: Date.now(),
                name: 'Juan Dela Cruz',
                email: email,
                phone: '09123456789',
                company: 'ABC Corporation',
                defaultLocation: 'Makati City'
            };
            localStorage.setItem('currentCustomer', JSON.stringify(currentCustomer));
            localStorage.setItem('userType', 'customer');
            console.log('Customer login successful, redirecting...');
            alert('Login successful! Welcome back!');
            window.location.href = 'customer-dashboard.html';
        } 
        // Admin login
        else if (selectedType === 'admin' && email === 'admin@itsupport.com' && password === 'admin123') {
            const currentAdmin = {
                id: 1,
                name: 'Admin User',
                email: email,
                role: 'Administrator'
            };
            localStorage.setItem('currentAdmin', JSON.stringify(currentAdmin));
            localStorage.setItem('userType', 'admin');
            console.log('Admin login successful, redirecting...');
            alert('Admin login successful!');
            window.location.href = 'admin-dashboard.html';
        }
        else {
            console.log('Login failed');
            alert('Invalid credentials!\n\nCustomer: customer@email.com / customer123\nAdmin: admin@itsupport.com / admin123');
        }
    });
}

// Customer Dashboard Initialization
function initCustomerDashboard() {
    console.log('Initializing customer dashboard...');
    
    // Get customer data
    const customerData = JSON.parse(localStorage.getItem('currentCustomer'));
    console.log('Customer data:', customerData);
    
    if (!customerData) {
        console.log('No customer data found, redirecting to login...');
        alert('Session expired. Please login again.');
        window.location.href = 'login.html';
        return;
    }
    
    // Set customer name
    const customerNameSpan = document.getElementById('customerName');
    if (customerNameSpan) {
        customerNameSpan.textContent = customerData.name;
    }
    
    // Load customer data in profile form
    const fullNameInput = document.getElementById('fullName');
    const profileEmailInput = document.getElementById('profileEmail');
    const phoneInput = document.getElementById('phone');
    const companyInput = document.getElementById('company');
    const defaultLocationInput = document.getElementById('defaultLocation');
    
    if (fullNameInput) fullNameInput.value = customerData.name || '';
    if (profileEmailInput) profileEmailInput.value = customerData.email || '';
    if (phoneInput) phoneInput.value = customerData.phone || '';
    if (companyInput) companyInput.value = customerData.company || '';
    if (defaultLocationInput) defaultLocationInput.value = customerData.defaultLocation || '';
    
    // Update stats
    updateCustomerStats();
    
    // Display upcoming appointments
    displayCustomerUpcoming();
    
    // Display appointments
    displayCustomerAppointments();
    
    // Display history
    displayCustomerHistory();
    
    // Navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            const page = this.getAttribute('data-page');
            document.querySelectorAll('.page').forEach(pageDiv => {
                pageDiv.classList.remove('active');
            });
            const targetPage = document.getElementById(`${page}Page`);
            if (targetPage) {
                targetPage.classList.add('active');
            }
            console.log('Navigated to:', page);
        });
    });
    
    // Booking form submission
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const customerData = JSON.parse(localStorage.getItem('currentCustomer'));
            if (!customerData) {
                alert('Please login again to continue.');
                window.location.href = 'login.html';
                return;
            }
            
            const newBooking = {
                id: Date.now(),
                customerId: customerData.id,
                customerName: customerData.name,
                customerEmail: customerData.email,
                customerPhone: document.getElementById('contactNumber').value || customerData.phone,
                serviceType: document.getElementById('serviceType').value,
                priority: document.getElementById('priority').value,
                date: document.getElementById('preferredDate').value,
                time: document.getElementById('preferredTime').value,
                description: document.getElementById('description').value,
                location: document.getElementById('location').value,
                notes: document.getElementById('notes').value || '',
                status: 'pending',
                createdAt: new Date().toISOString()
            };
            
            // Validate required fields
            if (!newBooking.serviceType || !newBooking.date || !newBooking.time || !newBooking.description || !newBooking.location) {
                alert('Please fill in all required fields!');
                return;
            }
            
            bookings.push(newBooking);
            localStorage.setItem('itBookings', JSON.stringify(bookings));
            
            alert(`✓ Booking request submitted successfully!\n\nReference Number: #${newBooking.id}\nService: ${getServiceName(newBooking.serviceType)}\nDate: ${formatDate(newBooking.date)} at ${newBooking.time}\n\nYou will receive confirmation within 24 hours.`);
            
            bookingForm.reset();
            
            updateCustomerStats();
            displayCustomerUpcoming();
            displayCustomerAppointments();
            displayCustomerHistory();
            
            // Switch to appointments page
            document.querySelector('[data-page="appointments"]').click();
        });
    }
    
    // Filter buttons for appointments
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            displayCustomerAppointments(this.getAttribute('data-filter'));
        });
    });
    
    // Profile form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const updatedCustomer = {
                id: customerData.id,
                name: document.getElementById('fullName').value,
                email: document.getElementById('profileEmail').value,
                phone: document.getElementById('phone').value,
                company: document.getElementById('company').value,
                defaultLocation: document.getElementById('defaultLocation').value
            };
            
            localStorage.setItem('currentCustomer', JSON.stringify(updatedCustomer));
            document.getElementById('customerName').textContent = updatedCustomer.name;
            alert('Profile updated successfully!');
        });
    }
    
    // Set minimum date for booking (today)
    const dateInput = document.getElementById('preferredDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }
    
    console.log('Customer dashboard initialized successfully');
}

// Customer Dashboard Functions
function updateCustomerStats() {
    const customerData = JSON.parse(localStorage.getItem('currentCustomer'));
    if (!customerData) return;
    
    const customerBookings = bookings.filter(b => b.customerId === customerData.id);
    
    const totalElement = document.getElementById('totalBookings');
    const pendingElement = document.getElementById('pendingBookings');
    const completedElement = document.getElementById('completedBookings');
    
    if (totalElement) totalElement.textContent = customerBookings.length;
    if (pendingElement) pendingElement.textContent = customerBookings.filter(b => b.status === 'pending' || b.status === 'confirmed').length;
    if (completedElement) completedElement.textContent = customerBookings.filter(b => b.status === 'completed').length;
}

function displayCustomerUpcoming() {
    const upcomingList = document.getElementById('upcomingList');
    if (!upcomingList) return;
    
    const customerData = JSON.parse(localStorage.getItem('currentCustomer'));
    if (!customerData) return;
    
    const customerBookings = bookings.filter(b => b.customerId === customerData.id && b.status !== 'completed' && b.status !== 'cancelled');
    const upcoming = customerBookings.sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 5);
    
    if (upcoming.length === 0) {
        upcomingList.innerHTML = '<div class="appointment-card"><p class="empty-state">📭 No upcoming appointments</p></div>';
        return;
    }
    
    upcomingList.innerHTML = upcoming.map(booking => `
        <div class="appointment-card">
            <div class="appointment-info">
                <h4>${getServiceName(booking.serviceType)}</h4>
                <p>📅 ${formatDate(booking.date)} at ${booking.time}</p>
                <p>📍 ${booking.location}</p>
                <p>🆔 Reference: #${booking.id}</p>
                <p>📋 Status: ${getStatusText(booking.status)}</p>
            </div>
            <div class="appointment-status status-${booking.status}">
                ${getStatusText(booking.status)}
            </div>
        </div>
    `).join('');
}

function displayCustomerAppointments(filter = 'all') {
    const appointmentsList = document.getElementById('appointmentsList');
    if (!appointmentsList) return;
    
    const customerData = JSON.parse(localStorage.getItem('currentCustomer'));
    if (!customerData) return;
    
    let customerBookings = bookings.filter(b => b.customerId === customerData.id);
    
    if (filter !== 'all') {
        customerBookings = customerBookings.filter(b => b.status === filter);
    }
    
    // Sort by date (newest first)
    customerBookings.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (customerBookings.length === 0) {
        appointmentsList.innerHTML = '<div class="appointment-card"><p class="empty-state">📭 No appointments found</p></div>';
        return;
    }
    
    appointmentsList.innerHTML = customerBookings.map(booking => `
        <div class="appointment-card">
            <div class="appointment-info">
                <h4>${getServiceName(booking.serviceType)}</h4>
                <p>📅 ${formatDate(booking.date)} at ${booking.time}</p>
                <p>🔧 Priority: ${getPriorityText(booking.priority)}</p>
                <p>📝 ${(booking.description || '').substring(0, 100)}${(booking.description || '').length > 100 ? '...' : ''}</p>
                <p>📍 ${booking.location || 'Not specified'}</p>
                <p>🆔 Reference: #${booking.id}</p>
                <p>📅 Booked on: ${formatDate(booking.createdAt)}</p>
            </div>
            <div>
                <div class="appointment-status status-${booking.status}">
                    ${getStatusText(booking.status)}
                </div>
                ${booking.status === 'pending' ? 
                    `<button onclick="cancelCustomerBooking(${booking.id})" class="btn-cancel" style="margin-top: 10px;">Cancel Booking</button>` : 
                    ''}
                ${booking.status === 'confirmed' ? 
                    `<p style="font-size: 11px; margin-top: 8px; color: #28a745;">✓ Your booking is confirmed. Technician will arrive on schedule.</p>` : 
                    ''}
                ${booking.status === 'in-progress' ? 
                    `<p style="font-size: 11px; margin-top: 8px; color: #007bff;">🔧 Technician is on the way!</p>` : 
                    ''}
                ${booking.status === 'completed' ? 
                    `<p style="font-size: 11px; margin-top: 8px; color: #6c757d;">✓ Service completed. Thank you!</p>` : 
                    ''}
            </div>
        </div>
    `).join('');
}

function displayCustomerHistory() {
    const historyList = document.getElementById('historyList');
    if (!historyList) return;
    
    const customerData = JSON.parse(localStorage.getItem('currentCustomer'));
    if (!customerData) return;
    
    const completed = bookings.filter(b => b.customerId === customerData.id && b.status === 'completed');
    
    if (completed.length === 0) {
        historyList.innerHTML = '<div class="appointment-card"><p class="empty-state">📭 No completed bookings yet</p></div>';
        return;
    }
    
    historyList.innerHTML = completed.map(booking => `
        <div class="appointment-card">
            <div class="appointment-info">
                <h4>${getServiceName(booking.serviceType)}</h4>
                <p>📅 ${formatDate(booking.date)} at ${booking.time}</p>
                <p>📍 ${booking.location || 'Not specified'}</p>
                <p>✅ Completed on: ${formatDate(booking.date)}</p>
                <p>🆔 Reference: #${booking.id}</p>
            </div>
            <div class="appointment-status status-completed">
                Completed
            </div>
        </div>
    `).join('');
}

function cancelCustomerBooking(id) {
    if (confirm('Are you sure you want to cancel this booking?\n\nThis action cannot be undone.')) {
        bookings = bookings.filter(b => b.id !== id);
        localStorage.setItem('itBookings', JSON.stringify(bookings));
        updateCustomerStats();
        displayCustomerAppointments();
        displayCustomerUpcoming();
        displayCustomerHistory();
        alert('✓ Booking cancelled successfully!');
    }
}

// Helper Functions
function getServiceName(service) {
    const services = {
        hardware: '💻 Hardware Repair',
        software: '📀 Software Installation',
        network: '🌐 Network Setup',
        virus: '🛡️ Virus/Malware Removal',
        maintenance: '🔧 Preventive Maintenance',
        data: '💾 Data Recovery'
    };
    return services[service] || service;
}

function getPriorityText(priority) {
    const priorities = {
        low: '🟢 Low (3 days)',
        medium: '🟡 Medium (2 days)',
        high: '🟠 High (24 hrs)',
        urgent: '🔴 Urgent (4 hrs)'
    };
    return priorities[priority] || priority;
}

function getStatusText(status) {
    const statuses = {
        pending: '⏳ Pending Approval',
        confirmed: '✅ Confirmed',
        'in-progress': '🔧 In Progress',
        completed: '✔️ Completed'
    };
    return statuses[status] || status;
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    try {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-PH', options);
    } catch {
        return dateString;
    }
}

// Quick action functions
function goToBookingPage() {
    document.querySelector('[data-page="booking"]')?.click();
}

function goToAppointmentsPage() {
    document.querySelector('[data-page="appointments"]')?.click();
}

function contactCustomerSupport() {
    alert('📞 IT Support Contact Information:\n\n' +
          'Hotline: (02) 8123-4567\n' +
          'Globe: 0917-123-4567\n' +
          'Smart: 0998-123-4567\n\n' +
          '📧 Email: support@itsupport.com\n\n' +
          '💬 Live Chat: Available 8:00 AM - 5:00 PM\n' +
          '📍 Office: 123 IT Park, Makati City\n\n' +
          'Emergency Support: 24/7 hotline available for urgent issues');
}

function showCustomerNotifications() {
    const customerData = JSON.parse(localStorage.getItem('currentCustomer'));
    if (!customerData) return;
    
    const customerBookings = bookings.filter(b => b.customerId === customerData.id);
    const pendingCount = customerBookings.filter(b => b.status === 'pending').length;
    const confirmedCount = customerBookings.filter(b => b.status === 'confirmed').length;
    const inProgressCount = customerBookings.filter(b => b.status === 'in-progress').length;
    
    alert(`📢 Your Notifications\n\n` +
          `⏳ Pending Approval: ${pendingCount}\n` +
          `✅ Confirmed Bookings: ${confirmedCount}\n` +
          `🔧 In Progress: ${inProgressCount}\n\n` +
          `Total Bookings: ${customerBookings.length}`);
}

function selectService(service) {
    // Go to booking page and select the service
    goToBookingPage();
    const serviceSelect = document.getElementById('serviceType');
    if (serviceSelect) {
        serviceSelect.value = service;
    }
}

// Admin Dashboard Functions (Keep your existing admin functions)
function initAdminDashboard() {
    console.log('Initializing admin dashboard...');
    // Your existing admin code here
    // ... (keep your working admin code)
}

function updateAdminStats() {
    // Your existing admin code
}

function displayRecentBookings() {
    // Your existing admin code
}

function displayAllBookings() {
    // Your existing admin code
}

function displayManageBookings(filter = 'pending') {
    // Your existing admin code
}

function displayTechnicians() {
    // Your existing admin code
}

function displayReports() {
    // Your existing admin code
}

function approveBooking(id) {
    // Your existing admin code
}

function rejectBooking(id) {
    // Your existing admin code
}

function startBooking(id) {
    // Your existing admin code
}

function completeBooking(id) {
    // Your existing admin code
}

function addTechnician() {
    // Your existing admin code
}

function toggleTechnicianStatus(id) {
    // Your existing admin code
}

function deleteTechnician(id) {
    // Your existing admin code
}

function showNotifications() {
    // Your existing admin code
}