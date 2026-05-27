// src/widgets/ReferralCard.ts
//
// <simetry-referral-card> Web Component
//
// Displays a referral link and earn stats for a wallet.
// Perfect for embedding in a project's "Earn" or "Rewards" page.
//
// Attributes:
//   data-wallet     Wallet address (required)
//   data-base-url   Simetry app base URL
//   data-app-url    Simetry app URL (used to build the referral link)
//   data-theme      'dark' | 'light'
//
// Usage:
//   <simetry-referral-card data-wallet="0xabc..."></simetry-referral-card>

import { BaseWidget } from '../core/base'

interface ReferralStats {
  code:             string
  total_referrals:  number
  total_earned_smt: number
  rank:             number | null
}

function walletToCode(address: string): string {
  const clean = address.replace(/^0x/i, '').toUpperCase()
  return `SMT-${clean.slice(0, 6)}-${clean.slice(-4)}`
}

export class ReferralCard extends BaseWidget {
  static get observedAttributes() {
    return ['data-wallet', 'data-theme', 'data-base-url', 'data-app-url']
  }

  attributeChangedCallback() { this.render() }

  protected render() {
    const wallet = this.getAttribute('data-wallet')
    if (!wallet) {
      this.setContent(`
        <div style="padding:16px;text-align:center;color:var(--text2);font-size:12px">
          Set <code>data-wallet</code> to display referral info
        </div>
      `)
      return
    }

    this.setLoading('Loading referral data…')
    this.fetchAndRender(wallet)
  }

  private async fetchAndRender(wallet: string) {
    const code       = walletToCode(wallet)
    const refUrl     = `${this.appUrl}/?ref=${code}`
    let   stats: ReferralStats = {
      code,
      total_referrals:  0,
      total_earned_smt: 0,
      rank:             null,
    }

    try {
      const res  = await fetch(`${this.baseUrl}/api/referral?wallet=${wallet}`, {
        signal: AbortSignal.timeout(7_000),
      })
      const json = await res.json() as { data?: ReferralStats }
      if (json.data) stats = json.data
    } catch {
      // Render with zero stats on error — not a fatal failure
    }

    this.renderCard(stats, refUrl)
  }

  private renderCard(stats: ReferralStats, refUrl: string) {
    const rank = stats.rank ? `#${stats.rank}` : '—'

    this.setContent(`
      <style>
        .rc-wrap    { padding: 18px 20px; }
        .rc-header  { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
        .rc-icon    { font-size: 22px; }
        .rc-title   { font-size: 14px; font-weight: 700; }
        .rc-sub     { font-size: 11px; color: var(--text2); margin-top: 1px; }
        .rc-stats   { display: grid; grid-template-columns: repeat(3, 1fr);
                      gap: 8px; margin-bottom: 16px; }
        .rc-stat    { background: var(--bg2); border-radius: 8px; padding: 10px;
                      text-align: center; }
        .rc-sv      { font-size: 18px; font-weight: 800; color: var(--accent); }
        .rc-sl      { font-size: 10px; color: var(--text2); margin-top: 3px; }
        .rc-lbl     { font-size: 11px; color: var(--text2); margin-bottom: 6px;
                      text-transform: uppercase; letter-spacing: 0.5px; }
        .rc-url     { display: flex; align-items: center; gap: 8px;
                      background: var(--bg2); border: 1px solid var(--border);
                      border-radius: 8px; padding: 9px 12px; margin-bottom: 10px; }
        .rc-link    { flex: 1; font-family: var(--mono); font-size: 11px;
                      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
                      color: var(--text2); }
        .rc-copy    { flex-shrink: 0; font-size: 11px; font-weight: 700;
                      color: var(--accent); cursor: pointer; background: none;
                      border: 1px solid var(--accent); border-radius: 5px;
                      padding: 3px 8px; font-family: var(--sans); }
        .rc-copy:hover { background: var(--accent); color: #000; }
        .rc-earn    { font-size: 11px; color: var(--text2); text-align: center; }
      </style>

      <div class="rc-wrap">
        <div class="rc-header">
          <span class="rc-icon">🎁</span>
          <div>
            <div class="rc-title">Referral Program</div>
            <div class="rc-sub">Earn $SMT for every eSIM you refer</div>
          </div>
        </div>

        <div class="rc-stats">
          <div class="rc-stat">
            <div class="rc-sv">${stats.total_referrals}</div>
            <div class="rc-sl">Referrals</div>
          </div>
          <div class="rc-stat">
            <div class="rc-sv">${stats.total_earned_smt.toFixed(0)}</div>
            <div class="rc-sl">$SMT Earned</div>
          </div>
          <div class="rc-stat">
            <div class="rc-sv">${rank}</div>
            <div class="rc-sl">Rank</div>
          </div>
        </div>

        <div class="rc-lbl">Your referral link</div>
        <div class="rc-url">
          <span class="rc-link" title="${refUrl}">${refUrl}</span>
          <button class="rc-copy" id="rc-copy-btn">Copy</button>
        </div>

        <div class="rc-earn">
          Earn <strong>5% of each referred purchase</strong> in $SMT · No cap
        </div>
      </div>
    `)

    // Wire up the copy button inside the shadow root
    this.shadow.getElementById('rc-copy-btn')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(refUrl)
        const btn = this.shadow.getElementById('rc-copy-btn')
        if (btn) {
          btn.textContent = 'Copied!'
          setTimeout(() => { btn.textContent = 'Copy' }, 2000)
        }
      } catch { /* clipboard unavailable */ }
    })
  }
}

customElements.define('simetry-referral-card', ReferralCard)
