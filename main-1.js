// ==================== Mock Data & Storage ====================
const MOCK_BOOKS = [
    {id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", category: "Fiction", coverImage: "https://via.placeholder.com/150x200?text=Gatsby"},
    {id: 2, title: "1984", author: "George Orwell", category: "Dystopian", coverImage: "https://via.placeholder.com/150x200?text=1984"},
    {id: 3, title: "To Kill a Mockingbird", author: "Harper Lee", category: "Fiction", coverImage: "https://via.placeholder.com/150x200?text=Mockingbird"},
    {id: 4, title: "The Catcher in the Rye", author: "J.D. Salinger", category: "Fiction", coverImage: "https://via.placeholder.com/150x200?text=Catcher"},
    {id: 5, title: "A Brief History of Time", author: "Stephen Hawking", category: "Science", coverImage: "https://via.placeholder.com/150x200?text=Science"},
];

const MOCK_EVENTS = [
    {id: 1, title: "Book Club Meeting", description: "Discussing The Great Gatsby", date: "2026-06-01", time: "18:00", location: "Library Hall"},
    {id: 2, title: "Author Talk", description: "A talk by a local author", date: "2026-06-15", time: "19:00", location: "Online"},
];

// Initialize storage if empty
if (!localStorage.getItem('users')) localStorage.setItem('users', JSON.stringify([]));
if (!localStorage.getItem('favorites')) localStorage.setItem('favorites', JSON.stringify({}));

// ==================== Helper Functions ====================
function getToken() { return localStorage.getItem('token'); }
function requireAuth() { if (!getToken()) window.location.href = 'index.html'; }
function logout() { localStorage.removeItem('token'); window.location.href = 'index.html'; }

function getCurrentUser() {
    const email = localStorage.getItem('token');
    const users = JSON.parse(localStorage.getItem('users'));
    return users.find(u => u.email === email);
}

// ==================== Mock API Logic ====================
async function loadUserProfile() {
    const user = getCurrentUser();
    if (!user) { logout(); return; }
    
    const usernameDisplay = document.getElementById('usernameDisplay');
    if (usernameDisplay) usernameDisplay.textContent = user.fullName;

    const welcomeMsg = document.getElementById('welcomeMessage');
    if (welcomeMsg) welcomeMsg.textContent = `Welcome, ${user.fullName}!`;
    return user;
}

// ==================== Search & Filters ====================
function setupGlobalSearch() {
    const searchInput = document.getElementById('globalSearch');
    const searchBtn = document.getElementById('searchBtn');
    if (!searchInput || !searchBtn) return;

    const performSearch = () => {
        const query = searchInput.value.trim();
        window.location.href = query ? `books.html?search=${encodeURIComponent(query)}` : 'books.html';
    };

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') performSearch(); });
}

// ===================== Auth Forms =====================
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const users = JSON.parse(localStorage.getItem('users'));
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            localStorage.setItem('token', email);
            window.location.href = 'home.html';
        } else {
            alert('Invalid credentials. Try registering first.');
        }
    });
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fullName = document.getElementById('fullName').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (password !== confirmPassword) { alert('Passwords do not match'); return; }
        
        const users = JSON.parse(localStorage.getItem('users'));
        if (users.find(u => u.email === email)) { alert('User already exists'); return; }
        
        users.push({ fullName, email, password });
        localStorage.setItem('users', JSON.stringify(users));
        alert('Registration successful! Please login.');
        window.location.href = 'index.html';
    });
}

