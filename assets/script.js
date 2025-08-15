function isLocalStorageAvailable() {
    try {
        const test = 'test';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch(e) {
        return false;
    }
}

// Inisialisasi penyimpanan data pengguna jika belum ada
if (isLocalStorageAvailable() && !localStorage.getItem('users')) {
    localStorage.setItem('users', JSON.stringify([]));
}

// Mendapatkan data pengguna dari localStorage
function getUsers() {
    if (isLocalStorageAvailable()) {
        return JSON.parse(localStorage.getItem('users')) || [];
    }
    return [];
}

// Menyimpan data pengguna ke localStorage
function saveUsers(users) {
    if (isLocalStorageAvailable()) {
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Fungsi untuk mendapatkan halaman saat ini
function getCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('register.html')) {
        return 'register';
    } else if (path.includes('home.html')) {
        return 'home';
    } else {
        return 'login';
    }
}

// Cek status login
function checkLoginStatus() {
    const currentUser = isLocalStorageAvailable() ? localStorage.getItem('currentUser') : null;
    
    // Jika tidak ada user yang login dan halaman saat ini adalah home, redirect ke login
    if (!currentUser && getCurrentPage() === 'home') {
        window.location.href = 'login.html';
        return;
    }
    
    // Jika ada user yang login dan halaman saat ini bukan home, redirect ke home
    if (currentUser && getCurrentPage() !== 'home' && getCurrentPage() !== 'register') {
        window.location.href = 'home.html';
    }
}

// Form Login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            // Login berhasil
            if (isLocalStorageAvailable()) {
                localStorage.setItem('currentUser', JSON.stringify(user));
                // Redirect langsung ke home.html
                window.location.href = 'home.html';
            }
        } else {
            // Login gagal
            alert('Email atau kata sandi salah!');
        }
    });
}

// Form Register
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;
        
        const users = getUsers();
        
        // Validasi email sudah digunakan atau belum
        if (users.some(u => u.email === email)) {
            alert('Email sudah terdaftar!');
            return;
        }
        
        // Validasi konfirmasi password
        if (password !== confirmPassword) {
            alert('Konfirmasi kata sandi tidak cocok!');
            return;
        }
        
        // Daftarkan pengguna
        const newUser = { name, email, password };
        users.push(newUser);
        saveUsers(users);
        
        // Reset form dan redirect ke login
        registerForm.reset();
        alert('Registrasi berhasil! Silakan login.');
        window.location.href = 'login.html';
    });
}

// Halaman Home/Dashboard
if (getCurrentPage() === 'home') {
    const currentUser = isLocalStorageAvailable() ? JSON.parse(localStorage.getItem('currentUser')) : null;
    
    if (currentUser) {
        // Tampilkan informasi pengguna di profil
        if (document.getElementById('profile-name')) {
            document.getElementById('profile-name').textContent = currentUser.name;
        }
        
        if (document.getElementById('profile-email')) {
            document.getElementById('profile-email').textContent = currentUser.email;
        }
        
        // Set inisial untuk avatar
        const initials = currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'A';
        
        if (document.getElementById('profile-initial')) {
            document.getElementById('profile-initial').textContent = initials;
        }
        
        if (document.getElementById('profile-image-initial')) {
            document.getElementById('profile-image-initial').textContent = initials;
        }
    }
    
    // Toggle sidebar di mobile
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('-translate-x-full');
        });
    }
    
    // Profile dropdown
    const profileButton = document.getElementById('profile-button');
    const profileDropdown = document.getElementById('profile-dropdown');
    
    if (profileButton && profileDropdown) {
        profileButton.addEventListener('click', function() {
            profileDropdown.classList.toggle('hidden');
        });
        
        // Menutup dropdown jika klik di luar
        document.addEventListener('click', function(event) {
            if (!profileButton.contains(event.target) && !profileDropdown.contains(event.target)) {
                profileDropdown.classList.add('hidden');
            }
        });
    }
    
    // Logout button
    const logoutButton = document.getElementById('logout-button');
    if (logoutButton) {
        logoutButton.addEventListener('click', function() {
            if (isLocalStorageAvailable()) {
                localStorage.removeItem('currentUser');
            }
            window.location.href = '/pages/login.html';
        });
    }
}

// Periksa status login setiap kali halaman dimuat
window.addEventListener('DOMContentLoaded', checkLoginStatus);