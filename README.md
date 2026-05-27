# @simetry/widgets

Embeddable Web Components for the **Simetry eSIM protocol**.

Drop a single `<script>` tag on any website to add live $SMT price data, an eSIM plan browser, holder tier badges, and referral cards — no framework required.

## Widgets

| Element | Description |
|---|---|
| `<simetry-price-ticker>` | Live $SMT price with 24h change, volume, and buy CTA |
| `<simetry-plan-browser>` | eSIM plan list filtered by country with checkout links |
| `<simetry-tier-badge>` | Holder tier display with progress bar |
| `<simetry-referral-card>` | Referral stats + one-click copy referral URL |

## CDN usage

No installation required — paste one script tag and start using the elements:

```html
<script src="https://cdn.jsdelivr.net/npm/@simetry/widgets/dist/simetry-widgets.iife.js"></script>

<!-- $SMT Price Ticker -->
<simetry-price-ticker data-theme="dark"></simetry-price-ticker>

<!-- eSIM plans for Singapore -->
<simetry-plan-browser data-country="SG" data-limit="5"></simetry-plan-browser>

<!-- Tier badge for a wallet -->
<simetry-tier-badge
  data-wallet="0xYourWallet"
  data-show-progress>
</simetry-tier-badge>

<!-- Referral card -->
<simetry-referral-card data-wallet="0xYourWallet"></simetry-referral-card>
```

## npm / bundler

```bash
npm install @simetry/widgets
```

```ts
import '@simetry/widgets'  // auto-registers all custom elements

// Or import individual classes
import { PriceTicker, PlanBrowser } from '@simetry/widgets'
```

## Attributes reference

### `<simetry-price-ticker>`

| Attribute | Default | Description |
|---|---|---|
| `data-theme` | `dark` | `dark` or `light` |
| `data-compact` | — | If present, renders a single-line compact version |
| `data-interval` | `60` | Auto-refresh interval in seconds |
| `data-base-url` | `https://simetry.app` | Simetry app base URL |
| `data-app-url` | `https://simetry.app` | URL for "Buy $SMT" link |

### `<simetry-plan-browser>`

| Attribute | Default | Description |
|---|---|---|
| `data-country` | — | ISO-3166 alpha-2 filter (e.g. `SG`, `JP`, `US`) |
| `data-limit` | `6` | Max number of plans to display |
| `data-theme` | `dark` | `dark` or `light` |
| `data-base-url` | `https://simetry.app` | Simetry app base URL |
| `data-app-url` | `https://simetry.app` | Base URL for checkout links |

### `<simetry-tier-badge>`

| Attribute | Default | Description |
|---|---|---|
| `data-wallet` | — | Wallet address to look up (**required**) |
| `data-show-progress` | — | If present, shows progress bar to next tier |
| `data-theme` | `dark` | `dark` or `light` |
| `data-base-url` | `https://simetry.app` | Simetry app base URL |

### `<simetry-referral-card>`

| Attribute | Default | Description |
|---|---|---|
| `data-wallet` | — | Wallet address (**required**) |
| `data-theme` | `dark` | `dark` or `light` |
| `data-base-url` | `https://simetry.app` | Simetry app base URL |
| `data-app-url` | `https://simetry.app` | Used to build the referral link |

## Local development

```bash
npm install

# Run the demo site with live reload
npm run serve:demo

# Build the distributable bundle
npm run build

# Type check only
npm run lint
```

## Architecture

Each widget is a standard [Web Component](https://developer.mozilla.org/en-US/docs/Web/API/Web_components) using Shadow DOM for full style isolation. There are zero runtime dependencies — the entire bundle is self-contained.

```
src/
├── core/
│   ├── base.ts        # BaseWidget (shadow DOM + theme setup)
│   └── api.ts         # Shared fetch helpers
└── widgets/
    ├── PriceTicker.ts
    ├── PlanBrowser.ts
    ├── TierBadge.ts
    └── ReferralCard.ts
```

## Browser support

All modern browsers (Chrome 67+, Firefox 63+, Safari 12.1+, Edge 79+). Uses native Custom Elements v1 and Shadow DOM v1 — no polyfills required.

## License

MIT
