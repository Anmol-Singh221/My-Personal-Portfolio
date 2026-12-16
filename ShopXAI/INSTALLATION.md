# ShopXAI Connected Product Catalogue — Starter Pack

## What this version does

- Adds `products-live.html`, a separate catalogue page.
- Loads individual product records from DummyJSON's sample product API.
- Uses each product record's own image URL, title, description, category, sample price, rating and stock fields.
- Provides text search, category filters, sorting, pagination, product-detail dialog, and browser-saved wishlist.
- Saves additions into `shopxApiDemoCart`, intentionally separate from `shopxCart`, because this feed's displayed prices are USD sample values and must not be mixed into the site's INR checkout.
- Shows image-load fallback text rather than reusing another product's photo.

## Install

1. Back up your current project folder first.
2. Copy these files into the same folder as your existing `index.html`:
   - `products-live.html`
   - `shopxai-connected-catalog.css`
   - `shopxai-connected-catalog.js`
3. Open `products-live.html` through VS Code Live Server.
4. Use Search, Category, Sort, Product details and Wishlist to test it.
5. Optionally add a link to this page in your existing nav:
   ```html
   <a href="products-live.html">Product Feed Demo</a>
   ```

## Critical data note

This page uses `https://dummyjson.com/products?limit=0`. DummyJSON documents these as sample/placeholder product records for prototyping. Its prices, stock counts, ratings, product metadata and images are not a source of actual seller inventory or current retail prices. The page intentionally labels this data as demo data.

## How to connect a real catalogue later

Ask your supplier/store platform for an authorised product feed or export. Each product should have a stable unique ID/SKU, exact title, accurate description, category, price, currency, availability/stock, and an image URL or locally hosted image. Update `PRODUCTS_API` in `shopxai-connected-catalog.js` to your own endpoint that returns a JSON shape compatible with the API normalizer, or adapt the normalizer to your feed.

For a real INR checkout, do not use this USD demo cart. Connect cart/order creation and price validation to your backend, and always re-check price and stock before an order is placed. Don't store secret API credentials in frontend JavaScript.

See `products-template.json` for a suggested product schema. Its URL and product fields are placeholders only.

## Data/API docs

- DummyJSON product docs: https://dummyjson.com/docs/products
