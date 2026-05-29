const id = new URLSearchParams(location.search).get('id');
if (!id) location.href = 'index.html';

async function loadProduct() {
  const res  = await fetch(`/api/products/${id}`);
  if (!res.ok) { location.href = 'index.html'; return; }
  const p    = await res.json();
  document.title = `ShopAlpha - ${p.name}`;
  document.getElementById('productDetail').innerHTML = `
    <img src="${p.image}" alt="${p.name}" />
    <div class="detail-info">
      <h1>${p.name}</h1>
      <p class="category" style="color:#888;margin-bottom:.5rem">${p.category}</p>
      <p class="price">$${p.price.toFixed(2)}</p>
      <p>${p.description}</p>
      <div class="qty-row">
        <label style="font-weight:600">Qty:</label>
        <input type="number" id="qty" value="1" min="1" max="10" />
      </div>
      <button class="btn-add-cart" onclick="addToCart()">Add to Cart</button>
    </div>
  `;
}

function addToCart() {
  const qty  = parseInt(document.getElementById('qty').value) || 1;
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const existing = cart.find(i => i.id === parseInt(id));
  if (existing) existing.quantity += qty;
  else {
    fetch(`/api/products/${id}`).then(r => r.json()).then(p => {
      cart.push({ id: p.id, name: p.name, price: p.price, image: p.image, quantity: qty });
      localStorage.setItem('cart', JSON.stringify(cart));
    });
    return;
  }
  localStorage.setItem('cart', JSON.stringify(cart));
  showToast('Added to cart!');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 2500);
}

const token = localStorage.getItem('token');
if (token) {
  try {
    const user = JSON.parse(atob(token.split('.')[1]));
    document.getElementById('authLink').textContent = `Hi, ${user.name.split(' ')[0]}`;
    document.getElementById('authLink').href = '#';
  } catch {}
}

loadProduct();
