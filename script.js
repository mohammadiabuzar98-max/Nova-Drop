const categories = [
  { name: 'Streetwear', sub: 'Layer up. Stand out.', filter: 'Streetwear', icon: '✳', className: 'category-wear' },
  { name: 'Sneaker', sub: 'Dein Schritt. Dein Style.', filter: 'Sneaker', icon: '↗', className: 'category-shoes' },
  { name: 'Accessoires', sub: 'Die Details zählen.', filter: 'Accessoires', icon: '✦', className: 'category-accessories' }
];
const products = [
  { id: 'hoodie', name: 'Nova Oversized Hoodie', category: 'Streetwear', price: 79.99, label: 'Bestseller', color: 'mint', icon: 'N' },
  { id: 'sneaker', name: 'Air Nova 360', category: 'Sneaker', price: 129.99, label: 'New drop', color: 'orange', icon: '↗' },
  { id: 'cap', name: 'Nightline Cap', category: 'Accessoires', price: 29.99, label: 'Nur online', color: 'blue', icon: '✦' },
  { id: 'tee', name: 'Nova Essential Tee', category: 'Streetwear', price: 39.99, label: 'Essential', color: 'sand', icon: 'N' },
  { id: 'crewneck', name: 'After Hours Crewneck', category: 'Streetwear', price: 69.99, label: 'Bestseller', color: 'blue', icon: 'ND' },
  { id: 'socks', name: 'Drop Logo Socks', category: 'Accessoires', price: 14.99, label: 'New drop', color: 'mint', icon: '✳' },
  { id: 'runner', name: 'Cloudline Runner', category: 'Sneaker', price: 109.99, label: 'Limited', color: 'sand', icon: '↗' },
  { id: 'bag', name: 'Transit Crossbody', category: 'Accessoires', price: 44.99, label: 'Everyday', color: 'orange', icon: 'N' }
];
const money = amount => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(amount);
const categoryGrid = document.querySelector('#categoryGrid');
const productGrid = document.querySelector('#productGrid');
const filterPills = document.querySelector('#filterPills');
const searchInput = document.querySelector('#searchInput');
const noResults = document.querySelector('#noResults');
let activeFilter = 'Alle';
let query = '';
let sortMode = 'featured';
let cart = loadCart();
let toastTimer;

