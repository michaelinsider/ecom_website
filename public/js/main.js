/* ── Toast ───────────────────────────────────────────────── */
function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = 'toast show' + (type === 'error' ? ' error' : '');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.className = 'toast'; }, 3000);
}

/* ── Update cart badge ───────────────────────────────────── */
function updateCartBadge(count) {
  const badge = document.querySelector('.cart-badge');
  const icon = document.querySelector('.cart-icon');
  if (count > 0) {
    if (badge) {
      badge.textContent = count;
    } else if (icon) {
      const span = document.createElement('span');
      span.className = 'cart-badge';
      span.textContent = count;
      icon.appendChild(span);
    }
  } else if (badge) {
    badge.remove();
  }
}

/* ── Product page ────────────────────────────────────────── */
const sizeOptions = document.getElementById('size-options');
const colorOptions = document.getElementById('color-options');
const selectedColorLabel = document.getElementById('selected-color-label');

if (sizeOptions) {
  sizeOptions.addEventListener('click', e => {
    const btn = e.target.closest('.size-btn');
    if (!btn) return;
    sizeOptions.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
}

if (colorOptions) {
  colorOptions.addEventListener('click', e => {
    const btn = e.target.closest('.color-btn-large');
    if (!btn) return;
    colorOptions.querySelectorAll('.color-btn-large').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    if (selectedColorLabel) selectedColorLabel.textContent = btn.dataset.color;
  });
}

const qtyInput = document.getElementById('quantity');
const qtyMinus = document.getElementById('qty-minus');
const qtyPlus = document.getElementById('qty-plus');

if (qtyMinus) {
  qtyMinus.addEventListener('click', () => {
    const v = parseInt(qtyInput.value);
    if (v > 1) qtyInput.value = v - 1;
  });
}
if (qtyPlus) {
  qtyPlus.addEventListener('click', () => {
    const v = parseInt(qtyInput.value);
    if (v < 10) qtyInput.value = v + 1;
  });
}

const addToCartBtn = document.getElementById('add-to-cart-btn');
if (addToCartBtn) {
  addToCartBtn.addEventListener('click', async () => {
    const activeSize = sizeOptions ? sizeOptions.querySelector('.size-btn.active') : null;
    const activeColor = colorOptions ? colorOptions.querySelector('.color-btn-large.active') : null;

    if (!activeSize) { showToast('Please select a size', 'error'); return; }
    if (!activeColor) { showToast('Please select a color', 'error'); return; }

    const body = {
      productId: addToCartBtn.dataset.productId,
      name: addToCartBtn.dataset.productName,
      price: addToCartBtn.dataset.productPrice,
      size: activeSize.dataset.size,
      color: activeColor.dataset.color,
      quantity: parseInt(qtyInput ? qtyInput.value : 1)
    };

    addToCartBtn.disabled = true;
    addToCartBtn.textContent = 'Adding…';

    try {
      const res = await fetch('/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (data.success) {
        showToast('Added to cart!');
        updateCartBadge(data.cartCount);
      } else {
        showToast(data.error || 'Failed to add', 'error');
      }
    } catch {
      showToast('Network error', 'error');
    } finally {
      addToCartBtn.disabled = false;
      addToCartBtn.textContent = 'Add to Cart';
    }
  });
}

/* ── Cart page ───────────────────────────────────────────── */
function getCartRowData(row) {
  return {
    productId: row.dataset.productId,
    size: row.dataset.size,
    color: row.dataset.color
  };
}

async function refreshCartPage() {
  const res = await fetch('/api/cart');
  const { cart } = await res.json();

  let subtotal = 0;
  document.querySelectorAll('.cart-row').forEach(row => {
    const pid = row.dataset.productId;
    const size = row.dataset.size;
    const color = row.dataset.color;
    const item = cart.find(i => i.productId === pid && i.size === size && i.color === color);
    if (item) {
      row.querySelector('.cart-qty-val').textContent = item.quantity;
      const lineTotal = (item.price * item.quantity).toFixed(2);
      row.querySelector('.cart-item-total').textContent = '$' + lineTotal;
      subtotal += item.price * item.quantity;
    }
  });

  const shipping = subtotal > 0 && subtotal < 50 ? 5.99 : 0;
  const total = subtotal + shipping;

  const subtotalEl = document.getElementById('summary-subtotal');
  const shippingEl = document.getElementById('summary-shipping');
  const totalEl = document.getElementById('summary-total');
  if (subtotalEl) subtotalEl.textContent = '$' + subtotal.toFixed(2);
  if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Free' : '$' + shipping.toFixed(2);
  if (totalEl) totalEl.textContent = '$' + total.toFixed(2);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  updateCartBadge(cartCount);
}

const cartBody = document.getElementById('cart-body');
if (cartBody) {
  cartBody.addEventListener('click', async e => {
    const row = e.target.closest('.cart-row');
    if (!row) return;
    const data = getCartRowData(row);

    if (e.target.classList.contains('cart-qty-plus') || e.target.classList.contains('cart-qty-minus')) {
      const currentQty = parseInt(row.querySelector('.cart-qty-val').textContent);
      const newQty = e.target.classList.contains('cart-qty-plus') ? currentQty + 1 : currentQty - 1;

      const res = await fetch('/api/cart/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, quantity: newQty })
      });
      const result = await res.json();
      if (result.success) {
        if (newQty <= 0) {
          row.remove();
          if (!document.querySelector('.cart-row')) location.reload();
        }
        await refreshCartPage();
        updateCartBadge(result.cartCount);
      }
    }

    if (e.target.classList.contains('cart-remove')) {
      const res = await fetch('/api/cart/remove', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (result.success) {
        row.remove();
        updateCartBadge(result.cartCount);
        if (!document.querySelector('.cart-row')) location.reload();
        else await refreshCartPage();
      }
    }
  });
}

/* ── Checkout form ───────────────────────────────────────── */
const checkoutForm = document.getElementById('checkout-form');
if (checkoutForm) {
  checkoutForm.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('place-order-btn');
    btn.disabled = true;
    btn.textContent = 'Placing order…';

    const fd = new FormData(checkoutForm);
    const body = Object.fromEntries(fd.entries());

    try {
      const res = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (data.success) {
        window.location.href = '/success/' + data.orderId;
      } else {
        showToast(data.error || 'Order failed', 'error');
        btn.disabled = false;
        btn.textContent = 'Place Order';
      }
    } catch {
      showToast('Network error', 'error');
      btn.disabled = false;
      btn.textContent = 'Place Order';
    }
  });
}

