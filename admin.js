// admin.js - Admin Dashboard Functions

let bookings = JSON.parse(localStorage.getItem('itBookings')) || [];
let technicians = JSON.parse(localStorage.getItem('technicians')) || [
    { id: 1, name: 'Juan Santos', specialty: 'Hardware', status: 'available', phone: '09123456789' },
    { id: 2, name: 'Maria Reyes', specialty: 'Network', status: 'available', phone: '09123456790' }
];
let currentUser = null;

document.addEventListener('DOMContentLoaded', function() {
    currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const userType = localStorage.getItem('userType');
    
    if (!currentUser || userType !== 'admin') {
        window.location.href = 'login.html';
        return;
    }
    
    document.getElementById('adminName').textContent = currentUser.name;
    
    updateStats();
    displayRecentBookings();
    displayAllBookings();
    displayManageBookings();
    displayTechnicians();
    
    setupNavigation();
    setupManageFilters();
    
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

function setupManageFilters() {
    const filterBtns = document.querySelectorAll('#manageBookingsPage .filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            displayManageBookings(this.getAttribute('data-filter'));
        });
    });
}

function updateStats() {
    document.getElementById('totalBookings').textContent = bookings.length;
    document.getElementById('pendingBookings').textContent = bookings.filter(b => b.status === 'pending').length;
    document.getElementById('inProgressBookings').textContent = bookings.filter(b => b.status === 'in-progress').length;
    document.getElementById('completedBookings').textContent = bookings.filter(b => b.status === 'completed').length;
}

function displayRecentBookings() {
    const container = document.getElementById('recentBookings');
    const recent = [...bookings].reverse().slice(0, 5);
    
    if (recent.length === 0) {
        container.innerHTML = '<div class="appointment-card"><p>No bookings</p></div>';
        return;
    }
    
    container.innerHTML = recent.map(booking => `
        <div class="appointment-card">
            <div class="appointment-info">
                <h4>${getServiceName(booking.serviceType)} - ${booking.customerName}</h4>
                <p>📅 ${formatDate(booking.date)} at ${booking.time}</p>
                <p>👤 ${booking.customerEmail}</p>
            </div>
            <div class="appointment-status status-${booking.status}">${getStatusText(booking.status)}</div>
        </div>
    `).join('');
}

function displayAllBookings() {
    const container = document.getElementById('allBookingsList');
    
    if (bookings.length === 0) {
        container.innerHTML = '<div class="appointment-card"><p>No bookings</p></div>';
        return;
    }
    
    container.innerHTML = bookings.map(booking => `
        <div class="appointment-card">
            <div class="appointment-info">
                <h4>${getServiceName(booking.serviceType)}</h4>
                <p>👤 ${booking.customerName} (${booking.customerEmail})</p>
                <p>📅 ${formatDate(booking.date)} at ${booking.time}</p>
                <p>📍 ${booking.location}</p>
                <p>🆔 #${booking.id}</p>
            </div>
            <div class="appointment-status status-${booking.status}">${getStatusText(booking.status)}</div>
        </div>
    `).join('');
}

