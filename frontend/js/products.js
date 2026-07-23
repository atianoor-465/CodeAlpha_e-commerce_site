// products.js — powers index.html

let currentCategory = 'All';
let currentSearch = '';

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('home');
  refreshCartCount();
  loadCategories();
  loadProducts();

  document.getElementById('search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    currentSearch = document.getElementById('search-input').value.trim();
    loadProducts();
  });
});

async function loadCategories() {
  try {
    const { categories } = await api('/products/categories');
    const filtersEl = document.getElementById('filters');
    categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = 'filter-chip';
      btn.textContent = cat;
      btn.dataset.category = cat;
      btn.addEventListener('click', () => {
        currentCategory = cat;
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        loadProducts();
      });
      filtersEl.appendChild(btn);
    });

    document.querySelector('.filter-chip[data-category="All"]').addEventListener('click', (e) => {
      currentCategory = 'All';
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      e.target.classList.add('active');
      loadProducts();
    });
  } catch (err) {
    console.error(err);
  }
}

async function loadProducts() {
  const grid = document.getElementById('product-grid');
  grid.innerHTML = '<div class="loading">Loading products...</div>';

  try {
    const params = new URLSearchParams();
    if (currentCategory && currentCategory !== 'All') params.set('category', currentCategory);
    if (currentSearch) params.set('search', currentSearch);

    const { products } = await api(`/products?${params.toString()}`);

    if (products.length === 0) {
      grid.innerHTML = `<div class="empty-state">No products match your search.</div>`;
      return;
    }

    grid.innerHTML = products.map(productCardHtml).join('');

    grid.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', () => addToCart(Number(btn.dataset.id)));
    });
  } catch (err) {
    grid.innerHTML = `<div class="empty-state">Failed to load products: ${escapeHtml(err.message)}</div>`;
  }
}

function productCardHtml(p) {
  return `
    <div class="product-card">
      <a href="product.html?id=${p.id}"><img src="${p.image}" alt="${escapeHtml(p.name)}"></a>
      <div class="info">
        <span class="category-tag">${escapeHtml(p.category)}</span>
        <h3><a href="product.html?id=${p.id}">${escapeHtml(p.name)}</a></h3>
        <div class="price">${formatPrice(p.price)}</div>
        <div class="stock-note">${p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</div>
        <div class="actions">
          <a href="product.html?id=${p.id}" class="btn secondary">Details</a>
          <button class="btn add-to-cart-btn" data-id="${p.id}" ${p.stock === 0 ? 'disabled' : ''}>Add to Cart</button>
        </div>
      </div>
    </div>
  `;
}

async function addToCart(productId) {
  if (!Auth.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }
  try {
    const data = await api('/cart', { method: 'POST', body: { productId, quantity: 1 } });
    const count = data.items.reduce((sum, i) => sum + i.quantity, 0);
    setLocalCartCountHint(count);
    alert('Added to cart!');
  } catch (err) {
    alert(err.message);
  }
}
