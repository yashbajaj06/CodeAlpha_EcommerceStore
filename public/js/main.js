let currentCategory = '';

async function fetchProducts(category = '', search = '') {
  let url = '/api/products?';
  if (category) url += `category=${encodeURIComponent(category)}&`;
  if (search)   url += `search=${encodeURIComponent(search)}`;
  try {
    const res  = await fetch(url);
    const data = await res.json();
    renderProducts(data);
  } catch {
    document.getElementById('productsGrid').innerHTML = '<p class="no-results">Failed to load products.</p>';
  }
}

function renderProducts(products) {
  const grid = document.getElementById('productsGrid');
  if (!products.length) {
    grid.innerHTML = '<p class="no-results">No products found.</p>';
    return;
  }
  grid.innerHTML = products.map(p => `
    <div class="product-card">
      <img src="${p.image}" alt="${p.name}" onclick="location.href='product.html?id=${p.id}'" />
      <div class="card-body">
        <h3>${p.name}</h3>
        <p class="category">${p.category}</p>
        <p class="price">$${p.price.toFixed(2)}</p>
        <div class="card-actions">
          <button class="btn-view" onclick="location.href='product.html?id=${p.id}'">Details</button>
          <button class="btn-cart" onclick="addToCart(${p.id},'${p.name.replace(/'/g,"\\'")}',${p.price},'${p.image}')">Add to Cart</button>
        </div>
      </div>
    </div>
  `).join('');
}

function addToCart(id, name, price, image) {
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const existing = cart.find(i => i.id === id);
  if (existing) existing.quantity++;
  else cart.push({ id, name, price, image, quantity: 1 });
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  showToast(`"${name}" added to cart!`);
}

function updateCartCount() {
  const cart  = JSON.parse(localStorage.getItem('cart') || '[]');
  const total = cart.reduce((s, i) => s + i.quantity, 0);
  const el    = document.getElementById('cartCount');
  if (el) el.textContent = total;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 2500);
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.cat;
    fetchProducts(currentCategory, document.getElementById('searchInput').value);
  });
});

document.getElementById('searchInput').addEventListener('input', e => {
  fetchProducts(currentCategory, e.target.value);
});

const token = localStorage.getItem('token');
if (token) {
  try {
    const user = JSON.parse(atob(token.split('.')[1]));
    const link = document.getElementById('authLink');
    link.textContent = `Hi, ${user.name.split(' ')[0]}`;
    link.href = '#';
  } catch {}
}

updateCartCount();
fetchProducts();