function displayManageBookings(filter = 'pending') {
    const container = document.getElementById('manageBookingsList');
    let filtered = bookings.filter(b => b.status === filter);
    
    if (filtered.length === 0) {
        container.innerHTML = '<div class="appointment-card"><p>No bookings</p></div>';
        return;
    }
    
    container.innerHTML = filtered.map(booking => `
        <div class="appointment-card">
            <div class="appointment-info">
                <h4>${getServiceName(booking.serviceType)} - ${booking.customerName}</h4>
                <p>📅 ${formatDate(booking.date)} at ${booking.time}</p>
                <p>📝 ${booking.description.substring(0, 100)}</p>
                <p>📍 ${booking.location}</p>
                <p>📞 ${booking.customerPhone || 'N/A'}</p>
            </div>
            <div>
                <div class="appointment-status status-${booking.status}">${getStatusText(booking.status)}</div>
                <div class="action-buttons">
                    ${booking.status === 'pending' ? `
                        <button onclick="approveBooking(${booking.id})" class="btn-approve">Approve</button>
                        <button onclick="rejectBooking(${booking.id})" class="btn-reject">Reject</button>
                    ` : ''}
                    ${booking.status === 'confirmed' ? `
                        <button onclick="startBooking(${booking.id})" class="btn-start">Start</button>
                    ` : ''}
                    ${booking.status === 'in-progress' ? `
                        <button onclick="completeBooking(${booking.id})" class="btn-complete">Complete</button>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

function displayTechnicians() {
    const container = document.getElementById('techniciansList');
    
    container.innerHTML = technicians.map(tech => `
        <div class="technician-card">
            <h4>${tech.name}</h4>
            <p>🔧 ${tech.specialty}</p>
            <p>📞 ${tech.phone}</p>
            <span class="technician-status status-${tech.status}">${tech.status === 'available' ? 'Available' : 'Busy'}</span>
            <div class="tech-actions">
                <button onclick="toggleStatus(${tech.id})" class="btn-small">${tech.status === 'available' ? 'Set Busy' : 'Set Available'}</button>
                <button onclick="deleteTech(${tech.id})" class="btn-small btn-danger">Delete</button>
            </div>
        </div>
    `).join('');
}

function approveBooking(id) {
    const booking = bookings.find(b => b.id === id);
    if (booking) {
        booking.status = 'confirmed';
        localStorage.setItem('itBookings', JSON.stringify(bookings));
        updateStats();
        displayRecentBookings();
        displayAllBookings();
        displayManageBookings();
        alert(`✓ Booking #${id} approved!`);
    }
}

function rejectBooking(id) {
    if (confirm('Reject this booking?')) {
        bookings = bookings.filter(b => b.id !== id);
        localStorage.setItem('itBookings', JSON.stringify(bookings));
        updateStats();
        displayRecentBookings();
        displayAllBookings();
        displayManageBookings();
        alert(`✗ Booking rejected!`);
    }
}

function startBooking(id) {
    const booking = bookings.find(b => b.id === id);
    if (booking) {
        booking.status = 'in-progress';
        localStorage.setItem('itBookings', JSON.stringify(bookings));
        updateStats();
        displayRecentBookings();
        displayAllBookings();
        displayManageBookings();
        alert(`🔧 Service started for #${id}`);
    }
}

function completeBooking(id) {
    const booking = bookings.find(b => b.id === id);
    if (booking) {
        booking.status = 'completed';
        localStorage.setItem('itBookings', JSON.stringify(bookings));
        updateStats();
        displayRecentBookings();
        displayAllBookings();
        displayManageBookings();
        alert(`✓ Booking #${id} completed!`);
    }
}

function addTechnician() {
    const name = prompt('Technician name:');
    const specialty = prompt('Specialty:');
    const phone = prompt('Phone:');
    
    if (name && specialty && phone) {
        technicians.push({
            id: Date.now(),
            name, specialty, phone,
            status: 'available'
        });
        localStorage.setItem('technicians', JSON.stringify(technicians));
        displayTechnicians();
        alert('Technician added!');
    }
}

function toggleStatus(id) {
    const tech = technicians.find(t => t.id === id);
    if (tech) {
        tech.status = tech.status === 'available' ? 'busy' : 'available';
        localStorage.setItem('technicians', JSON.stringify(technicians));
        displayTechnicians();
    }
}

function deleteTech(id) {
    if (confirm('Delete this technician?')) {
        technicians = technicians.filter(t => t.id !== id);
        localStorage.setItem('technicians', JSON.stringify(technicians));
        displayTechnicians();
    }
}

function getServiceName(service) {
    const services = { hardware: 'Hardware', software: 'Software', network: 'Network', virus: 'Virus', maintenance: 'Maintenance' };
    return services[service] || service;
}

function getStatusText(status) {
    const statuses = { pending: 'Pending', confirmed: 'Confirmed', 'in-progress': 'In Progress', completed: 'Completed' };
    return statuses[status] || status;
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
}