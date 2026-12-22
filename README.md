# Adiss General Trading — Cement Sales Management

A mobile-first, installable PWA for tracking cement sales: money collected,
regular customers, credit balances, and stock. Built for two users, mostly on iPhone.
No app store needed.

Cement types: **Dangote, Habesha, Derba, Mugher** (bought from factories, resold).
Payments: bank transfer, Telebirr, cheque, cash. Sometimes credit, sometimes pay on the spot.

## V1 — what's in this version

- **Login** for 2 users (demo accounts, see below)
- **Dashboard (money first):** collected today + this month, customers owe, stock left,
  quick actions (+ New Sale, + Customer), recent sales with PAID / PARTIAL / CREDIT status
- **Sales:** full list with search, record a sale (customer, cement type, bags, price/bag,
  payment method, paid now → remaining balance and status calculated automatically),
  record later payments against a sale with a balance
- **Customers:** regulars with total bought / paid / owes, add customer, tap a customer
  to see their sales
- **Stock:** bags per cement type, low-stock highlight, adjust stock (purchase in / remove).
  Recording a sale reduces stock automatically
- **Reports:** revenue, collected, outstanding, bags sold by type, CSV export of sales
- **English / Amharic** toggle and **light / dark** mode, both remembered
- **Installable PWA:** manifest + service worker, works offline after first load

### Demo logins (V1 only)

| Username | Password |
| --- | --- |
| `owner` | `owner123` |
| `manager` | `manager123` |

> **Demo data notice:** V1 stores data in the browser's localStorage on each phone,
> seeded with example customers/sales so the app can be previewed alive.
> The two phones do **not** sync yet, and clearing browser data clears the records.
> Use "Reset demo data" in Settings (tap the avatar) to restore the examples.

## Run / preview

No build step — plain HTML/CSS/JS.

```bash
cd app   # this folder
python3 -m http.server 8080
# open http://localhost:8080
```

## Install on iPhone (no App Store)

1. Open the app link in **Safari** on the iPhone.
2. Tap the **Share** button.
3. Tap **Add to Home Screen**, then **Add**.
4. The app gets its own icon and opens full-screen like a real app.

> This repo is private, so GitHub Pages cannot serve it publicly. To give the owner a
> link, host this folder on a free static host (e.g. Vercel/Netlify) or serve it from a
> machine both phones can reach. That hosting choice is still to be made.

## Tech

- Plain HTML + CSS + JavaScript, no dependencies, no build step
- `index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `sw.js`, `icons/icon.svg`
- Data layer is a single store object (`loadStore` / `saveStore` in `app.js`) so the
  backend can be swapped without rewriting the UI

## Roadmap

- **Next — Supabase sync:** free Supabase project (needs the account owner's free signup)
  for real shared logins and the same data on both phones, backed up in the cloud.
  Replaces localStorage behind the existing data layer.
- Purchases from factories with freight/transport costs and supplier balances
- Receipts / print, polish
- ~~Bank SMS reconciliation~~ — dropped: business money arrives through different
  bank accounts, so SMS matching would not be reliable.
