# NOIR 2000 — Drop 001: Midnight Atelier

> *"Luxury is not loud. Luxury is heavy fabric, clean stitching, and no restock."*

Official repository for **NOIR 2000** — Y2K Luxury Atelier. Built from scratch with pure HTML, CSS, and Vanilla JavaScript (Zero frameworks, zero bloat).

---

## 01 — Project Architecture (23 Files)

```text
noir2000-site/
├── index.html                  # File 1 — Main page, all sections, SEO
├── css/
│   ├── style.css               # File 2 — Luxury styles, layout, buttons, drawer
│   └── responsive.css          # File 3 — Mobile / Tablet / Desktop breakpoints
├── js/
│   ├── main.js                 # File 4 — Menu, reveal, parallax, newsletter, performance
│   ├── gallery.js              # File 5 — Gallery, fade, zoom, lightbox, swipe, keyboard
│   ├── cart.js                 # File 6 — Cart drawer, qty, promo, free-shipping bar, persist
│   └── checkout.js             # File 7 — 3-step checkout, validation, Order ID, success
├── data/
│   └── products.json           # File 8 — Full catalog, sizes cm/inch, fabric, SEO, bundles
├── assets/                     # Files 10-22 — 13 images
│   ├── hoodie-front.jpg        # File 10
│   ├── hoodie-back.jpg         # File 11
│   ├── hoodie-detail.jpg       # File 12
│   ├── jeans-front.jpg         # File 13
│   ├── jeans-back.jpg          # File 14
│   ├── jeans-detail.jpg        # File 15
│   ├── jacket-front.jpg        # File 16
│   ├── jacket-back.jpg         # File 17
│   ├── jacket-detail.jpg       # File 18
│   ├── cargo-front.jpg         # File 19
│   ├── cargo-back.jpg          # File 20
│   ├── cargo-detail.jpg        # File 21
│   └── logo.png                # File 22 — Serif NOIR 2000, transparent
├── README.md                   # File 9 — This file
└── .gitignore                  # File 23 — Git ignore
```

---

## 02 — Drop 001 Catalog Overview

| Piece | Fabric / Weight | Craft | Price | Limit |
| :--- | :--- | :--- | :--- | :--- |
| **Star Hoodie** | 480 GSM Heavyweight Cotton | High-density Serif Embroidery | **$320** | 50 pcs |
| **Atelier Denim Jeans** | 14.5 oz Selvedge Denim | Custom Hardware & Stitching | **$340** | 50 pcs |
| **Midnight Work Jacket** | Heavy Canvas + Quilted Lining | Embroidered Crest & YKK Zip | **$420** | 50 pcs |
| **Parachute Cargo Pants** | Ripstop Cotton Blend | Articulated Knees & Drawcords | **$360** | 50 pcs |

---

## 03 — Local Development (Run Locally)

### Option A — VS Code Live Server (Recommended)
1. Open `noir2000-site/` in VS Code.
2. Right-click `index.html` → **Open with Live Server**.

### Option B — Python
```bash
python3 -m http.server 8000
# Open http://localhost:8000
```

### Option C — PHP
```bash
php -S localhost:8000
```

### Option D — Node (If you have Node)
```bash
npx serve .
```

---

## 04 — How To Deploy — GitHub Pages (Free, 2 Minutes)

1. Create private repo on GitHub: `noir2000-site`
2. Upload all 23 files — keep same folder structure
3. Go to **Settings → Pages**
4. Source: **Deploy from a branch** → Branch: `main` → Folder: `/ (root)`
5. Save. Live at: `https://YOUR-USERNAME.github.io/noir2000-site/`
6. Later: Connect custom domain `noir2000.com` in same Pages settings.

### Git Commands
```bash
git init
git add .
git commit -m "feat: rebuild README.md - ultimate luxury edition, full docs, brand bible, launch checklist"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/noir2000-site.git
git push -u origin main
```

### Deploy Checklist
- [ ] All 23 files uploaded, same structure
- [ ] `index.html` at root, not inside subfolder
- [ ] Images in `assets/` — no broken images
- [ ] Pages shows green check — site live

