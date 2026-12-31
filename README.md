<div align="center">

# VS Backings

**Artisan Home Bakery Storefront & Kitchen Admin Manager**

Small-batch homemade brownies, cakes, cupcakes, and cookies — crafted with buttery smooth scrolling, responsive design, instant customization, WhatsApp ordering, and built-in product & inventory management.

![Angular 18](https://img.shields.io/badge/Angular-18-dd0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Lenis](https://img.shields.io/badge/Scroll-Lenis%20Smooth-3d221b?style=flat-square)
![Deploy](https://img.shields.io/badge/Deploy-Vercel%20Ready-000000?style=flat-square&logo=vercel&logoColor=white)

</div>

---

## Highlights

### Storefront (`/`)
- **Warm editorial bakery design** powered by *Fraunces*, *DM Sans*, and *Caveat* typography with a cream, espresso, caramel, and butter color palette.
- **Smooth motion & inertia scrolling** powered by [Lenis](https://github.com/darkroomengineering/lenis) running outside Angular's zone for silky performance:
  - GPU-composited scroll progress bar & parallax hero imagery
  - Masked hero headline entrance, spinning orbit rings, floating badges & infinite marquee ribbon
  - Scroll-triggered reveal animations via reusable `[appReveal]` directive
  - Built-in **Motion: Smooth / Motion: Calm** toggle in the footer (saved in `localStorage`)
- **Curated 18-item catalog** with **18 unique, photo-matched images** (zero duplicates or mismatched stock photos):
  - **3 Brownies** · **8 Cakes** · **4 Cupcakes** · **3 Cookies**
- **Discovery & filtering**: Category showcase cards, category filter pills, live search bar, flour/eggless badges, and low-stock indicators.
- **Interactive Customization Modal**: Choose weight (`250g`, `500g`, `1kg`), flour (`Maida` / `Ragi`), preference (`Egg` / `Eggless`), and add toppings (`+₹30` each) with live price calculation.

### Baking Tray & Checkout (`/cart`)
- Inline `−` / `+` quantity controls and item removal.
- Live subtotal, preferred delivery date picker (minimum set to today), and 10-digit WhatsApp phone validation.
- Automatic inventory deduction on order placement.
- Celebratory confetti confirmation screen with a **one-tap WhatsApp order message link**.

### Kitchen Admin Dashboard (`/admin`)
- **Live KPI strip**: Total revenue, active orders, low-stock count, and menu treat count.
- **Low-stock alert banner** with instant `+10` restock buttons.
- **Full Product CRUD** (`Products` tab):
  - **Add** new products with name, category, description, base price (`₹` for 500g), stock, flour & egg options, toppings (plus custom topping input).
  - **Image picker**: Choose from the 18 local gallery photos, paste any image URL, or **upload a local image** (auto-resized via `<canvas>` to fit `localStorage`).
  - **Edit / Update** any product with real-time storefront and cart price syncing.
  - **Quick stock controls** (`−` / `+` stepper and `+10` restock).
  - **Safe Delete** with inline two-step confirmation (`Remove → Delete / Cancel`).
  - **Search, category filter & Reset menu** button to restore the default 18-item catalog.
- **Order Workflow** (`Orders` tab):
  - Status filter chips (`All`, `Pending`, `Baking`, `Out for Delivery`, `Delivered`).
  - Inline itemized bake summary per order card.
  - One-click **WhatsApp status update** link generator.

### Fully Responsive
Optimized from **320px compact phones** through tablets (`768px–820px`), laptops (`1080px`), and large desktop screens with zero horizontal overflow.

---

## Tech Stack

| Layer | Choice |
| --- | --- |
| Framework | Angular 18 (Standalone Components, Signals, Control Flow `@if`/`@for`) |
| Language | TypeScript 5.5 |
| Smooth Scroll | Lenis 1.3 (running outside `NgZone`) |
| Styling | Pure modern CSS with custom properties, CSS animations & responsive grids |
| Persistence | Browser `localStorage` (versioned catalog key `v2-unique-18`) |
| Deployment | Vercel (`vercel.json` SPA rewrites preconfigured) |

---

## Project Structure

```text
vs-backings-store/
├── public/
│   └── images/products/          # 18 unique, photo-matched product images
├── src/
│   ├── index.html                # Google Fonts, metadata & SVG favicon
│   ├── styles.css                # Design tokens, animations & responsive CSS
│   └── app/
│       ├── app.component.ts      # Progress bar, sticky header, footer & motion toggle
│       ├── app.config.ts         # Angular router & zone config
│       ├── app.routes.ts         # '/', '/cart', '/admin' routes
│       ├── models/
│       │   └── bakery.model.ts   # Product, CartItem, Order interfaces
│       ├── directives/
│       │   └── reveal.directive.ts # IntersectionObserver scroll-reveal directive
│       ├── services/
│       │   ├── bakery.service.ts # Catalog, Cart, Orders, CRUD & WhatsApp links
│       │   └── smooth-scroll.service.ts # Lenis engine, parallax & motion toggle
│       └── components/
│           ├── storefront/       # Hero, marquee, categories, menu & modal
│           ├── cart/             # Tray, checkout form & confetti confirmation
│           └── admin/            # KPIs, Product CRUD & Order management
├── angular.json
├── package.json
└── vercel.json
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) 18+ and npm

### Run Locally
```bash
git clone https://github.com/NandhaKumar007/vs-backings-store.git
cd vs-backings-store
npm install
npm start
```

Open **`http://localhost:4200`** in your browser.
- Storefront: `http://localhost:4200/`
- Baking Tray: `http://localhost:4200/cart`
- Admin Dashboard: `http://localhost:4200/admin`

### Production Build
```bash
npm run build
```
Compiled output is written to `dist/vs-backings-store`.

> **Note:** On Windows PowerShell with restricted execution policy, run `npm.cmd install` / `npm.cmd start` / `npm.cmd run build`.

---

## Deploy to Vercel

1. Push this repository to GitHub (already configured).
2. Import the repository in the [Vercel Dashboard](https://vercel.com/new).
3. Vercel automatically detects Angular and uses `vercel.json` for SPA route rewrites (`/cart`, `/admin`, etc.).

Or deploy via CLI:
```bash
npm run build
npx vercel --prod
```

---

## Data Persistence Note

This app runs with **zero backend cost** by storing products, cart items, orders, and the motion preference in the visitor's browser `localStorage`:
- `vs_products` / `vs_catalog_version` (`v2-unique-18`)
- `vs_cart`
- `vs_orders`
- `vs_calm_motion`

---

<div align="center">
  Made with warmth &amp; cocoa for <strong>VS Backings</strong> ♡
</div>
