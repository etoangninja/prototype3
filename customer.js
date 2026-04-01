// customer.js - Customer Dashboard Functions

let bookings = JSON.parse(localStorage.getItem('itBookings')) || [];
let currentUser = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const userType = localStorage.getItem('userType');
    
    if (!currentUser || userType !== 'customer') {
        window.location.href = 'login.html';
        return;
    }
    
    // Set user name
    document.getElementById('userName').textContent = currentUser.name;
    
    // Load profile data
    document.getElementById('fullName').value = currentUser.name;
    document.getElementById('profileEmail').value = currentUser.email;
    document.getElementById('phone').value = currentUser.phone || '';
    
    // Initialize dashboard
    updateStats();
    displayUpcoming();
    displayAppointments();
    displayHistory();
    
    // Setup event listeners
    setupNavigation();
    setupBookingForm();
    setupProfileForm();
    setupFilterButtons();
    
    // Set min date for booking
    const dateInput = document.getElementById('preferredDate');
    if (dateInput) {
        dateInput.min = new Date().toISOString().split('T')[0];
    }
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
        e.preventDefault();
        localStorage.removeItem('currentUser');
        localStorage.removeItem('userType');
        window.location.href = 'login.html';
    });
});

function setupNavigation() {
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
            document.getElementById(`${page}Page`).classList.add('active');
        });
    });
}

function setupBookingForm() {
    const form = document.getElementById('bookingForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const newBooking = {
            id: Date.now(),
            customerId: currentUser.id,
            customerName: currentUser.name,
            customerEmail: currentUser.email,
            customerPhone: currentUser.phone,
            serviceType: document.getElementById('serviceType').value,
            priority: document.getElementById('priority').value,
            date: document.getElementById('preferredDate').value,
            time: document.getElementById('preferredTime').value,
            description: document.getElementById('description').value,
            location: document.getElementById('location').value,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        
        if (!newBooking.serviceType || !newBooking.date || !newBooking.time || !newBooking.description || !newBooking.location) {
            alert('Please fill in all fields!');
            return;
        }
        
        bookings.push(newBooking);
        localStorage.setItem('itBookings', JSON.stringify(bookings));
        
        alert(`✓ Booking submitted! Reference: #${newBooking.id}`);
        form.reset();
        
        updateStats();
        displayUpcoming();
        displayAppointments();
        displayHistory();
        
        // Go to appointments
        document.querySelector('[data-page="appointments"]').click();
    });
}

function setupProfileForm() {
    const form = document.getElementById('profileForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        currentUser.name = document.getElementById('fullName').value;
        currentUser.phone = document.getElementById('phone').value;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        document.getElementById('userName').textContent = currentUser.name;
        alert('Profile updated!');
    });
}

function setupFilterButtons() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            displayAppointments(this.getAttribute('data-filter'));
        });
    });
}

function updateStats() {
    const customerBookings = bookings.filter(b => b.customerId === currentUser.id);
    document.getElementById('totalBookings').textContent = customerBookings.length;
    document.getElementById('pendingBookings').textContent = customerBookings.filter(b => b.status === 'pending' || b.status === 'confirmed').length;
    document.getElementById('completedBookings').textContent = customerBookings.filter(b => b.status === 'completed').length;
}

function displayUpcoming() {
    const container = document.getElementById('upcomingList');
    const customerBookings = bookings.filter(b => b.customerId === currentUser.id && b.status !== 'completed');
    const upcoming = customerBookings.sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 5);
    
    if (upcoming.length === 0) {
        container.innerHTML = '<div class="appointment-card"><p>No upcoming appointments</p></div>';
        return;
    }
    
    container.innerHTML = upcoming.map(booking => `
        <div class="appointment-card">
            <div class="appointment-info">
                <h4>${getServiceName(booking.serviceType)}</h4>
                <p>📅 ${formatDate(booking.date)} at ${booking.time}</p>
                <p>📍 ${booking.location}</p>
            </div>
            <div class="appointment-status status-${booking.status}">${getStatusText(booking.status)}</div>
        </div>
    `).join('');
}

function displayAppointments(filter = 'all') {
    const container = document.getElementById('appointmentsList');
    let customerBookings = bookings.filter(b => b.customerId === currentUser.id);
    
    if (filter !== 'all') {
        customerBookings = customerBookings.filter(b => b.status === filter);
    }
    
    customerBookings.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (customerBookings.length === 0) {
        container.innerHTML = '<div class="appointment-card"><p>No appointments found</p></div>';
        return;
    }
    
    container.innerHTML = customerBookings.map(booking => `
        <div class="appointment-card">
            <div class="appointment-info">
                <h4>${getServiceName(booking.serviceType)}</h4>
                <p>📅 ${formatDate(booking.date)} at ${booking.time}</p>
                <p>🔧 Priority: ${getPriorityText(booking.priority)}</p>
                <p>📝 ${booking.description.substring(0, 100)}</p>
                <p>🆔 #${booking.id}</p>
            </div>
            <div>
                <div class="appointment-status status-${booking.status}">${getStatusText(booking.status)}</div>
                ${booking.status === 'pending' ? `<button onclick="cancelBooking(${booking.id})" class="btn-cancel">Cancel</button>` : ''}
            </div>
        </div>
    `).join('');
}

function displayHistory() {
    const container = document.getElementById('historyList');
    const completed = bookings.filter(b => b.customerId === currentUser.id && b.status === 'completed');
    
    if (completed.length === 0) {
        container.innerHTML = '<div class="appointment-card"><p>No history</p></div>';
        return;
    }
    
    container.innerHTML = completed.map(booking => `
        <div class="appointment-card">
            <div class="appointment-info">
                <h4>${getServiceName(booking.serviceType)}</h4>
                <p>📅 ${formatDate(booking.date)} at ${booking.time}</p>
                <p>✅ Completed</p>
            </div>
            <div class="appointment-status status-completed">Completed</div>
        </div>
    `).join('');
}

function cancelBooking(id) {
    if (confirm('Cancel this booking?')) {
        bookings = bookings.filter(b => b.id !== id);
        localStorage.setItem('itBookings', JSON.stringify(bookings));
        updateStats();
        displayUpcoming();
        displayAppointments();
        displayHistory();
        alert('Booking cancelled!');
    }
}

function getServiceName(service) {
    const services = { hardware: 'Hardware Repair', software: 'Software Installation', network: 'Network Setup', virus: 'Virus Removal', maintenance: 'Maintenance' };
    return services[service] || service;
}

function getPriorityText(priority) {
    const priorities = { low: 'Low (3d)', medium: 'Medium (2d)', high: 'High (24h)', urgent: 'Urgent (4h)' };
    return priorities[priority] || priority;
}

function getStatusText(status) {
    const statuses = { pending: 'Pending', confirmed: 'Confirmed', 'in-progress': 'In Progress', completed: 'Completed' };
    return statuses[status] || status;
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
}