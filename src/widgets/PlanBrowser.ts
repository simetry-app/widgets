// src/widgets/PlanBrowser.ts
//
// <simetry-plan-browser> Web Component
//
// Embeddable eSIM plan browser. Shows available plans for a country
// with a "Buy on Simetry" CTA for each.
//
// Attributes:
//   data-country    ISO-3166 alpha-2 country code to pre-filter (e.g. 'SG', 'JP')
//   data-limit      Max number of plans to show (default: 6)
//   data-base-url   Simetry app base URL
//   data-app-url    URL for CTA links (default: https://simetry.app)
//   data-theme      'dark' | 'light'
//
// Usage:
//   <simetry-plan-browser data-country="SG" data-limit="3"></simetry-plan-browser>

import { BaseWidget }    from '../core/base'
import { api }           from '../core/api'
import type { ESimPackage } from '../core/api'

export class PlanBrowser extends BaseWidget {
  static get observedAttributes() {
    return ['data-country', 'data-limit', 'data-theme', 'data-base-url']
  }

  attributeChangedCallback() { this.render() }

  protected render() {
    this.setLoading('Loading eSIM plans…')
    this.fetchAndRender()
  }

  private get country(): string | undefined {
    return this.getAttribute('data-country') ?? undefined
  }

  private get limit(): number {
    return parseInt(this.getAttribute('data-limit') ?? '6', 10)
  }

  private async fetchAndRender() {
    try {
      const all   = await api.packages(this.baseUrl, this.country)
      const plans = all.slice(0, this.limit)
      this.renderPlans(plans)
    } catch {
      this.setError('Could not load plans')
    }
  }

  private renderPlans(plans: ESimPackage[]) {
    if (plans.length === 0) {
      this.setContent(`
        <div style="padding:24px;text-align:center;color:var(--text2);font-size:13px">
          No plans available${this.country ? ` for ${this.country}` : ''}.
        </div>
      `)
      return
    }

    const cards = plans.map(p => {
      const buyUrl = `${this.appUrl}/browse?package=${p.id}`
      return `
        <div class="pb-card">
          <div class="pb-flag">${p.flag}</div>
          <div class="pb-info">
            <div class="pb-country">${p.country}</div>
            <div class="pb-plan">${p.dataGb} GB · ${p.validityDays} days</div>
            <div class="pb-op">${p.operator}</div>
          </div>
          <div class="pb-right">
            <div class="pb-price">$${p.priceUsd.toFixed(2)}</div>
            <a class="pb-btn" href="${buyUrl}" target="_blank" rel="noopener">Buy</a>
          </div>
        </div>
      `
    }).join('')

    const title = this.country
      ? `eSIM Plans · ${plans[0]?.flag ?? ''} ${this.country}`
      : 'eSIM Plans'

    this.setContent(`
      <style>
        .pb-header  { display: flex; align-items: center; justify-content: space-between;
                      padding: 14px 16px 10px; border-bottom: 1px solid var(--border); }
        .pb-title   { font-size: 13px; font-weight: 700; color: var(--accent); }
        .pb-all     { font-size: 11px; color: var(--text2); }
        .pb-card    { display: flex; align-items: center; gap: 12px;
                      padding: 12px 16px; border-bottom: 1px solid var(--border);
                      transition: background 0.15s; }
        .pb-card:hover   { background: var(--bg2); }
        .pb-card:last-child { border-bottom: none; }
        .pb-flag    { font-size: 26px; flex-shrink: 0; }
        .pb-info    { flex: 1; min-width: 0; }
        .pb-country { font-size: 13px; font-weight: 700; white-space: nowrap;
                      overflow: hidden; text-overflow: ellipsis; }
        .pb-plan    { font-size: 11px; color: var(--accent); margin-top: 2px; }
        .pb-op      { font-size: 10px; color: var(--text2); margin-top: 1px; }
        .pb-right   { display: flex; flex-direction: column; align-items: flex-end;
                      gap: 6px; flex-shrink: 0; }
        .pb-price   { font-size: 14px; font-weight: 800; }
        .pb-btn     { display: inline-block; padding: 5px 12px;
                      background: var(--accent); color: #000;
                      font-size: 11px; font-weight: 700; border-radius: 6px;
                      text-decoration: none; white-space: nowrap; }
        .pb-btn:hover { opacity: 0.85; text-decoration: none; }
        .pb-footer  { padding: 10px 16px; text-align: center;
                      font-size: 10px; color: var(--text2);
                      border-top: 1px solid var(--border); }
      </style>

      <div class="pb-header">
        <span class="pb-title">◈ ${title}</span>
        <a class="pb-all" href="${this.appUrl}/browse" target="_blank" rel="noopener">
          View all →
        </a>
      </div>

      ${cards}

      <div class="pb-footer">
        Powered by <a href="${this.appUrl}" target="_blank" rel="noopener">Simetry</a>
        · Pay with $SMT &amp; get up to 20% off
      </div>
    `)
  }
}

customElements.define('simetry-plan-browser', PlanBrowser)
