// cart.js — powers cart.html

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('cart');
  if (!requireLogin()) return;
  loadCart();
});

async function loadCart() {
  const itemsWrap = document.getElementById('cart-items-wrap');
  const summaryWrap = document.getElementById('summary-wrap');

  try {
    const { items, total } = await api('/cart');
    refreshCartCountFromItems(items);

    if (items.length === 0) {
      itemsWrap.innerHTML = `
        <div class="empty-state">
          Your cart is empty.
          <div><a href="index.html" class="btn">Continue Shopping</a></div>
        </div>`;
      summaryWrap.innerHTML = '';
      return;
    }

    itemsWrap.innerHTML = items.map(cartItemHtml).join('');

    itemsWrap.querySelectorAll('.qty-input').forEach(input => {
      input.addEventListener('change', () => updateQuantity(Number(input.dataset.id), Number(input.value)));
    });
    itemsWrap.querySelectorAll('.remove-btn').forEach(btn => {
      btn.addEventListener('click', () => removeItem(Number(btn.dataset.id)));
    });

    summaryWrap.innerHTML = `
      <div class="cart-summary">
        <div class="total-row"><span>Total</span><span>${formatPrice(total)}</span></div>
        <button id="checkout-btn" class="btn full">Proceed to Checkout</button>
      </div>
      <div id="checkout-form-wrap"></div>
    `;
    document.getElementById('checkout-btn').addEventListener('click', showCheckoutForm);
  } catch (err) {
    itemsWrap.innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
  }
}

function cartItemHtml(item) {
  return `
    <div class="cart-item">
      <img src="${item.image}" alt="${escapeHtml(item.name)}">
      <div>
        <div class="name">${escapeHtml(item.name)}</div>
        <div class="unit-price">${formatPrice(item.price)} each</div>
      </div>
      <input type="number" class="qty-input" min="1" max="${item.stock}" value="${item.quantity}" data-id="${item.productId}">
      <div class="subtotal">${formatPrice(item.subtotal)}</div>
      <button class="remove-btn" data-id="${item.productId}" title="Remove">✕</button>
    </div>
  `;
}

async function updateQuantity(productId, quantity) {
  if (quantity < 1) quantity = 1;
  try {
    await api(`/cart/${productId}`, { method: 'PUT', body: { quantity } });
    loadCart();
  } catch (err) {
    alert(err.message);
    loadCart();
  }
}

async function removeItem(productId) {
  try {
    await api(`/cart/${productId}`, { method: 'DELETE' });
    loadCart();
  } catch (err) {
    alert(err.message);
  }
}

function showCheckoutForm() {
  const wrap = document.getElementById('checkout-form-wrap');
  wrap.innerHTML = `
    <div class="cart-summary" style="margin-top:16px;">
      <h3 style="margin-top:0;">Shipping Address</h3>
      <div id="checkout-alert"></div>
      <div class="form-group">
        <textarea id="address" rows="3" placeholder="Street address, city, postal code, country"></textarea>
      </div>
      <button id="place-order-btn" class="btn full">Place Order</button>
    </div>
  `;
  document.getElementById('place-order-btn').addEventListener('click', placeOrder);
  wrap.scrollIntoView({ behavior: 'smooth' });
}

async function placeOrder() {
  const address = document.getElementById('address').value.trim();
  const alertBox = document.getElementById('checkout-alert');

  if (!address) {
    alertBox.innerHTML = `<div class="alert error">Please enter a shipping address.</div>`;
    return;
  }

  try {
    const data = await api('/orders', { method: 'POST', body: { address } });
    setLocalCartCountHint(0);
    window.location.href = `orders.html?justPlaced=${data.order.id}`;
  } catch (err) {
    alertBox.innerHTML = `<div class="alert error">${escapeHtml(err.message)}</div>`;
  }
}

function refreshCartCountFromItems(items) {
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  setLocalCartCountHint(count);
}
