const token = localStorage.getItem('token');

function renderCart() {
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const container = document.getElementById('cartItems');
  const summary   = document.getElementById('cartSummary');

  if (token) {
    try {
      const user = JSON.parse(atob(token.split('.')[1]));
      document.getElementById('authLink').textContent = `Hi, ${user.name.split(' ')[0]}`;
      document.getElementById('authLink').href = '#';
    } catch {}
  }

  if (!cart.length) {
    container.innerHTML = '<div class="cart-empty"><h3>Your cart is empty</h3><p><a href="index.html">Continue shopping</a></p></div>';
    summary.innerHTML = '';
    return;
  }

  container.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <img src="${item.image || 'https://via.placeholder.com/70'}" alt="${item.name}" />
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p class="cart-item-price">$${item.price.toFixed(2)} each</p>
      </div>
      <div class="cart-item-qty">
        <button onclick="changeQty(${idx}, -1)">−</button>
        <span>${item.quantity}</span>
        <button onclick="changeQty(${idx}, 1)">+</button>
      </div>
      <strong style="min-width:70px;text-align:right">$${(item.price * item.quantity).toFixed(2)}</strong>
      <button onclick="removeItem(${idx})" style="background:none;border:none;color:#e74c3c;cursor:pointer;font-size:1.2rem">✕</button>
    </div>
  `).join('');

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  summary.innerHTML = `
    <div class="cart-summary">
      <div class="cart-total-row"><span>Total</span><span>$${total.toFixed(2)}</span></div>
      <button class="btn-checkout" onclick="checkout()">Place Order</button>
    </div>
  `;
}

function changeQty(idx, delta) {
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  cart[idx].quantity = Math.max(1, cart[idx].quantity + delta);
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}

function removeItem(idx) {
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  cart.splice(idx, 1);
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}

async function checkout() {
  if (!token) { location.href = 'login.html'; return; }
  const cart  = JSON.parse(localStorage.getItem('cart') || '[]');
  const items = cart.map(i => ({ product_id: i.id, quantity: i.quantity }));
  try {
    const res  = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ items })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    localStorage.removeItem('cart');
    showToast(`Order #${data.orderId} placed! Total: $${data.total}`);
    setTimeout(() => renderCart(), 2600);
  } catch (e) {
    showToast(`Error: ${e.message}`);
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 3000);
}

renderCart();
