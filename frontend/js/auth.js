// auth.js — powers login.html and register.html

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('login');
  refreshCartCount();

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }
});

function showAlert(message, type = 'error') {
  const box = document.getElementById('alert-box');
  box.innerHTML = `<div class="alert ${type}">${escapeHtml(message)}</div>`;
}

async function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  try {
    const data = await api('/auth/register', { method: 'POST', body: { name, email, password } });
    Auth.setSession(data.token, data.user);
    window.location.href = 'index.html';
  } catch (err) {
    showAlert(err.message);
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  try {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    Auth.setSession(data.token, data.user);
    window.location.href = 'index.html';
  } catch (err) {
    showAlert(err.message);
  }
}
