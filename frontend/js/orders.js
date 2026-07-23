// orders.js — powers orders.html

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('orders');
  if (!requireLogin()) return;
  refreshCartCount();
  loadOrders();
});

async function loadOrders() {
  const wrap = document.getElementById('orders-wrap');
  const params = new URLSearchParams(window.location.search);
  const justPlaced = params.get('justPlaced');

  try {
    const { orders } = await api('/orders');

    let banner = '';
    if (justPlaced) {
      banner = `<div class="alert success">🎉 Order #${escapeHtml(justPlaced)} placed successfully!</div>`;
    }

    if (orders.length === 0) {
      wrap.innerHTML = banner + `
        <div class="empty-state">
          You haven't placed any orders yet.
          <div><a href="index.html" class="btn">Start Shopping</a></div>
        </div>`;
      return;
    }

    wrap.innerHTML = banner + orders.map(orderCardHtml).join('');
  } catch (err) {
    wrap.innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
  }
}

function orderCardHtml(order) {
  const date = new Date(order.createdAt).toLocaleString();
  return `
    <div class="order-card">
      <div class="order-head">
        <div><strong>Order #${order.id}</strong> &middot; ${date}</div>
        <span class="status-badge">${escapeHtml(order.status)}</span>
      </div>
      <div>
        ${order.items.map(i => `
          <div class="order-line">
            <span>${escapeHtml(i.name)} &times; ${i.quantity}</span>
            <span>${formatPrice(i.subtotal)}</span>
          </div>
        `).join('')}
      </div>
      <div class="order-line" style="margin-top:8px;font-weight:700;color:#1f2937;border-top:1px solid #e5e7eb;padding-top:8px;">
        <span>Shipping to: ${escapeHtml(order.address)}</span>
        <span>Total: ${formatPrice(order.total)}</span>
      </div>
    </div>
  `;
}
