/* ============================================================
   NOIR 2000 — Y2K LUXURY ATELIER
   File 5: js/gallery.js — ULTIMATE LUXURY EDITION
   Handles: product galleries — Front / Back / Detail
   Features: fade switch, active thumb, preload, keyboard,
   swipe, pinch-friendly zoom, lightbox with counter,
   thumbnail scroll, no reload, no flash
   Used by: index.html — changeImage('hoodieMain', 'path', this)
   ============================================================ */

(function () {
  'use strict';

  /* ---------- HELPERS ---------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- 1. GLOBAL changeImage — Used by onclick in HTML ---------- */
  window.changeImage = function (mainId, newSrc, thumbBtn) {
    const mainImg = document.getElementById(mainId);
    if (!mainImg || !newSrc) return;
    if (mainImg.getAttribute('src') === newSrc) {
      // Already showing — still mark active
      if (thumbBtn) setActiveThumb(thumbBtn);
      return;
    }

    const duration = prefersReducedMotion ? 0 : 200;

    // Fade out — luxury, not flash
    mainImg.style.transition = `opacity ${duration}ms ease, transform ${duration}ms ease`;
    mainImg.style.opacity = '0';
    mainImg.style.transform = 'scale(0.985)';

    setTimeout(() => {
      mainImg.setAttribute('src', newSrc);

      // Update alt + caption for accessibility
      const label = thumbBtn ? (thumbBtn.getAttribute('aria-label') || thumbBtn.textContent || '').trim() : '';
      const gallery = mainImg.closest('.gallery');
      if (gallery) {
        const productTitle = gallery.closest('.product')?.querySelector('h3')?.textContent || 'NOIR 2000';
        mainImg.setAttribute('alt', `${productTitle} — ${label || 'Photo'}`);
        // Update caption if exists
        const caption = gallery.querySelector('.gallery-caption');
        if (caption && label) caption.textContent = `Viewing: ${label} — Click image to zoom`;
      }

      const onLoad = () => {
        mainImg.style.opacity = '1';
        mainImg.style.transform = 'scale(1)';
      };
      if (mainImg.complete && mainImg.naturalWidth > 0) onLoad();
      else mainImg.addEventListener('load', onLoad, { once: true });

      if (thumbBtn) setActiveThumb(thumbBtn);
    }, duration);
  };

  function setActiveThumb(btn) {
    const wrap = btn.closest('.thumbs');
    if (!wrap) return;
    wrap.querySelectorAll('.thumb').forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    // Scroll thumb into view on mobile — subtle
    try { btn.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: prefersReducedMotion ? 'auto' : 'smooth' }); } catch (e) {}
  }

  document.addEventListener('DOMContentLoaded', () => {

    /* ---------- 2. PRELOAD — All Gallery Images, Smart ---------- */
    const preload = (src) => {
      if (!src) return;
      const img = new Image();
      img.src = src;
    };
    const preloadAll = () => {
      document.querySelectorAll('.thumbs img').forEach(img => preload(img.getAttribute('src')));
      document.querySelectorAll('.gallery-main').forEach(main => preload(main.getAttribute('src')));
    };
    // Preload after first paint so site stays fast
    setTimeout(preloadAll, 700);
    // Preload on hover — instant switch
    document.querySelectorAll('.thumbs .thumb').forEach(btn => {
      btn.addEventListener('mouseenter', () => {
        const img = btn.querySelector('img');
        if (img) preload(img.getAttribute('src'));
      }, { passive: true });
    });

    /* ---------- 3. PER-GALLERY SETUP ---------- */
    document.querySelectorAll('.gallery').forEach(gallery => {
      const main = gallery.querySelector('.gallery-main');
      const thumbs = Array.from(gallery.querySelectorAll('.thumbs .thumb'));
      if (!main || thumbs.length === 0) return;

      main.setAttribute('tabindex', '0');
      main.setAttribute('role', 'button');
      main.setAttribute('aria-label', 'Product photo — arrow keys to change, Enter to zoom, swipe on mobile');

      const getActiveIndex = () => {
        const active = gallery.querySelector('.thumbs .thumb.active');
        return active ? thumbs.indexOf(active) : 0;
      };

      const goTo = (index) => {
        const safe = (index + thumbs.length) % thumbs.length;
        const btn = thumbs[safe];
        const img = btn.querySelector('img');
        if (!img) return;
        window.changeImage(main.id, img.getAttribute('src'), btn);
        updateLightboxCounter();
      };

      const updateLightboxCounter = () => {
        const counter = document.querySelector('.noir-lightbox-counter');
        if (counter) counter.textContent = `${getActiveIndex() + 1} / ${thumbs.length}`;
      };

      /* Keyboard on main image */
      main.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); goTo(getActiveIndex() + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(getActiveIndex() - 1); }
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(gallery, main); }
      });

      /* Keyboard on thumbs */
      thumbs.forEach((btn, idx) => {
        btn.setAttribute('tabindex', '0');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
        btn.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); }
          if (e.key === 'ArrowRight') { e.preventDefault(); thumbs[(idx + 1) % thumbs.length].focus(); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); thumbs[(idx - 1 + thumbs.length) % thumbs.length].focus(); }
        });
      });

      /* Swipe on mobile — left = next, right = prev */
      let startX = 0, startY = 0, endX = 0, endY = 0;
      main.addEventListener('touchstart', (e) => {
        startX = e.changedTouches[0].screenX;
        startY = e.changedTouches[0].screenY;
      }, { passive: true });
      main.addEventListener('touchend', (e) => {
        endX = e.changedTouches[0].screenX;
        endY = e.changedTouches[0].screenY;
        const dx = endX - startX;
        const dy = endY - startY;
        if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        if (dx < 0) goTo(getActiveIndex() + 1);
        else goTo(getActiveIndex() - 1);
      }, { passive: true });

      /* Click to zoom — desktop + mobile */
      main.addEventListener('click', () => openLightbox(gallery, main));

      /* Hover lift — desktop only, luxury subtle */
      if (isFinePointer && !prefersReducedMotion) {
        main.addEventListener('mouseenter', () => { main.style.transform = 'scale(1.012)'; });
        main.addEventListener('mouseleave', () => { main.style.transform = 'scale(1)'; });
      }

      /* Store goTo for lightbox */
      gallery._noirGoTo = goTo;
      gallery._noirGetIndex = getActiveIndex;
      gallery._noirThumbs = thumbs;
    });

    /* ---------- 4. LIGHTBOX — Ultimate Luxury ---------- */
    let overlay = null;
    let currentGallery = null;
    let currentMain = null;

    function openLightbox(gallery, mainImg) {
      if (overlay) closeLightbox();
      currentGallery = gallery;
      currentMain = mainImg;

      overlay = document.createElement('div');
      overlay.className = 'noir-zoom-overlay';
      overlay.style.cssText = `
        position: fixed; inset: 0; z-index: 500;
        background: rgba(5,5,5,0.94);
        display: flex; align-items: center; justify-content: center;
        padding: 20px; cursor: zoom-out;
        animation: noirFadeIn .25s ease;
      `;

      const style = document.createElement('style');
      style.textContent = `@keyframes noirFadeIn{from{opacity:0}to{opacity:1}}`;
      overlay.appendChild(style);

      const thumbs = currentGallery._noirThumbs || [];
      const idx = currentGallery._noirGetIndex ? currentGallery._noirGetIndex() : 0;

      const img = document.createElement('img');
      img.src = mainImg.getAttribute('src');
      img.alt = mainImg.getAttribute('alt') || 'NOIR 2000 — Zoom';
      img.style.cssText = `
        max-width: 92vw; max-height: 82vh; object-fit: contain;
        border-radius: 14px; border: 1px solid rgba(255,255,255,0.25);
        box-shadow: 0 30px 80px rgba(0,0,0,0.6);
      `;

      const topBar = document.createElement('div');
      topBar.style.cssText = `position:absolute;top:16px;left:16px;right:16px;display:flex;justify-content:space-between;align-items:center;gap:10px;`;
      topBar.innerHTML = `
        <span class="noir-lightbox-counter" style="background:#F5EFE6;color:#0A0A0A;padding:7px 12px;border-radius:999px;font-size:12px;font-weight:800;letter-spacing:.06em;">${idx + 1} / ${thumbs.length}</span>
        <button class="noir-close" style="background:#F5EFE6;color:#0A0A0A;border:none;padding:10px 16px;border-radius:999px;font-weight:800;font-size:13px;cursor:pointer;">✕  Close</button>
      `;

      const prevBtn = document.createElement('button');
      prevBtn.textContent = '‹';
      prevBtn.setAttribute('aria-label', 'Previous photo');
      prevBtn.style.cssText = `position:absolute;left:14px;top:50%;transform:translateY(-50%);width:48px;height:48px;border-radius:50%;border:1px solid #fff;background:rgba(255,255,255,0.12);color:#fff;font-size:28px;cursor:pointer;backdrop-filter:blur(6px);`;

      const nextBtn = document.createElement('button');
      nextBtn.textContent = '›';
      nextBtn.setAttribute('aria-label', 'Next photo');
      nextBtn.style.cssText = prevBtn.style.cssText + `left:auto;right:14px;`;

      const bottomHint = document.createElement('p');
      bottomHint.textContent = '← → to change • ESC to close • Click anywhere to close';
      bottomHint.style.cssText = `position:absolute;bottom:16px;left:50%;transform:translateX(-50%);color:rgba(255,255,255,0.65);font-size:12px;letter-spacing:.06em;white-space:nowrap;`;

      overlay.appendChild(img);
      overlay.appendChild(topBar);
      overlay.appendChild(prevBtn);
      overlay.appendChild(nextBtn);
      overlay.appendChild(bottomHint);
      document.body.appendChild(overlay);
      document.body.style.overflow = 'hidden';

      const go = (dir) => {
        const g = currentGallery;
        if (!g || !g._noirGoTo) return;
        const cur = g._noirGetIndex();
        g._noirGoTo(cur + dir);
        // Update lightbox image to new main src after small delay
        setTimeout(() => { if (currentMain) img.src = currentMain.getAttribute('src'); }, 220);
      };

      prevBtn.addEventListener('click', (e) => { e.stopPropagation(); go(-1); });
      nextBtn.addEventListener('click', (e) => { e.stopPropagation(); go(1); });
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target === img) closeLightbox();
      });
      topBar.querySelector('.noir-close').addEventListener('click', (e) => { e.stopPropagation(); closeLightbox(); });

      const onKey = (e) => {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      };
      document.addEventListener('keydown', onKey);
      overlay._noirOnKey = onKey;
    }

    function closeLightbox() {
      if (!overlay) return;
      if (overlay._noirOnKey) document.removeEventListener('keydown', overlay._noirOnKey);
      overlay.remove();
      overlay = null;
      currentGallery = null;
      currentMain = null;
      document.body.style.overflow = '';
    }

    console.log('NOIR 2000 — gallery.js loaded ✓ — Ultimate Luxury Edition');
  });

})();
