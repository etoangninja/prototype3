// auth.js - Shared authentication functions

// Login initialization
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        initLogin();
    }
});

function initLogin() {
    // User type selector
    const userTypeBtns = document.querySelectorAll('.user-type-btn');
    let selectedType = 'customer';
    
    userTypeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            userTypeBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            selectedType = this.getAttribute('data-type');
        });
    });
    
    // Login form submission
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        // Customer login
        if (selectedType === 'customer' && email === 'customer@email.com' && password === 'customer123') {
            const customerData = {
                id: Date.now(),
                name: 'Juan Dela Cruz',
                email: email,
                phone: '09123456789',
                company: 'ABC Corporation',
                defaultLocation: 'Makati City'
            };
            localStorage.setItem('currentUser', JSON.stringify(customerData));
            localStorage.setItem('userType', 'customer');
            window.location.href = 'customer-dashboard.html';
        } 
        // Admin login
        else if (selectedType === 'admin' && email === 'admin@itsupport.com' && password === 'admin123') {
            const adminData = {
                id: 1,
                name: 'Admin User',
                email: email,
                role: 'Administrator'
            };
            localStorage.setItem('currentUser', JSON.stringify(adminData));
            localStorage.setItem('userType', 'admin');
            window.location.href = 'admin-dashboard.html';
        }
        else {
            alert('Invalid credentials!\n\nCustomer: customer@email.com / customer123\nAdmin: admin@itsupport.com / admin123');
        }
    });
}