---

## 05 — How The Site Works — File By File

### File 1 — `index.html`
- Hero, marquee, Drop 001 grid, manifesto, QC, styling, FAQ, newsletter, footer
- SEO: Title, description, OG tags, JSON-LD for NOIR 2000
- Each product: Gallery (Front / Back / Detail) + Size select + Qty + Add to Cart

### File 2 & 3 — `css/style.css` & `css/responsive.css`
- Custom CSS variables for luxury palette (`#0A0A0A` & `#F5EFE6`)
- Editorial typography hierarchy, smooth transitions, slide-out drawers
- Fluid breakpoints for Desktop, Tablet, and Mobile viewports

### File 4 — `js/main.js` — Ultimate Luxury Edition
- Mobile menu — drawer, ESC to close, outside click
- Header — shadow + shrink on scroll, topbar hides on deep scroll
- Smooth scroll — offset for sticky header
- Reveal on scroll — fade-up + stagger, respects `prefers-reduced-motion`
- Hero parallax — stars move with mouse (desktop only)
- Newsletter — validation, luxury success, no alert
- Images — lazy + error fallback + fade-in
- Performance — preload hero image

### File 5 — `js/gallery.js` — Ultimate Luxury Edition
- Click thumbnail → main fades to new photo
- Click main → luxury lightbox with `‹ ›` + counter `1 / 3`
- Arrow keys ← →, ESC to close, Enter to zoom
- Swipe on mobile — left = next, right = prev
- Preload all gallery images after 700ms — no waiting
- Keyboard on thumbs — Tab + Arrow keys

### File 6 — `js/cart.js` — Ultimate Luxury Edition
- Drawer opens from right, overlay, ESC to close
- Quantity + / − — **max 5 per item** (Limited Drop)
- Promo: `NOIR10` = 10% off, `DROP001` = 5% off, `NOIR2000` = $20 off
- Free-shipping progress bar — Free DHL over $400
- Cart saved in `localStorage` — stays after refresh
- Toast: `Added ✓ — Star Hoodie — Size L`
- Event: `noir:cartUpdated` — checkout listens to it

### File 7 — `js/checkout.js` — Ultimate Luxury Edition
- **3 steps:** 1 — Info → 2 — Shipping → 3 — Payment
- Validation: name, email, address, city, ZIP, card (demo)
- Payment: Card / PayPal / Apple Pay — **Demo mode, no real charge**
- Card auto-format: `4242 4242 4242 4242` + `MM/YY`
- Save customer — next checkout auto-fills
- On success: Order ID `NOIR-XXXXXX-XXX` + cart cleared + order saved in `localStorage` key `noir2000_orders_v1`

### File 8 — `data/products.json` — Ultimate Luxury Edition
- Single source of truth for all 4 products
- Sizes with cm/inch, fabric, details, care, styling, SEO
- Bundles: Full Drop $1,340 / Hoodie + Jeans $620
- Use this file to feed future Shopify / factory integration

---

## 06 — Brand Bible — DO NOT BREAK

### Colors — Never Change
- **Black:** `#0A0A0A` — primary, buttons, text
- **Cream:** `#F5EFE6` — background, cards, drawer
- **Light Gray:** `#D9D9D9` — borders, secondary
- **Gold accent (rare):** `#E6D9B8` — only for promo / luxury badges

### Typography
- **Headings:** Serif — `Playfair Display` / `Times New Roman` — Luxury
- **Body:** Sans — `Inter` / System — Clean, readable
- **Logo:** Serif, small, embroidered — Never big, never silly, never gradient

### Tone — Luxury, Calm, Professional
- ✅ "Drop 001 — 50 pieces — No restock"
- ✅ "480 GSM — heavyweight, not thin"
- ✅ "Embroidery only — never peels"
- ❌ No "BUY NOW!!!", no "HOT DEAL", no silly emojis in product copy
- ❌ No fake urgency, no countdown timers, no popups
- ❌ No print — always say embroidery only