/* ── Auth page ───────────────────────────────────────────── */
const authTabs = document.querySelectorAll('.auth-tab');
authTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    authTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    document.getElementById(tab.dataset.tab + '-form').classList.add('active');
    const errorEl = document.getElementById('auth-error');
    if (errorEl) errorEl.style.display = 'none';
  });
});

function showAuthError(msg) {
  const el = document.getElementById('auth-error');
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = loginForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Signing in…';
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: document.getElementById('login-email').value,
          password: document.getElementById('login-password').value
        })
      });
      const data = await res.json();
      if (data.success) {
        window.location.href = data.redirect || '/user';
      } else {
        showAuthError(data.error);
        btn.disabled = false;
        btn.textContent = 'Sign In';
      }
    } catch {
      showAuthError('Network error. Please try again.');
      btn.disabled = false;
      btn.textContent = 'Sign In';
    }
  });
}

const signupForm = document.getElementById('signup-form');
if (signupForm) {
  signupForm.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = signupForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Creating account…';
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: document.getElementById('signup-name').value,
          email: document.getElementById('signup-email').value,
          password: document.getElementById('signup-password').value,
          confirmPassword: document.getElementById('signup-confirm').value
        })
      });
      const data = await res.json();
      if (data.success) {
        window.location.href = data.redirect || '/user';
      } else {
        showAuthError(data.error);
        btn.disabled = false;
        btn.textContent = 'Create Account';
      }
    } catch {
      showAuthError('Network error. Please try again.');
      btn.disabled = false;
      btn.textContent = 'Create Account';
    }
  });
}

/* ── Logout ──────────────────────────────────────────────── */
async function logout() {
  const res = await fetch('/api/auth/logout', { method: 'POST' });
  const data = await res.json();
  if (data.success) window.location.href = data.redirect || '/';
}

const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) logoutBtn.addEventListener('click', logout);

const footerLogout = document.getElementById('footer-logout');
if (footerLogout) footerLogout.addEventListener('click', e => { e.preventDefault(); logout(); });
