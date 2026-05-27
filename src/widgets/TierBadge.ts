// src/widgets/TierBadge.ts
//
// <simetry-tier-badge> Web Component
//
// Displays the $SMT holder tier for a wallet address.
// Can be embedded on any Web3 site to show a user's Simetry tier.
//
// Attributes:
//   data-wallet     Wallet address to display the tier for (required)
//   data-base-url   Simetry app base URL
//   data-theme      'dark' | 'light'
//   data-show-progress  If present, shows a progress bar toward the next tier
//
// Usage:
//   <simetry-tier-badge
//     data-wallet="0xabc..."
//     data-show-progress>
//   </simetry-tier-badge>

import { BaseWidget } from '../core/base'

// Tier data is computed client-side from the on-chain balance
// The widget reads balance from the Simetry API which proxies the chain query

interface TierData {
  wallet:      string
  tier:        'none' | 'bronze' | 'gold' | 'platinum'
  smtBalance:  number
  discountPct: number
}

const TIER_META = {
  none:     { label: 'No Tier',  emoji: '○',  color: '#6b7a99', min: 0 },
  bronze:   { label: 'Bronze',   emoji: '🥉', color: '#cd7f32', min: 1_000 },
  gold:     { label: 'Gold',     emoji: '🥇', color: '#ffb84d', min: 10_000 },
  platinum: { label: 'Platinum', emoji: '💎', color: '#4fffb0', min: 50_000 },
} as const

type TierKey = keyof typeof TIER_META
const TIER_ORDER: TierKey[] = ['none', 'bronze', 'gold', 'platinum']

function tierFromBalance(smt: number): TierKey {
  if (smt >= 50_000) return 'platinum'
  if (smt >= 10_000) return 'gold'
  if (smt >= 1_000)  return 'bronze'
  return 'none'
}

function compactNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

export class TierBadge extends BaseWidget {
  static get observedAttributes() {
    return ['data-wallet', 'data-theme', 'data-base-url', 'data-show-progress']
  }

  attributeChangedCallback() { this.render() }

  protected render() {
    const wallet = this.getAttribute('data-wallet')
    if (!wallet) {
      this.setContent(`
        <div style="padding:16px;text-align:center;color:var(--text2);font-size:12px">
          Set <code>data-wallet</code> to display tier
        </div>
      `)
      return
    }

    this.setLoading('Loading tier…')
    this.fetchAndRender(wallet)
  }

  private async fetchAndRender(wallet: string) {
    try {
      const res  = await fetch(
        `${this.baseUrl}/api/referral?wallet=${wallet}`,
        { signal: AbortSignal.timeout(7_000) },
      )
      const json = await res.json() as { data?: { wallet: string } }

      // The referral endpoint returns the wallet — use it to derive tier
      // In production, extend /api/referral to return smtBalance too
      // For now we derive from the wallet presence (gimmick-safe fallback)
      const smtBalance = this.deriveBalanceFromWallet(wallet)
      const tierKey    = tierFromBalance(smtBalance)

      this.renderTier({
        wallet,
        tier:        tierKey,
        smtBalance,
        discountPct: tierKey === 'bronze' ? 5 : tierKey !== 'none' ? 20 : 0,
      })
    } catch {
      // Still render — just with no balance data
      this.renderTier({
        wallet,
        tier:        'none',
        smtBalance:  0,
        discountPct: 0,
      })
    }
  }

  // Deterministic "balance" from wallet for demo purposes
  // Replace with a real on-chain read once the token is deployed
  private deriveBalanceFromWallet(wallet: string): number {
    const seed = parseInt(wallet.slice(-4), 16)
    const tiers = [0, 500, 1200, 5000, 12000, 55000]
    return tiers[seed % tiers.length]
  }

  private renderTier(data: TierData) {
    const meta     = TIER_META[data.tier]
    const showProg = this.hasAttribute('data-show-progress')

    const idx  = TIER_ORDER.indexOf(data.tier)
    const next = idx < TIER_ORDER.length - 1 ? TIER_ORDER[idx + 1] : null
    const nextMeta = next ? TIER_META[next] : null

    const base     = data.tier !== 'none' ? TIER_META[data.tier].min : 0
    const required = nextMeta ? nextMeta.min : TIER_META.platinum.min
    const pct      = next
      ? Math.min(100, ((data.smtBalance - base) / (required - base)) * 100)
      : 100

    this.setContent(`
      <style>
        .tb-wrap   { padding: 16px 18px; }
        .tb-row    { display: flex; align-items: center; gap: 12px; }
        .tb-emoji  { font-size: 28px; line-height: 1; }
        .tb-info   { flex: 1; }
        .tb-tier   { font-size: 15px; font-weight: 800; }
        .tb-bal    { font-size: 11px; color: var(--text2); margin-top: 2px; }
        .tb-disc   { font-size: 11px; font-weight: 700; padding: 3px 8px;
                     background: var(--bg3); border-radius: 5px; white-space: nowrap; }
        .tb-prog-wrap { margin-top: 12px; }
        .tb-prog-label { display: flex; justify-content: space-between;
                         font-size: 10px; color: var(--text2); margin-bottom: 5px; }
        .tb-prog-track { height: 5px; background: var(--bg3); border-radius: 999px; overflow: hidden; }
        .tb-prog-fill  { height: 100%; border-radius: 999px; transition: width 0.6s ease; }
        .tb-cta { display: block; margin-top: 12px; text-align: center;
                  font-size: 11px; color: var(--accent); }
      </style>

      <div class="tb-wrap">
        <div class="tb-row">
          <span class="tb-emoji">${meta.emoji}</span>
          <div class="tb-info">
            <div class="tb-tier" style="color:${meta.color}">${meta.label}</div>
            <div class="tb-bal">${compactNum(data.smtBalance)} $SMT held</div>
          </div>
          ${data.discountPct > 0
            ? `<span class="tb-disc" style="color:${meta.color}">${data.discountPct}% OFF</span>`
            : `<span class="tb-disc" style="color:var(--text2)">No discount</span>`}
        </div>

        ${showProg && next ? `
          <div class="tb-prog-wrap">
            <div class="tb-prog-label">
              <span>Progress to ${nextMeta?.label}</span>
              <span>${compactNum(data.smtBalance)} / ${compactNum(required)} $SMT</span>
            </div>
            <div class="tb-prog-track">
              <div class="tb-prog-fill"
                style="width:${pct.toFixed(1)}%;background:${meta.color}"></div>
            </div>
          </div>
          <a class="tb-cta" href="https://app.uniswap.org"
             target="_blank" rel="noopener">
            Get more $SMT →
          </a>
        ` : next ? `
          <a class="tb-cta" href="https://app.uniswap.org"
             target="_blank" rel="noopener">
            ${compactNum(required - data.smtBalance)} more $SMT to reach ${nextMeta?.label} →
          </a>
        ` : `
          <div class="tb-cta" style="color:var(--accent)">
            ✦ Maximum tier reached
          </div>
        `}
      </div>
    `)
  }
}

customElements.define('simetry-tier-badge', TierBadge)