### Photos — Rules
- 3 photos per piece minimum: **Front / Back / Detail**
- Background: Cream or Light Gray — never busy
- Model: Y2K styling, baggy fit, clean background
- Real fabric texture must show — no AI plastic skin
- Logo: Small, serif, embroidered — never large print

### Packaging
- **Box:** Matte black rigid box — NOIR 2000 embossed, 38x30x12cm
- **Bag:** Cream dust bag — drawstring, embroidered logo
- **Extras:** Thank you card + Sticker (matte black) + Size exchange card + Numbered card 01/50

---

## 07 — How To Go Live With Real Money — Next Steps (Planning Only)

> ⚠️ **Do NOT do this until you agree.** This is planning only. No contact, no payment.

### Step 1 — Shopify (Recommended for Real Sales)
- Create Shopify free trial → `noir2000.myshopify.com`
- Move this design to Shopify theme OR use Shopify Buy Button in this site
- Connect domain later from profit — `noir2000.com`

### Step 2 — Payments
- **Stripe** — Cards, Apple Pay — needs business docs
- **PayPal** — Easiest to start — connect in Shopify or in `checkout.js`
- In demo, `checkout.js` is mock. Replace `handlePlaceOrder` with Stripe / PayPal call.

### Step 3 — Factory — Made On Order (Zero Capital)
- Options: **Pietra** / **Supliful** / Alibaba factory
- Flow: `Customer Orders → Payment Cleared → Factory Produces & Ships → Profit Kept`
- **Rule:** Never pay upfront. Customer pays first. Factory takes its cut automatically.

### Step 4 — Marketing — AI Videos (No Samples)
- 14 videos before launch — 2 per day
- Types: Product close-up / Outfit / Drop teaser / Fabric detail / Unboxing
- Use AI video tools — no samples needed, no photoshoot cost

---

## 08 — Testing Checklist — Before Launch

### Desktop
- [ ] Open on Chrome / Safari — no console errors
- [ ] Add all 4 products — totals correct, promo `NOIR10` works
- [ ] Gallery — fade, lightbox, arrows, ESC all work
- [ ] Checkout 3 steps — validation shows errors, success shows Order ID
- [ ] All 12 product images load — no broken image

### Mobile
- [ ] iPhone + Android — menu, gallery swipe, cart drawer work
- [ ] Checkout form — keyboard doesn't hide buttons
- [ ] Toast visible, not cut off

### Content
- [ ] Prices correct: $320 / $340 / $420 / $360
- [ ] Footer year auto-updates
- [ ] Newsletter validation — invalid shows error, valid shows success
- [ ] No typo in NOIR 2000 — never ONYX, never NOIR2000 without space in logo

---

## 09 — Troubleshooting

| Issue | Cause | Fix |
| :--- | :--- | :--- |
| **Images not loading** | Wrong file extension (`.png` vs `.jpg`) or case-sensitive path on GitHub Pages | Ensure all product photos in `assets/` are lowercase `.jpg` and `logo.png` is lowercase. |
| **`products.json` fetch error** | Opening `index.html` directly via `file://` protocol (CORS block) | Run via local server (Live Server, Python, or Node) as shown in Section 03. |
| **Cart not updating in checkout** | `localStorage` blocked in private/incognito mode | Test in standard browser window or ensure `noir:cartUpdated` event fires properly. |
| **GitHub Pages 404** | `index.html` placed inside a subfolder instead of root | Move all files so `index.html` sits directly in the root of `main` branch. |

---

## 10 — Credits

**Brand:** NOIR 2000 — Y2K Luxury Atelier  
**Drop:** 001 — Midnight Atelier  
**Built with:** HTML + CSS + JS — No frameworks  
**Founder:** NOIR 2000 Founder  
**Philosophy:** *"Luxury is not loud. Luxury is heavy fabric, clean stitching, and no restock."*

---

### License

© 2026 NOIR 2000. All rights reserved. Drop 001 designs, photos, and copy are property of NOIR 2000.  
Do not copy, resell, or reproduce NOIR 2000 designs without permission.
