/* ============================================================
   NOIR 2000 — Y2K LUXURY ATELIER
   File 7: js/checkout.js — ULTIMATE LUXURY EDITION
   Handles: checkout modal, 3-step flow, validation,
   order summary, payment mock (Card / 【entity-PayPal¦canonical_name=PayPal】 / Apple Pay),
   order ID, success screen, clear cart, save orders
   Works with: cart.js — reads cart from localStorage
   Philosophy: Calm, luxury, no confusion. One step at a time.
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'noir2000_cart_v2';
  const PROMO_KEY = 'noir2000_promo_v2';
  const ORDERS_KEY = 'noir2000_orders_v1';
  const CUSTOMER_KEY = 'noir2000_customer_v1';

  let currentStep = 1;

  function formatPrice(n) {
    return Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
  }

  function getCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) || [] : [];
    } catch (e) { return []; }
  }

  function getTotals() {
    const cart = getCart();
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    let discount = 0;
    const promo = localStorage.getItem(PROMO_KEY);
    if (promo === 'NOIR10') discount = Math.round(subtotal * 0.10);
    if (promo === 'DROP001') discount = Math.round(subtotal * 0.05);
    if (promo === 'NOIR2000') discount = Math.min(20, subtotal);
    const shipping = cart.length === 0 ? 0 : (subtotal - discount >= 400 ? 0 : 25);
    const total = Math.max(0, subtotal - discount + shipping);
    return { cart, subtotal, discount, shipping, total, promo };
  }

  function getSavedCustomer() {
    try { return JSON.parse(localStorage.getItem(CUSTOMER_KEY) || '{}'); } catch (e) { return {}; }
  }

  /* ---------- OPEN / CLOSE ---------- */
  window.openCheckout = function () {
    const cart = getCart();
    if (cart.length === 0) {
      showToast('Your cart is empty — add a piece from Drop 001 first.');
      return;
    }
    if (window.closeCart) window.closeCart();

    let modal = document.getElementById('checkoutModal');
    if (!modal) modal = createCheckoutModal();
    currentStep = 1;
    updateStepUI();
    renderCheckoutSummary();
    fillSavedCustomer();
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  window.closeCheckout = function () {
    const modal = document.getElementById('checkoutModal');
    if (!modal) return;
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  /* ---------- TOAST ---------- */
  let toastEl = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.style.cssText = `
        position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%) translateY(20px);
        background: #0A0A0A; color: #F5EFE6; padding: 12px 20px; border-radius: 999px;
        font-size: 14px; font-weight: 700; z-index: 700; opacity: 0;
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
    }, 2400);
  }

  /* ---------- CREATE MODAL ---------- */
  function createCheckoutModal() {
    const modal = document.createElement('div');
    modal.id = 'checkoutModal';
    modal.setAttribute('aria-hidden', 'true');
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 550;
      background: rgba(0,0,0,0.78); display: none;
      align-items: center; justify-content: center; padding: 14px;
    `;
    modal.innerHTML = `
      <div class="checkout-box" style="background:#FFFBF2; width:100%; max-width:600px; max-height:92vh; overflow-y:auto; border-radius:22px; padding:26px; position:relative; box-shadow:0 30px 80px rgba(0,0,0,0.45);">
        <button onclick="closeCheckout()" aria-label="Close checkout" style="position:absolute; top:16px; right:16px; background:#0A0A0A; color:#F5EFE6; border:none; width:36px; height:36px; border-radius:50%; cursor:pointer; font-weight:800; z-index:2;">✕</button>

        <p style="letter-spacing:.22em; font-size:12px; font-weight:800; margin:0 0 6px;">NOIR 2000 — DROP 001</p>
        <h2 style="font-size:28px; margin:0 0 4px; line-height:1.1;">Checkout</h2>
        <p style="color:#666; font-size:13px; margin:0 0 16px;">Made On Order • Production 7–12 days • 【entity-DHL¦canonical_name=DHL】 USA 3–5 days • 14-day returns</p>

        <!-- STEPS -->
        <div id="checkoutSteps" style="display:flex; gap:8px; margin-bottom:18px;">
          <div data-step="1" style="flex:1; text-align:center; padding:10px 6px; border-radius:999px; font-size:12px; font-weight:800; background:#0A0A0A; color:#F5EFE6;">1 — Info</div>
          <div data-step="2" style="flex:1; text-align:center; padding:10px 6px; border-radius:999px; font-size:12px; font-weight:800; background:#EFE9DD; color:#666;">2 — Shipping</div>
          <div data-step="3" style="flex:1; text-align:center; padding:10px 6px; border-radius:999px; font-size:12px; font-weight:800; background:#EFE9DD; color:#666;">3 — Payment</div>
        </div>

        <div id="checkoutSummary" style="background:#F5EFE6; border:1px solid #E6D9B8; border-radius:14px; padding:14px; margin-bottom:18px;"></div>

        <form id="checkoutForm" novalidate>
          <!-- STEP 1 — INFO -->
          <div class="co-step" data-step-panel="1">
            <label style="font-size:13px; font-weight:800;">Full Name *</label>
            <input id="coName" type="text" placeholder="Your full name" autocomplete="name" style="width:100%; padding:13px 14px; margin:6px 0 12px; border:1.5px solid #D9D9D9; border-radius:12px; font-size:15px;" />
            <label style="font-size:13px; font-weight:800;">Email * — Confirmation goes here</label>
            <input id="coEmail" type="email" placeholder="you@email.com" autocomplete="email" style="width:100%; padding:13px 14px; margin:6px 0 12px; border:1.5px solid #D9D9D9; border-radius:12px; font-size:15px;" />
            <label style="font-size:13px; font-weight:800;">Phone (WhatsApp) — For 【entity-DHL¦canonical_name=DHL】</label>
            <input id="coPhone" type="tel" placeholder="+1 ..." autocomplete="tel" style="width:100%; padding:13px 14px; margin:6px 0 4px; border:1.5px solid #D9D9D9; border-radius:12px; font-size:15px;" />
            <p style="font-size:12px; color:#888; margin:0 0 12px;">We only use this for delivery updates. No spam.</p>
          </div>

          <!-- STEP 2 — SHIPPING -->
          <div class="co-step" data-step-panel="2" style="display:none;">
            <label style="font-size:13px; font-weight:800;">Address *</label>
            <input id="coAddress" type="text" placeholder="Street, building, apartment" autocomplete="street-address" style="width:100%; padding:13px 14px; margin:6px 0 12px; border:1.5px solid #D9D9D9; border-radius:12px; font-size:15px;" />
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
              <div>
                <label style="font-size:13px; font-weight:800;">City *</label>
                <input id="coCity" type="text" placeholder="New York" autocomplete="address-level2" style="width:100%; padding:13px 14px; margin:6px 0 12px; border:1.5px solid #D9D9D9; border-radius:12px; font-size:15px;" />
              </div>
              <div>
                <label style="font-size:13px; font-weight:800;">ZIP Code *</label>
                <input id="coZip" type="text" placeholder="10001" autocomplete="postal-code" style="width:100%; padding:13px 14px; margin:6px 0 12px; border:1.5px solid #D9D9D9; border-radius:12px; font-size:15px;" />
              </div>
            </div>
            <label style="font-size:13px; font-weight:800;">Country *</label>
            <select id="coCountry" style="width:100%; padding:13px 14px; margin:6px 0 6px; border:1.5px solid #D9D9D9; border-radius:12px; font-size:15px;">
              <option value="United States">United States — DHL 3–5 days</option>
              <option value="United Kingdom">United Kingdom — DHL 3–6 days</option>
              <option value="Canada">Canada — DHL 4–6 days</option>
              <option value="UAE">UAE — DHL 2–4 days</option>
              <option value="Egypt">Egypt — DHL 2–4 days</option>
              <option value="Other">Other — DHL 5–8 days</option>
            </select>
            <p style="font-size:12px; color:#888; margin:0 0 12px;">Free DHL shipping over $400. Otherwise $25 flat.</p>
          </div>

          <!-- STEP 3 — PAYMENT -->
          <div class="co-step" data-step-panel="3" style="display:none;">
            <p style="font-size:13px; font-weight:800; margin:0 0 10px;">Payment Method</p>
            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px; margin-bottom:12px;">
              <label style="border:2px solid #0A0A0A; border-radius:12px; padding:12px 6px; text-align:center; font-weight:800; cursor:pointer; font-size:13px;"><input type="radio" name="pay" value="Card" checked /> 💳 Card</label>
              <label style="border:1.5px solid #D9D9D9; border-radius:12px; padding:12px 6px; text-align:center; font-weight:800; cursor:pointer; font-size:13px;"><input type="radio" name="pay" value="PayPal" /> PayPal</label>
              <label style="border:1.5px solid #D9D9D9; border-radius:12px; padding:12px 6px; text-align:center; font-weight:800; cursor:pointer; font-size:13px;"><input type="radio" name="pay" value="Apple Pay" />  Pay</label>
            </div>
            <div id="cardFields">
              <label style="font-size:13px; font-weight:800;">Card Number (Demo — Do not enter real card)</label>
              <input id="coCard" type="text" inputmode="numeric" placeholder="4242 4242 4242 4242" maxlength="19" style="width:100%; padding:13px 14px; margin:6px 0 12px; border:1.5px solid #D9D9D9; border-radius:12px; font-size:15px; letter-spacing:.04em;" />
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <div>
                  <label style="font-size:13px; font-weight:800;">Expiry</label>
                  <input id="coExpiry" type="text" placeholder="MM/YY" maxlength="5" style="width:100%; padding:13px 14px; margin:6px 0 12px; border:1.5px solid #D9D9D9; border-radius:12px; font-size:15px;" />
                </div>
                <div>
                  <label style="font-size:13px; font-weight:800;">CVC</label>
                  <input id="coCvc" type="text" inputmode="numeric" placeholder="123" maxlength="4" style="width:100%; padding:13px 14px; margin:6px 0 12px; border:1.5px solid #D9D9D9; border-radius:12px; font-size:15px;" />
                </div>
              </div>
            </div>
            <label style="display:flex; gap:10px; align-items:flex-start; font-size:13px; line-height:1.5; cursor:pointer;">
              <input id="coAgree" type="checkbox" checked style="margin-top:3px; width:18px; height:18px;" />
              <span>I understand this is Made On Order — production 7–12 days, no cancellation after production starts, 14-day returns if unworn.</span>
            </label>
          </div>

          <p id="checkoutError" style="color:#c00; font-size:13px; display:none; margin:12px 0 0;"></p>

          <div style="display:flex; gap:10px; margin-top:16px;">
            <button type="button" id="coBackBtn" style="display:none; flex:1; background:#fff; color:#0A0A0A; border:1.5px solid #0A0A0A; padding:15px; border-radius:999px; font-size:15px; font-weight:800; cursor:pointer;">← Back</button>
            <button type="button" id="coNextBtn" style="flex:2; background:#0A0A0A; color:#F5EFE6; border:none; padding:15px; border-radius:999px; font-size:15px; font-weight:800; cursor:pointer;">Continue →</button>
            <button type="submit" id="placeOrderBtn" style="display:none; flex:2; background:#0A0A0A; color:#F5EFE6; border:none; padding:15px; border-radius:999px; font-size:15px; font-weight:800; cursor:pointer;">Place Order</button>
          </div>
          <p style="font-size:12px; color:#888; text-align:center; margin:10px 0 0;">🔒 Secure checkout • No real charge in demo • Factory gets order after real payment</p>
        </form>

        <div id="checkoutSuccess" style="display:none; text-align:center; padding:20px 0 10px;">
          <div style="font-size:56px;">✓</div>
          <h3 style="font-size:26px; margin:10px 0 6px;">Order Confirmed</h3>
          <p id="orderIdText" style="font-weight:800; font-size:15px;"></p>
          <p style="color:#666; font-size:14px; line-height:1.6;">We sent confirmation to your email.<br>Production starts after payment.<br>Drop 001 — Thank you for being early.<br><span style="font-size:12px; color:#999;">Keep your Order ID — use it for DHL tracking.</span></p>
          <button onclick="closeCheckout()" style="margin-top:16px; background:#0A0A0A; color:#F5EFE6; border:none; padding:13px 26px; border-radius:999px; font-weight:800; cursor:pointer;">Continue Shopping</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const style = document.createElement('style');
    style.textContent = `#checkoutModal.show{display:flex !important;}`;
    document.head.appendChild(style);

    modal.addEventListener('click', (e) => { if (e.target === modal) window.closeCheckout(); });

    // Card formatting — auto spaces
    const cardInput = modal.querySelector('#coCard');
    if (cardInput) {
      cardInput.addEventListener('input', () => {
        cardInput.value = cardInput.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
      });
    }
    const expiryInput = modal.querySelector('#coExpiry');
    if (expiryInput) {
      expiryInput.addEventListener('input', () => {
        let v = expiryInput.value.replace(/\D/g, '').slice(0, 4);
        if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
        expiryInput.value = v;
      });
    }

    modal.querySelector('#coNextBtn').addEventListener('click', goNext);
    modal.querySelector('#coBackBtn').addEventListener('click', goBack);
    modal.querySelector('#checkoutForm').addEventListener('submit', handlePlaceOrder);

    // Payment toggle — hide card fields for PayPal / Apple Pay
    modal.querySelectorAll('input[name="pay"]').forEach(r => {
      r.addEventListener('change', () => {
        const cardFields = modal.querySelector('#cardFields');
        if (cardFields) cardFields.style.display = r.value === 'Card' ? 'block' : 'none';
      });
    });

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.closeCheckout(); });

    return modal;
  }

  function fillSavedCustomer() {
    const c = getSavedCustomer();
    const set = (id, val) => { const el = document.getElementById(id); if (el && val) el.value = val; };
    set('coName', c.name); set('coEmail', c.email); set('coPhone', c.phone);
    set('coAddress', c.address); set('coCity', c.city); set('coZip', c.zip);
    if (c.country) { const sel = document.getElementById('coCountry'); if (sel) sel.value = c.country; }
  }

  function updateStepUI() {
    document.querySelectorAll('#checkoutSteps [data-step]').forEach(el => {
      const step = Number(el.getAttribute('data-step'));
      if (step === currentStep) {
        el.style.background = '#0A0A0A'; el.style.color = '#F5EFE6';
      } else if (step < currentStep) {
        el.style.background = '#1a7a1a'; el.style.color = '#fff';
      } else {
        el.style.background = '#EFE9DD'; el.style.color = '#666';
      }
    });
    document.querySelectorAll('.co-step').forEach(panel => {
      const s = Number(panel.getAttribute('data-step-panel'));
      panel.style.display = s === currentStep ? 'block' : 'none';
    });
    const back = document.getElementById('coBackBtn');
    const next = document.getElementById('coNextBtn');
    const place = document.getElementById('placeOrderBtn');
    if (back) back.style.display = currentStep === 1 ? 'none' : 'block';
    if (next) next.style.display = currentStep === 3 ? 'none' : 'block';
    if (place) {
      place.style.display = currentStep === 3 ? 'block' : 'none';
      const t = getTotals();
      place.textContent = `Place Order — Pay $${formatPrice(t.total)} Securely`;
    }
    const err = document.getElementById('checkoutError');
    if (err) err.style.display = 'none';
  }

  function validateStep(step) {
    const err = document.getElementById('checkoutError');
    const show = (msg) => { err.textContent = msg; err.style.display = 'block'; return false; };
    err.style.display = 'none';
    if (step === 1) {
      const name = document.getElementById('coName').value.trim();
      const email = document.getElementById('coEmail').value.trim().toLowerCase();
      if (name.length < 3) return show('Please enter your full name.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return show('Please enter a valid email — confirmation goes there.');
      return true;
    }
    if (step === 2) {
      const address = document.getElementById('coAddress').value.trim();
      const city = document.getElementById('coCity').value.trim();
      const zip = document.getElementById('coZip').value.trim();
      if (address.length < 6) return show('Please enter your full address.');
      if (city.length < 2) return show('Please enter your city.');
      if (zip.length < 3) return show('Please enter your ZIP code.');
      return true;
    }
    return true;
  }

  function goNext() {
    if (!validateStep(currentStep)) return;
    if (currentStep < 3) { currentStep++; updateStepUI(); }
  }

  function goBack() {
    if (currentStep > 1) { currentStep--; updateStepUI(); }
  }

  function renderCheckoutSummary() {
    const el = document.getElementById('checkoutSummary');
    if (!el) return;
    const t = getTotals();
    el.innerHTML = t.cart.map(i => `
      <div style="display:flex; justify-content:space-between; font-size:14px; padding:4px 0;">
        <span>${i.name} — Size ${i.size} × ${i.qty}</span>
        <b>$${formatPrice(i.price * i.qty)}</b>
      </div>
    `).join('') + `
      <div style="border-top:1px solid #E6D9B8; margin-top:10px; padding-top:10px; font-size:14px; line-height:1.9;">
        <div style="display:flex; justify-content:space-between;"><span>Subtotal</span><b>$${formatPrice(t.subtotal)}</b></div>
        ${t.discount > 0 ? `<div style="display:flex; justify-content:space-between; color:#1a7a1a;"><span>Discount (${t.promo})</span><b>− $${formatPrice(t.discount)}</b></div>` : ''}
        <div style="display:flex; justify-content:space-between;"><span>Shipping — DHL</span><b>${t.shipping === 0 ? 'FREE' : '$' + formatPrice(t.shipping)}</b></div>
        <div style="display:flex; justify-content:space-between; font-size:16px;"><span>Total</span><b>$${formatPrice(t.total)}</b></div>
      </div>
    `;
  }

  function handlePlaceOrder(e) {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2)) { currentStep = 1; updateStepUI(); return; }
    const err = document.getElementById('checkoutError');
    const pay = document.querySelector('input[name="pay"]:checked')?.value || 'Card';
    const agree = document.getElementById('coAgree')?.checked;
    if (!agree) { err.textContent = 'Please accept the Made On Order terms to continue.'; err.style.display = 'block'; return; }
    if (pay === 'Card') {
      const card = document.getElementById('coCard').value.replace(/\s/g, '');
      const exp = document.getElementById('coExpiry').value.trim();
      const cvc = document.getElementById('coCvc').value.trim();
      if (card.length < 15) { err.textContent = 'Please enter a valid card number (demo: 4242 4242 4242 4242).'; err.style.display = 'block'; return; }
      if (exp.length < 5) { err.textContent = 'Please enter card expiry MM/YY.'; err.style.display = 'block'; return; }
      if (cvc.length < 3) { err.textContent = 'Please enter CVC.'; err.style.display = 'block'; return; }
    }
    err.style.display = 'none';

    const name = document.getElementById('coName').value.trim();
    const email = document.getElementById('coEmail').value.trim().toLowerCase();
    const phone = document.getElementById('coPhone').value.trim();
    const address = document.getElementById('coAddress').value.trim();
    const city = document.getElementById('coCity').value.trim();
    const zip = document.getElementById('coZip').value.trim();
    const country = document.getElementById('coCountry').value;

    // Save customer for next time — luxury = no retyping
    try { localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ name, email, phone, address, city, zip, country })); } catch (e) {}

    const btn = document.getElementById('placeOrderBtn');
    btn.textContent = 'Processing... Please wait';
    btn.disabled = true;

    setTimeout(() => {
      const t = getTotals();
      const orderId = 'NOIR-' + Date.now().toString().slice(-6) + '-' + Math.floor(Math.random() * 900 + 100);
      const order = {
        id: orderId,
        date: new Date().toISOString(),
        customer: { name, email, phone, address, city, zip, country },
        pay,
        items: t.cart,
        totals: t,
        status: 'Confirmed — Production starts after payment'
      };
      try {
        const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
        orders.push(order);
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      } catch (err) {}

      // Clear cart
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(PROMO_KEY);
      const countEl = document.getElementById('cartCount');
      if (countEl) countEl.textContent = '0';
      const totalEl = document.getElementById('cartTotal');
      if (totalEl) totalEl.textContent = '0';
      const itemsEl = document.getElementById('cartItems');
      if (itemsEl) itemsEl.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
      document.dispatchEvent(new CustomEvent('noir:cartUpdated'));

      document.getElementById('checkoutForm').style.display = 'none';
      document.getElementById('checkoutSteps').style.display = 'none';
      const success = document.getElementById('checkoutSuccess');
      success.style.display = 'block';
      document.getElementById('orderIdText').textContent = 'Order ID: ' + orderId;
      console.log('NOIR 2000 — Order created', order);
    }, 1200);
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.addEventListener('noir:cartUpdated', () => {
      const modal = document.getElementById('checkoutModal');
      if (modal && modal.classList.contains('show')) renderCheckoutSummary();
    });
    console.log('NOIR 2000 — checkout.js loaded ✓ — Ultimate Luxury Edition');
  });

})();
