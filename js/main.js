/* ============================================================
   NOIR 2000 — Y2K LUXURY ATELIER
   File 4: js/main.js — ULTIMATE LUXURY EDITION
   Handles: mobile menu, header, smooth scroll, reveal,
   parallax, marquee, newsletter, footer year, lazy images,
   keyboard, performance, general UX
   Does NOT handle: gallery (gallery.js), cart (cart.js),
   checkout (checkout.js) — those are separate files
   Philosophy: Fast, calm, luxury. No jank. No errors.
   ============================================================ */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {

    /* ---------- 0. HELPERS ---------- */
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    /* ---------- 1. MOBILE MENU — Luxury Drawer ---------- */
    const menuBtn = $('.mobile-menu');
    const nav = $('.nav');
    const header = $('.header');

    if (menuBtn && nav) {
      const closeMenu = () => {
        nav.classList.remove('open');
        menuBtn.textContent = '☰';
        menuBtn.setAttribute('aria-label', 'Open menu');
        menuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      };
      const openMenu = () => {
        nav.classList.add('open');
        menuBtn.textContent = '✕';
        menuBtn.setAttribute('aria-label', 'Close menu');
        menuBtn.setAttribute('aria-expanded', 'true');
      };

      menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = nav.classList.contains('open');
        if (isOpen) closeMenu(); else openMenu();
      });

      // Close on link click
      $$('a', nav).forEach(link => {
        link.addEventListener('click', closeMenu);
      });

      // Close on outside click
      document.addEventListener('click', (e) => {
        if (nav.classList.contains('open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) {
          closeMenu();
        }
      });

      // Close on ESC
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('open')) closeMenu();
      });

      // Close on resize to desktop
      window.addEventListener('resize', () => {
        if (window.innerWidth > 900 && nav.classList.contains('open')) closeMenu();
      });
    }

    /* ---------- 2. HEADER — Shadow + Shrink on Scroll ---------- */
    const onScrollHeader = () => {
      if (!header) return;
      const y = window.scrollY;
      if (y > 10) {
        header.style.boxShadow = '0 12px 34px rgba(0,0,0,0.10)';
        header.style.borderBottomColor = '#0A0A0A';
      } else {
        header.style.boxShadow = 'none';
        header.style.borderBottomColor = '#D9D9D9';
      }
      // Hide topbar on deep scroll for more space — luxury = clean
      const topbar = $('.topbar');
      if (topbar) {
        topbar.style.display = y > 140 ? 'none' : 'block';
      }
    };
    window.addEventListener('scroll', onScrollHeader, { passive: true });
    onScrollHeader();

    /* ---------- 3. SMOOTH SCROLL — Offset for Sticky Header ---------- */
    $$('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const id = anchor.getAttribute('href');
        if (!id || id.length <= 1) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const headerHeight = header ? header.offsetHeight : 74;
        const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 14;
        window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    });

    /* ---------- 4. REVEAL ON SCROLL — Luxury Fade Up + Stagger ---------- */
    const revealEls = $$('.product, .manifesto, .section-head, .steps li, .qc-list li, .two-col > div, .atelier-grid div, .styling-grid div, details, .trust-bar div');
    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      revealEls.forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(18px)';
        el.style.transition = 'opacity .7s ease, transform .7s ease';
        el.style.transitionDelay = `${Math.min(i % 4, 3) * 60}ms`;
      });
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
      revealEls.forEach(el => revealObserver.observe(el));
    } else {
      // No animation if user prefers reduced motion — luxury = calm
      revealEls.forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
    }

    /* ---------- 5. MARQUEE — Pause on Hover / Touch ---------- */
    const marqueeTrack = $('.marquee-track');
    const marqueeWrap = $('.marquee');
    if (marqueeTrack && marqueeWrap) {
      marqueeWrap.addEventListener('mouseenter', () => { marqueeTrack.style.animationPlayState = 'paused'; });
      marqueeWrap.addEventListener('mouseleave', () => { marqueeTrack.style.animationPlayState = 'running'; });
      marqueeWrap.addEventListener('touchstart', () => { marqueeTrack.style.animationPlayState = 'paused'; }, { passive: true });
      marqueeWrap.addEventListener('touchend', () => { marqueeTrack.style.animationPlayState = 'running'; }, { passive: true });
    }

    /* ---------- 6. HERO — Parallax Stars + Hero Text Lift ---------- */
    const hero = $('.hero');
    const stars = $$('.hero-star');
    if (hero && stars.length && isFinePointer && !prefersReducedMotion) {
      let raf = null;
      hero.addEventListener('mousemove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          const x = (e.clientX / window.innerWidth - 0.5) * 14;
          const y = (e.clientY / window.innerHeight - 0.5) * 14;
          stars.forEach((star, i) => {
            const factor = (i + 1) * 0.45;
            star.style.translate = `${x * factor}px ${y * factor}px`;
          });
          raf = null;
        });
      });
      hero.addEventListener('mouseleave', () => {
        stars.forEach(star => { star.style.translate = '0px 0px'; });
      });
    }

    /* ---------- 7. PRODUCT CARDS — Hover Lift (Desktop Only) ---------- */
    if (isFinePointer) {
      $$('.product').forEach(card => {
        card.addEventListener('mouseenter', () => {
          card.style.transform = 'translateY(-3px)';
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = 'translateY(0)';
        });
      });
    }

    /* ---------- 8. GALLERY THUMB — Keyboard Accessible ---------- */
    $$('.thumbs button').forEach(btn => {
      btn.setAttribute('tabindex', '0');
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          btn.click();
        }
      });
    });

    /* ---------- 9. NEWSLETTER — Validation + Luxury Success ---------- */
    const newsletterForm = $('.newsletter form');
    if (newsletterForm) {
      newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = newsletterForm.querySelector('input[type="email"]');
        const btn = newsletterForm.querySelector('button');
        if (!input || !btn) return;
        const email = input.value.trim().toLowerCase();
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

        if (!isValid) {
          input.style.border = '2px solid #ff4d4d';
          input.style.boxShadow = '0 0 0 3px rgba(255,77,77,0.15)';
          input.placeholder = 'Enter a valid email — e.g. you@email.com';
          input.value = '';
          input.focus();
          // Shake — subtle luxury, not silly
          if (!prefersReducedMotion) {
            input.animate(
              [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }],
              { duration: 220, iterations: 1 }
            );
          }
          return;
        }

        input.style.border = '2px solid #0A0A0A';
        input.style.boxShadow = 'none';
        btn.textContent = 'You Are On The List — Drop 002 ✓';
        btn.disabled = true;
        btn.style.opacity = '0.9';
        input.disabled = true;
        input.value = '';
        input.placeholder = 'Done — you will get Drop 002 first';

        // Small success note — no alert
        let note = newsletterForm.parentElement.querySelector('.newsletter-success');
        if (!note) {
          note = document.createElement('p');
          note.className = 'newsletter-success small-note';
          note.style.color = '#D9D9D9';
          note.style.marginTop = '12px';
          note.textContent = 'Welcome to NOIR 2000. Drop 002 will come to your email first.';
          newsletterForm.parentElement.appendChild(note);
        }
      });

      // Reset error on typing
      const newsletterInput = newsletterForm.querySelector('input[type="email"]');
      if (newsletterInput) {
        newsletterInput.addEventListener('input', () => {
          newsletterInput.style.border = '';
          newsletterInput.style.boxShadow = '';
        });
      }
    }

    /* ---------- 10. FOOTER YEAR — Auto Update ---------- */
    const copyright = $('.copyright');
    if (copyright) {
      const year = new Date().getFullYear();
      copyright.innerHTML = copyright.innerHTML.replace(/20\d{2}/, String(year));
    }

    /* ---------- 11. IMAGES — Lazy + Error Fallback + Fade In ---------- */
    $$('img').forEach(img => {
      if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
      if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
      img.addEventListener('load', () => { img.style.opacity = '1'; }, { once: true });
      img.addEventListener('error', () => {
        img.style.opacity = '0.25';
        img.style.filter = 'grayscale(1)';
        img.alt = 'NOIR 2000 — Image coming soon';
      }, { once: true });
    });

    /* ---------- 12. COPY — Double-click Price to Copy? No — Luxury = No Tricks ---------- */
    // Intentionally empty — no popups, no fake urgency, no spam.

    /* ---------- 13. PERFORMANCE — Preload Hero Image ---------- */
    const heroImg = $('.gallery-main');
    if (heroImg && heroImg.getAttribute('src')) {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = heroImg.getAttribute('src');
      document.head.appendChild(link);
    }

    console.log('NOIR 2000 — main.js loaded ✓ — Ultimate Luxury Edition');
  });
})();