// ==================== Page Initialization ====================
document.addEventListener('DOMContentLoaded', async () => {
    const isAuthPage = loginForm || registerForm;
    if (isAuthPage) return;

    requireAuth();
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);

    await loadUserProfile();
    setupGlobalSearch();

    if (document.getElementById('recentBooks')) {
        renderBookGrid(MOCK_BOOKS.slice(0, 4), document.getElementById('recentBooks'), true);
        loadUpcomingEvents();
    }

    if (document.getElementById('booksGrid')) {
        const urlParams = new URLSearchParams(window.location.search);
        const searchQuery = urlParams.get('search') || '';
        const category = urlParams.get('category') || 'All';
        
        const globalSearch = document.getElementById('globalSearch');
        if (globalSearch && searchQuery) globalSearch.value = searchQuery;

        const catFilter = document.getElementById('categoryFilter');
        if (catFilter) {
            catFilter.value = category;
            catFilter.addEventListener('change', (e) => {
                const selectedCat = e.target.value;
                const searchVal = document.getElementById('globalSearch')?.value.trim() || '';
                window.location.href = `books.html?search=${encodeURIComponent(searchVal)}&category=${encodeURIComponent(selectedCat)}`;
            });
        }
        
        const filtered = MOCK_BOOKS.filter(b => 
            (category === 'All' || b.category === category) &&
            (b.title.toLowerCase().includes(searchQuery.toLowerCase()) || b.author.toLowerCase().includes(searchQuery.toLowerCase()))
        );
        renderBookGrid(filtered, document.getElementById('booksGrid'), true);
    }

    if (document.getElementById('favoritesGrid')) loadFavoritesPage();
    if (document.getElementById('eventsList')) loadEvents();
});

// ==================== UI Rendering ====================
function renderBookGrid(books, container, showFavButton = true) {
    if (!container) return;
    container.innerHTML = books.map(book => `
        <div class="book-card">
            <img src="${book.coverImage}" alt="${book.title}">
            <h4>${book.title}</h4>
            <p>${book.author}</p>
            ${showFavButton 
                ? `<button class="btn-fav" onclick="addToFavorites(${book.id})">♥ Add to Favorites</button>`
                : `<button class="btn-remove-fav" onclick="removeFromFavorites(${book.id})">Remove</button>`
            }
        </div>
    `).join('');
}

window.addToFavorites = function(bookId) {
    const email = localStorage.getItem('token');
    const favs = JSON.parse(localStorage.getItem('favorites'));
    if (!favs[email]) favs[email] = [];
    if (!favs[email].includes(bookId)) {
        favs[email].push(bookId);
        localStorage.setItem('favorites', JSON.stringify(favs));
        alert('Added to favorites!');
    } else {
        alert('Already in favorites');
    }
};

window.removeFromFavorites = function(bookId) {
    const email = localStorage.getItem('token');
    const favs = JSON.parse(localStorage.getItem('favorites'));
    favs[email] = favs[email].filter(id => id !== bookId);
    localStorage.setItem('favorites', JSON.stringify(favs));
    loadFavoritesPage();
};

function loadFavoritesPage() {
    const grid = document.getElementById('favoritesGrid');
    const email = localStorage.getItem('token');
    const favIds = JSON.parse(localStorage.getItem('favorites'))[email] || [];
    const favBooks = MOCK_BOOKS.filter(b => favIds.includes(b.id));
    
    if (favBooks.length === 0) {
        grid.innerHTML = '<p>No favorites yet.</p>';
    } else {
        renderBookGrid(favBooks, grid, false);
    }
}

function loadUpcomingEvents() {
    const container = document.getElementById('upcomingEvents');
    if (!container) return;
    container.innerHTML = MOCK_EVENTS.slice(0, 3).map(event => `
        <div class="event-card">
            <h4>${event.title}</h4>
            <p>${event.description}</p>
            <button class="btn-register" onclick="alert('Registered!')">Register</button>
        </div>
    `).join('');
}

function loadEvents() {
    const container = document.getElementById('eventsList');
    if (!container) return;
    container.innerHTML = MOCK_EVENTS.map(event => `
        <div class="event-card">
            <h4>${event.title}</h4>
            <p>${event.description}</p>
            <p><strong>Date:</strong> ${event.date} | <strong>Location:</strong> ${event.location}</p>
            <button class="btn-register" onclick="alert('Registered!')">Register</button>
        </div>
    `).join('');
}
