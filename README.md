# VS Backings — Order & Inventory Manager (Angular)

A standalone Angular 18 storefront and admin dashboard for a home-baking business (brownies & plain cakes). Uses Angular Signals and `localStorage` so it deploys directly to Vercel with zero backend hosting costs.

## Features
- **Storefront**: Product grid with category badges, live inventory stock indicators, and customization modal (size, Maida/Ragi, Egg/Eggless, toppings).
- **Cart & Checkout**: Dynamic price calculation, delivery date picker, and test checkout that automatically deducts inventory stock.
- **Admin Dashboard**: Low-stock alerts with one-click restock, order status workflow (`Pending` -> `Baking` -> `Out for Delivery` -> `Delivered`), and one-click **WhatsApp Status** link generator.

## Run Locally
```bash
npm install
ng serve
```
Open `http://localhost:4200`.

## Deploy to Vercel
```bash
npm run build
vercel --prod
```
Or push this repository to GitHub and import it in the Vercel Dashboard. `vercel.json` is already configured for Angular SPA routing.