function loadCart() {
  try { return JSON.parse(localStorage.getItem('nova-drop-cart') || '[]'); }
  catch { return []; }
}
function saveCart() {
  try { localStorage.setItem('nova-drop-cart', JSON.stringify(cart)); } catch { /* Storage may be unavailable in private browsing. */ }
}
function renderCategories() {
  categoryGrid.innerHTML = categories.map(category => `
    <button class="category-card ${category.className}" type="button" data-category="${category.filter}">
      <span class="category-kicker">NOVA / COLLECTION</span><h3>${category.name}</h3><span class="category-sub">${category.sub} <b>↗</b></span><i class="category-icon" aria-hidden="true">${category.icon}</i>
    </button>`).join('');
  categoryGrid.querySelectorAll('.category-card').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.category)));
}
function priceNumber(product) { return product.price; }
function renderProducts() {
  let visible = products.filter(product => (activeFilter === 'Alle' || product.category === activeFilter) && `${product.name} ${product.category}`.toLowerCase().includes(query));
  if (sortMode === 'price-low') visible = [...visible].sort((a,b) => a.price - b.price);
  if (sortMode === 'price-high') visible = [...visible].sort((a,b) => b.price - a.price);
  productGrid.innerHTML = visible.map(product => `
    <article class="product-card" data-name="${product.name}" data-category="${product.category}">
      <div class="product-image product-${product.color}"><span class="product-tag">${product.label}</span><span class="product-art" aria-hidden="true">${product.icon}</span><button class="quick-add" type="button" aria-label="${product.name} in den Warenkorb">+</button></div>
      <div class="product-info"><p class="product-category">${product.category}</p><h3>${product.name}</h3><div class="product-bottom"><strong>${money(product.price)}</strong><span class="product-rating" aria-label="Bewertung 4,9 von 5">★★★★★ <small>4,9</small></span></div></div>
    </article>`).join('');
  noResults.hidden = visible.length > 0;
  productGrid.querySelectorAll('.quick-add').forEach(button => button.addEventListener('click', () => {
    const product = visible[Number(button.closest('.product-card').dataset.index)] || products.find(item => item.name === button.closest('.product-card').querySelector('h3').textContent);
    addToCart(product);
  }));
  productGrid.querySelectorAll('.product-card').forEach(card => {
    const product = products.find(item => item.name === card.querySelector('h3').textContent);
    card.querySelector('.quick-add').addEventListener('click', () => addToCart(product));
  });
}
function renderFilters() {
  const filters = ['Alle', ...categories.map(category => category.filter)];
  filterPills.innerHTML = filters.map(filter => `<button type="button" class="filter-pill ${filter === activeFilter ? 'selected' : ''}" aria-pressed="${filter === activeFilter}" data-filter="${filter}">${filter}</button>`).join('');
  filterPills.querySelectorAll('button').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
}
function setFilter(filter) {
  activeFilter = filter;
  renderFilters();
  renderProducts();
  document.querySelector('#bestseller').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function addToCart(product) {
  if (!product) return;
  const existing = cart.find(item => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
  saveCart(); renderCart(); showToast(`${product.name} liegt jetzt im Warenkorb.`);
}
function changeQuantity(id, amount) {
  const item = cart.find(entry => entry.id === id);
  if (!item) return;
  item.quantity += amount;
  cart = cart.filter(entry => entry.quantity > 0);
  saveCart(); renderCart();
}
function renderCart() {
  const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.querySelector('#cartCount').textContent = quantity;
  document.querySelector('#cartHeadingCount').textContent = `(${quantity})`;
  document.querySelector('#cartTotal').textContent = money(subtotal);
  document.querySelector('#cartItems').innerHTML = cart.length ? cart.map(item => `
    <article class="cart-item"><span class="cart-item-art">N</span><div class="cart-item-details"><h4>${item.name}</h4><span>${money(item.price)}</span><div class="quantity-control"><button type="button" data-quantity="-1" data-id="${item.id}" aria-label="Menge verringern">−</button><span>${item.quantity}</span><button type="button" data-quantity="1" data-id="${item.id}" aria-label="Menge erhöhen">+</button></div></div><button class="remove-item" type="button" data-id="${item.id}" aria-label="${item.name} entfernen">×</button></article>`).join('') : '<p class="empty-cart">Dein Warenkorb wartet auf seinen ersten Drop.</p>';
  document.querySelectorAll('[data-quantity]').forEach(button => button.addEventListener('click', () => changeQuantity(button.dataset.id, Number(button.dataset.quantity))));
  document.querySelectorAll('.remove-item').forEach(button => button.addEventListener('click', () => changeQuantity(button.dataset.id, -999)));
  const remaining = Math.max(0, 100 - subtotal);
  document.querySelector('#shippingMessage').textContent = remaining ? `Noch ${money(remaining)} bis zum kostenlosen Versand` : 'Nice! Dein Versand geht auf uns.';
  document.querySelector('#shippingProgress').style.width = `${Math.min(100, subtotal / 100 * 100)}%`;
}
function openCart() { document.querySelector('#cartDrawer').classList.add('open'); document.querySelector('#overlay').classList.add('open'); document.body.classList.add('drawer-open'); document.querySelector('#cartClose').focus(); }
function closeCart() { document.querySelector('#cartDrawer').classList.remove('open'); document.querySelector('#overlay').classList.remove('open'); document.body.classList.remove('drawer-open'); document.querySelector('#cartToggle').focus(); }
function showToast(message) {
  const toast = document.querySelector('#toast'); toast.textContent = message; toast.classList.add('visible');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}
renderCategories(); renderFilters(); renderProducts(); renderCart();
document.querySelector('#cartToggle').addEventListener('click', openCart);
document.querySelector('#cartClose').addEventListener('click', closeCart);
document.querySelector('#overlay').addEventListener('click', closeCart);
document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeCart(); document.querySelector('#searchPanel').classList.remove('open'); } });
document.querySelector('#searchToggle').addEventListener('click', () => { const panel = document.querySelector('#searchPanel'); panel.classList.toggle('open'); if (panel.classList.contains('open')) searchInput.focus(); });
searchInput.addEventListener('input', event => { query = event.target.value.trim().toLowerCase(); renderProducts(); });
document.querySelector('#sortProducts').addEventListener('change', event => { sortMode = event.target.value; renderProducts(); });
document.querySelector('#menuToggle').addEventListener('click', event => { const nav = document.querySelector('#mainNav'); const expanded = event.currentTarget.getAttribute('aria-expanded') === 'true'; event.currentTarget.setAttribute('aria-expanded', String(!expanded)); nav.classList.toggle('open', !expanded); });
document.querySelectorAll('#mainNav a').forEach(link => link.addEventListener('click', () => { document.querySelector('#mainNav').classList.remove('open'); document.querySelector('#menuToggle').setAttribute('aria-expanded', 'false'); }));
document.querySelector('#nextProducts').addEventListener('click', () => productGrid.scrollBy({ left: 300, behavior: 'smooth' }));
document.querySelector('#prevProducts').addEventListener('click', () => productGrid.scrollBy({ left: -300, behavior: 'smooth' }));
document.querySelector('#checkoutBtn').addEventListener('click', () => showToast('Der Checkout ist noch nicht angeschlossen. Es wird keine Zahlung ausgelöst.'));
document.querySelector('#newsletterForm').addEventListener('submit', event => { event.preventDefault(); showToast('Danke! Der Newsletter ist in diesem Demo noch nicht angeschlossen.'); event.currentTarget.reset(); });
const hero = document.querySelector('#heroVisual'); const logo = document.querySelector('.crystal-logo');
if (window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  hero.addEventListener('pointermove', event => { const bounds = hero.getBoundingClientRect(); const x = (event.clientX - bounds.left) / bounds.width - .5; const y = (event.clientY - bounds.top) / bounds.height - .5; logo.style.animation = 'none'; logo.style.transform = `translate(-50%,-50%) rotateX(${-y * 12}deg) rotateY(${x * 16}deg)`; });
  hero.addEventListener('pointerleave', () => { logo.style.animation = ''; logo.style.transform = ''; });
}
