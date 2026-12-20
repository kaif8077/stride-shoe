# STRIDE.
An original responsive sneaker shop built for the Quickeee software development intern engineering assignment.

## Run locally
Requires Node.js 18+ and npm. Open this folder in VS Code and run:

```bash
npm install
npm run dev
```

Open the localhost URL printed by Vite. To create the production build:

```bash
npm run build
npm run preview
```

Run the included pricing and validation unit tests with `npm test`.
The browser smoke test is optional: install Python Playwright (and Chromium), start the dev server, then run `python tests/browser_smoke.py`. Set `CHROMIUM_PATH` to a local Chromium executable if needed. The test also captures all five screens at 1440px and 360px.

## Stack
- React 19 with Vite and JavaScript
- Normal CSS, responsive grid, native dialog, accessible form controls
- Context API for shared cart and wishlist state
- Local storage for bag, applied coupon and wishlist only
- Mock catalogue/coupon data, generated original sneaker images
- No backend, gateway, analytics, real personal information or real card storage

## Demo the five screens
1. Shop: browse twelve generated sneaker styles. Search, filter, sort and choose a UK size.
2. Bag: quantity, size, remove/undo, live price details, free shipping threshold.
3. Offers: available/unavailable coupons, best discount, manual validation, apply one coupon.
4. Checkout: choose a prefilled fictional address or add a demo one. Use **demo@upi**, the “Use demo card” button, a bank, or COD for totals under ₹5,000. Use **fail@upi** to simulate a payment failure.
5. Success: check confirmation, payment details, delivery estimate and receipt; Continue shopping empties the bag.

> Use fictional info only. No actual payment or order occurs.

## Project structure
```
stride-store/
├── public/images/       # Generated hero and 12-product photo sheet
├── src/
│   ├── components/      # Header, footer, price summary, empty state, dialogs
│   ├── data/            # Product and coupon mock data
│   ├── pages/           # Five shopping flow screens
│   ├── store/           # Shared shop context + localStorage
│   ├── utils/           # Money, pricing and payment validation
│   ├── App.jsx          # Hash-based navigation / application shell
│   ├── main.jsx         # React entry point
│   └── styles.css       # Original responsive styles
├── tests/               # Unit tests
├── docs/                # Design write-up and review materials
├── index.html
├── vite.config.js
└── package.json
```

## Deployment
Push the repository to your own public GitHub repository (retain the existing commits). Import it into a static host such as Vercel or Netlify:
- Framework: Vite
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`

Hash routing works without a server-side fallback. The output directory is also included as a convenience in the project archive. The public repository and live URL must be created with the submitter's own accounts.

## Assignment note
This implementation was created with AI assistance, including generated sneaker photography, and should be reviewed and understood by the submitter before the engineering review. See [the design write-up](docs/THOUGHT_PROCESS.md) for design rationale and trade-offs.
