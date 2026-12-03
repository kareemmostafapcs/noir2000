/* ============================================================
   NOIR 2000 — Y2K LUXURY ATELIER
   File 6: js/cart.js — ULTIMATE LUXURY EDITION
   Handles: cart drawer, add / remove / quantity, total,
   subtotal, free-shipping progress, promo, persist,
   open / close, checkout bridge, luxury UX
   Used by: index.html — addToCart(name, price, sizeId),
   openCart button, cartDrawer, cartItems, cartTotal, cartCount
   ============================================================ */

(function () {
  'use strict';

  let cart = [];
  let appliedPromo = null;

  /* ---------- CONFIG — NOIR 2000 BUSINESS RULES ---------- */
  const CONFIG = {
    storageKey: 'noir2000_cart_v2',
    promoKey: 'noir2000_promo_v2',
    maxPerItem: 5, // Limited Drop 001 — max 5 per size
    freeShippingThreshold: 400, // Free 【entity-DHL¦canonical_name=DHL】 over $400
    shippingFlat: 25, // 【entity-DHL¦canonical_name=DHL】 USA 3-5 days
    promos: {
      'NOIR10': { type: 'percent', value: 10, label: 'NOIR10 — 10% off Drop 001' },
      'DROP001': { type: 'percent', value: 5, label: 'DROP001 — 5% off' },
      'NOIR2000': { type: 'fixed', value: 20, label: 'NOIR2000 — $20 off' },
    }
  };

  /* ---------- LOAD / SAVE ---------- */
  function loadCart() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (raw) cart = JSON.parse(raw) || [];
      const p = localStorage.getItem(CONFIG.promoKey);
      if (p && CONFIG.promos[p]) appliedPromo = p;
    } catch (e) {
      cart = [];
      appliedPromo = null;
    }
    // Safety: clean bad data
    cart = cart.filter(i => i && i.name && Number(i.price) > 0 && Number(i.qty) > 0);
  }

  function saveCart() {
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(cart));
      if (appliedPromo) localStorage.setItem(CONFIG.promoKey, appliedPromo);
      else localStorage.removeItem(CONFIG.promoKey);
    } catch (e) {}
    // Let checkout.js know cart changed
    document.dispatchEvent(new CustomEvent('noir:cartUpdated', { detail: { cart, totals: getTotals() } }));
  }

  /* ---------- HELPERS ---------- */
  function formatPrice(n) {
    return Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
  }

  function getSubtotal() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function getDiscount(subtotal) {
    if (!appliedPromo || !CONFIG.promos[appliedPromo]) return 0;
    const promo = CONFIG.promos[appliedPromo];
    if (promo.type === 'percent') return Math.round(subtotal * promo.value / 100);
    return Math.min(promo.value, subtotal);
  }

  function getShipping(subtotalAfterDiscount) {
    if (cart.length === 0) return 0;
    if (subtotalAfterDiscount >= CONFIG.freeShippingThreshold) return 0;
    return CONFIG.shippingFlat;
  }

  function getTotals() {
    const subtotal = getSubtotal();
    const discount = getDiscount(subtotal);
    const shipping = getShipping(subtotal - discount);
    const total = Math.max(0, subtotal - discount + shipping);
    return { subtotal, discount, shipping, total, count: getCount() };
  }

  function getCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getProductImage(name) {
    // Luxury emoji placeholder — real photos live on product card
    if (name.includes('Hoodie')) return '🧥';
    if (name.includes('Jacket')) return '🧥';
    if (name.includes('Jeans')) return '👖';
    if (name.includes('Cargo')) return '👖';
    return '✦';
  }

  /* ---------- RENDER ---------- */
  function renderCart() {
    const itemsEl = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    const countEl = document.getElementById('cartCount');
    if (!itemsEl) return;

    const t = getTotals();

    if (countEl) {
      countEl.textContent = t.count;
      // Pop animation on count change
      countEl.style.transform = 'scale(1.25)';
      setTimeout(() => { countEl.style.transform = 'scale(1)'; }, 180);
    }
    if (totalEl) totalEl.textContent = formatPrice(t.total);

    // Free shipping progress
    const remaining = Math.max(0, CONFIG.freeShippingThreshold - (t.subtotal - t.discount));
    const progress = Math.min(100, ((t.subtotal - t.discount) / CONFIG.freeShippingThreshold) * 100);

    let progressHTML = '';
    if (cart.length > 0) {
      progressHTML = `
        <div style="background:#F5EFE6;border:1px solid #E6D9B8;border-radius:12px;padding:12px 14px;margin-bottom:16px;">
          <p style="font-size:13px;margin:0 0 8px;line-height:1.5;">
            ${remaining === 0
              ? '<b>✓ Free DHL Shipping Unlocked</b> — You saved $25'
              : `Add <b>$${formatPrice(remaining)}</b> more for <b>Free 【entity-DHL¦canonical_name=DHL】 Shipping</b>`}
          </p>
          <div style="height:6px;background:#E8E0D0;border-radius:999px;overflow:hidden;">
            <div style="height:100%;width:${progress}%;background:#0A0A0A;border-radius:999px;transition:width .4s ease;"></div>
          </div>
          <p style="font-size:12px;color:#888;margin:8px 0 0;">Drop 001 — 50 pieces per style — No restock</p>
        </div>
      `;
    }

    if (cart.length === 0) {
      itemsEl.innerHTML = `
        <p class="empty-cart">Your cart is empty.<br>Add a piece from Drop 001.</p>
        <p style="text-align:center; font-size:13px; color:#888; margin-top:10px;">Drop 001 — 50 pieces per style — No restock</p>
        <button onclick="closeCart(); document.querySelector('#shop')?.scrollIntoView({behavior:'smooth'})" style="display:block;margin:18px auto 0;background:#0A0A0A;color:#F5EFE6;border:none;padding:12px 22px;border-radius:999px;font-weight:800;cursor:pointer;">Shop Drop 001 →</button>
      `;
      return;
    }

    const itemsHTML = cart.map((item, index) => `
      <div class="cart-item" style="display:flex; gap:14px; padding:14px 0; border-bottom:1px solid #eee; align-items:flex-start;">
        <div style="width:76px; height:76px; background:#EFE9DD; border-radius:12px; border:1px solid #D9D9D9; display:flex; align-items:center; justify-content:center; font-size:28px; flex-shrink:0;">${getProductImage(item.name)}</div>
        <div style="flex:1; min-width:0;">
          <b style="font-size:15px; line-height:1.3; display:block;">${item.name}</b>
          <span style="font-size:13px; color:#666;">Size: ${item.size} • $${formatPrice(item.price)} each • Qty ${item.qty}</span>
          <div style="display:flex; align-items:center; gap:10px; margin-top:10px; flex-wrap:wrap;">
            <button onclick="changeQty(${index}, -1)" aria-label="Decrease quantity" style="width:34px; height:34px; border:1.5px solid #0A0A0A; background:#fff; border-radius:50%; font-weight:800; cursor:pointer; font-size:16px;">−</button>
            <span style="font-weight:800; min-width:22px; text-align:center;">${item.qty}</span>
            <button onclick="changeQty(${index}, 1)" aria-label="Increase quantity" style="width:34px; height:34px; border:1.5px solid #0A0A0A; background:#fff; border-radius:50%; font-weight:800; cursor:pointer; font-size:16px;">+</button>
            <button onclick="removeFromCart(${index})" style="margin-left:auto; background:none; border:none; color:#999; font-size:13px; text-decoration:underline; cursor:pointer;">Remove</button>
          </div>
          ${item.qty >= CONFIG.maxPerItem ? '<p style="font-size:12px;color:#b7791f;margin:6px 0 0;">Max reached — Limited Drop 001</p>' : ''}
        </div>
        <b style="font-size:15px; white-space:nowrap;">$${formatPrice(item.price * item.qty)}</b>
      </div>
    `).join('');

    const promoHTML = `
      <div style="margin-top:16px; display:flex; gap:8px;">
        <input id="promoInput" type="text" placeholder="Promo code — try NOIR10" value="${appliedPromo || ''}" style="flex:1; padding:11px 14px; border:1.5px solid #D9D9D9; border-radius:999px; font-size:14px; outline:none; text-transform:uppercase;" />
        <button onclick="applyPromo()" style="background:#0A0A0A;color:#F5EFE6;border:none;padding:11px 18px;border-radius:999px;font-weight:800;cursor:pointer;white-space:nowrap;">Apply</button>
      </div>
      ${appliedPromo ? `<p style="font-size:13px;color:#1a7a1a;margin:8px 0 0;">✓ ${CONFIG.promos[appliedPromo].label} <button onclick="removePromo()" style="background:none;border:none;color:#999;text-decoration:underline;cursor:pointer;font-size:13px;">Remove</button></p>` : `<p id="promoError" style="font-size:13px;color:#c00;margin:8px 0 0;display:none;">Invalid code — Try NOIR10</p>`}
    `;

    const summaryHTML = `
      <div style="margin-top:18px; background:#0A0A0A; color:#F5EFE6; border-radius:14px; padding:16px; font-size:14px; line-height:2;">
        <div style="display:flex; justify-content:space-between;"><span>Subtotal</span><b>$${formatPrice(t.subtotal)}</b></div>
        ${t.discount > 0 ? `<div style="display:flex; justify-content:space-between; color:#8ee08e;"><span>Discount (${appliedPromo})</span><b>− $${formatPrice(t.discount)}</b></div>` : ''}
        <div style="display:flex; justify-content:space-between;"><span>Shipping — DHL USA</span><b>${t.shipping === 0 ? 'FREE' : '$' + formatPrice(t.shipping)}</b></div>
        <div style="display:flex; justify-content:space-between; border-top:1px solid rgba(255,255,255,0.2); padding-top:8px; margin-top:8px; font-size:16px;"><span>Total</span><b>$${formatPrice(t.total)}</b></div>
      </div>
      <div style="margin-top:14px; background:#F5EFE6; border:1px solid #E6D9B8; border-radius:12px; padding:12px 14px; font-size:13px; line-height:1.6;">
        <b>Drop 001 — Made On Order</b><br>
        Production 7–12 days after payment.<br>
        Shipping to USA 3–5 days via DHL.<br>
        14-day returns if unworn. Free size exchange — one per order.
      </div>
    `;

    itemsEl.innerHTML = progressHTML + itemsHTML + promoHTML + summaryHTML;
  }

  /* ---------- GLOBAL FUNCTIONS — Used by HTML ---------- */
  window.addToCart = function (name, price, sizeSelectId) {
    const sizeEl = sizeSelectId ? document.getElementById(sizeSelectId) : null;
    let size = 'L';
    if (sizeEl) {
      size = sizeEl.value.split(' — ')[0].split(' ')[0];
    }
    const qtyEl = document.getElementById(sizeSelectId ? sizeSelectId.replace('Size', 'Qty') : null);
    let qty = 1;
    if (qtyEl) qty = Math.min(CONFIG.maxPerItem, parseInt(qtyEl.value, 10) || 1);

    const existingIndex = cart.findIndex(i => i.name === name && i.size === size);
    if (existingIndex > -1) {
      cart[existingIndex].qty = Math.min(CONFIG.maxPerItem, cart[existingIndex].qty + qty);
    } else {
      cart.push({ name, price: Number(price), size, qty });
    }

    saveCart();
    renderCart();
    openCart();

    // Toast — luxury, not alert
    showToast(`Added ✓ — ${name} — Size ${size}`);
  };

  window.removeFromCart = function (index) {
    const removed = cart[index];
    cart.splice(index, 1);
    saveCart();
    renderCart();
    if (removed) showToast(`Removed — ${removed.name}`);
  };

  window.changeQty = function (index, delta) {
    if (!cart[index]) return;
    cart[index].qty += delta;
    if (cart[index].qty <= 0) cart.splice(index, 1);
    if (cart[index] && cart[index].qty > CONFIG.maxPerItem) cart[index].qty = CONFIG.maxPerItem;
    saveCart();
    renderCart();
  };

  window.applyPromo = function () {
    const input = document.getElementById('promoInput');
    const error = document.getElementById('promoError');
    if (!input) return;
    const code = input.value.trim().toUpperCase();
    if (CONFIG.promos[code]) {
      appliedPromo = code;
      saveCart();
      renderCart();
      showToast(`Promo applied ✓ — ${CONFIG.promos[code].label}`);
    } else {
      appliedPromo = null;
      saveCart();
      renderCart();
      const err = document.getElementById('promoError');
      if (err) err.style.display = 'block';
      input.style.borderColor = '#ff4d4d';
    }
  };

  window.removePromo = function () {
    appliedPromo = null;
    saveCart();
    renderCart();
  };

  window.clearCart = function () {
    cart = [];
    appliedPromo = null;
    saveCart();
    renderCart();
  };

  window.openCart = function () {
    const drawer = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    if (drawer) {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      // Focus first focusable for accessibility
      const closeBtn = drawer.querySelector('button');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }
    if (overlay) overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  };

  window.closeCart = function () {
    const drawer = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    if (drawer) {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    }
    if (overlay) overlay.classList.remove('show');
    document.body.style.overflow = '';
  };

  /* ---------- TOAST ---------- */
  let toastEl = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'noir-toast';
      toastEl.style.cssText = `
        position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%) translateY(20px);
        background: #0A0A0A; color: #F5EFE6; padding: 12px 20px; border-radius: 999px;
        font-size: 14px; font-weight: 700; z-index: 600; opacity: 0;
        transition: opacity .25s ease, transform .25s ease;
        box-shadow: 0 16px 40px rgba(0,0,0,0.35); max-width: 90vw; text-align: center;
      `;
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.style.opacity = '1';
    toastEl.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(() => {
      toastEl.style.opacity = '0';
      toastEl.style.transform = 'translateX(-50%) translateY(20px)';
    }, 2200);
  }

  /* ---------- INIT ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    renderCart();

    const openBtn = document.getElementById('openCart');
    if (openBtn) openBtn.addEventListener('click', openCart);

    const overlay = document.getElementById('cartOverlay');
    if (overlay) overlay.addEventListener('click', window.closeCart);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') window.closeCart();
    });

    console.log('NOIR 2000 — cart.js loaded ✓ — Ultimate Luxury Edition');
  });

})();
