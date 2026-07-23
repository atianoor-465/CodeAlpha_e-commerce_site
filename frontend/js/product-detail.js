// product-detail.js — powers product.html

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();
  refreshCartCount();
  loadProduct();
});

function getProductId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

async function loadProduct() {
  const wrap = document.getElementById('product-detail-wrap');
  const id = getProductId();

  if (!id) {
    wrap.innerHTML = `<div class="empty-state">No product specified.</div>`;
    return;
  }

  try {
    const { product: p } = await api(`/products/${id}`);

    wrap.innerHTML = `
      <div class="product-detail">
        <img src="${p.image}" alt="${escapeHtml(p.name)}">
        <div>
          <span class="category-tag">${escapeHtml(p.category)}</span>
          <h1>${escapeHtml(p.name)}</h1>
          <div class="price">${formatPrice(p.price)}</div>
          <p class="desc">${escapeHtml(p.description)}</p>
          <p class="stock-note">${p.stock > 0 ? `✅ ${p.stock} in stock` : '❌ Out of stock'}</p>
          <div class="qty-row">
            <label for="qty">Quantity:</label>
            <input type="number" id="qty" value="1" min="1" max="${p.stock}">
          </div>
          <button id="add-cart-btn" class="btn full" ${p.stock === 0 ? 'disabled' : ''}>Add to Cart</button>
          <a href="index.html" class="btn secondary full" style="margin-top:10px;">&larr; Back to shop</a>
        </div>
      </div>
    `;

    document.getElementById('add-cart-btn')?.addEventListener('click', () => {
      const qty = Number(document.getElementById('qty').value) || 1;
      addToCartFromDetail(p.id, qty);
    });
  } catch (err) {
    wrap.innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
  }
}

async function addToCartFromDetail(productId, quantity) {
  if (!Auth.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }
  try {
    const data = await api('/cart', { method: 'POST', body: { productId, quantity } });
    const count = data.items.reduce((sum, i) => sum + i.quantity, 0);
    setLocalCartCountHint(count);
    alert('Added to cart!');
  } catch (err) {
    alert(err.message);
  }
}
