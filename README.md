# Kestrel — Global Markets

A concept website for a global trading firm: multi-asset execution, a live terminal preview, analytics, a security model and published pricing.

**Kestrel is a fictional company.** Market prices are live from public feeds, read server-side through `api/quotes.js` (Yahoo Finance, with CNBC and CoinGecko as fallbacks) and `api/candles.js` for the terminal chart. Everything else — the firm, offices, licences, policies, figures and every fill — is an illustrative example. Nothing is an offer, a solicitation or financial advice, and the site processes no money.

- Live (GitHub Pages): https://rosie-builds.github.io/kestrel-markets/
- Live (Vercel): https://kestrel-markets-rust.vercel.app/
- Stack: React 18 + Vite + TypeScript, plain CSS (no UI framework), PWA manifest
- Language: English first, full Arabic toggle with RTL and the El Messiri typeface

## What is in it

- **Hero** with one clear sentence, animated counters and a live terminal card.
- **Live price ticker** across equities, FX, commodities, crypto and indices, refreshed once a minute with its source and last update time shown. If every feed fails the site falls back to clearly-labelled simulated data rather than passing a made-up number off as real.
- **Markets section** with five asset tabs, price cards, 24h change and session sparklines.
- **Platform preview**: interactive terminal with live candles (candle/line toggle), watchlist, order ticket and positions table. Placing an order records a simulated fill in the browser only.
- **Global coverage** band with live clocks for four concept desks.
- **Tools & analytics**: charting, execution API sample, risk engine, market data, backtesting, research.
- **Security & protection**: the control set a firm at this scale would run, written as a design brief rather than a claim.
- **Pricing**: three published tiers with sample rates.
- **Demo account form** that stores nothing and says so.
- Full footer with a risk warning and an explicit fiction disclaimer.

## Screenshots

| Desktop | |
| --- | --- |
| ![Hero](screenshots/01-hero-desktop.png) | ![Markets](screenshots/02-markets.png) |
| ![Platform](screenshots/03-platform.png) | ![Global desk](screenshots/04-global-desk.png) |
| ![Pricing](screenshots/05-pricing.png) | |

| Mobile | |
| --- | --- |
| ![Mobile hero](screenshots/06-hero-mobile.png) | ![Mobile platform](screenshots/07-platform-mobile.png) |

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into docs/
npm run preview
```

## Notes

- Market data, charts and fills are generated in the browser from seeded random walks. There is no backend and no network call.
- Arabic uses El Messiri; switching language flips the document to RTL and translates the whole page.
- Dark theme is the default; a light theme is included and remembered in local storage.
