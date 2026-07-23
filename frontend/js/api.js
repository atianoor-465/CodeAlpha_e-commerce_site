// api.js — shared helpers used across every page

const API_BASE = '/api';

const Auth = {
  getToken() { return localStorage.getItem('token'); },
  getUser() {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  },
  setSession(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },
  clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  isLoggedIn() { return !!Auth.getToken(); }
};

// Generic fetch wrapper that adds JSON headers + auth token automatically
async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = Auth.getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  let data = {};
  try { data = await res.json(); } catch (e) { /* no body */ }

  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}

// ---- Navbar (rendered on every page) ----
function renderNavbar(activePage = '') {
  const user = Auth.getUser();
  const nav = document.getElementById('nav-links');
  if (!nav) return;

  const cartCount = getLocalCartCountHint();

  nav.innerHTML = `
    <a href="index.html" class="${activePage === 'home' ? 'active' : ''}">Shop</a>
    <a href="cart.html" class="cart-link ${activePage === 'cart' ? 'active' : ''}">
      Cart ${cartCount ? `<span class="cart-badge" id="cart-badge">${cartCount}</span>` : ''}
    </a>
    ${user ? `
      <a href="orders.html" class="${activePage === 'orders' ? 'active' : ''}">My Orders</a>
      <span style="color:#6b7280;font-size:0.85rem;">Hi, ${escapeHtml(user.name.split(' ')[0])}</span>
      <button id="logout-btn">Logout</button>
    ` : `
      <a href="login.html" class="${activePage === 'login' ? 'active' : ''}">Login</a>
      <a href="register.html" class="btn" style="padding:7px 14px;">Sign Up</a>
    `}
  `;

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      Auth.clearSession();
      window.location.href = 'index.html';
    });
  }
}

// We don't have a full cart fetch on every page load (keeps pages fast),
// so we keep a lightweight count cached locally and refresh it after cart actions.
function getLocalCartCountHint() {
  return Number(sessionStorage.getItem('cartCount') || 0);
}
function setLocalCartCountHint(count) {
  sessionStorage.setItem('cartCount', String(count));
  const badge = document.getElementById('cart-badge');
  if (badge) badge.textContent = count;
}

async function refreshCartCount() {
  if (!Auth.isLoggedIn()) { setLocalCartCountHint(0); return; }
  try {
    const data = await api('/cart');
    const count = data.items.reduce((sum, i) => sum + i.quantity, 0);
    setLocalCartCountHint(count);
  } catch (e) { /* silent */ }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatPrice(n) {
  return `$${Number(n).toFixed(2)}`;
}

function requireLogin(redirectTo = 'login.html') {
  if (!Auth.isLoggedIn()) {
    window.location.href = redirectTo;
    return false;
  }
  return true;
}
