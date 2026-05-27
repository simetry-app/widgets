// src/index.ts
// Registers all Simetry Web Components and exports their classes.
//
// CDN usage (IIFE build — self-registering, no import needed):
//   <script src="https://cdn.jsdelivr.net/npm/@simetry/widgets/dist/simetry-widgets.iife.js"></script>
//
// ESM / bundler usage:
//   import '@simetry/widgets'
//   or
//   import { PriceTicker, PlanBrowser, TierBadge, ReferralCard } from '@simetry/widgets'

export { PriceTicker }   from './widgets/PriceTicker'
export { PlanBrowser }   from './widgets/PlanBrowser'
export { TierBadge }     from './widgets/TierBadge'
export { ReferralCard }  from './widgets/ReferralCard'
export { BaseWidget }    from './core/base'
export * from './core/api'

// Version tag — bumped on each release
export const VERSION = '0.1.0'
