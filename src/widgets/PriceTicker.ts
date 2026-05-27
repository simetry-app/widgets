// src/widgets/PriceTicker.ts
//
// <simetry-price-ticker> Web Component
//
// Drop-in $SMT price ticker. Auto-refreshes every 60 seconds.
//
// Attributes:
//   data-base-url   Base URL of the Simetry app (default: https://simetry.app)
//   data-app-url    URL used for "Buy $SMT" link (default: https://simetry.app)
//   data-theme      'dark' (default) | 'light'
//   data-compact    If present, renders a single-line compact version
//   data-interval   Refresh interval in seconds (default: 60)
//
// Usage:
//   <simetry-price-ticker data-theme="dark"></simetry-price-ticker>

import { BaseWidget }  from '../core/base'
import { api }         from '../core/api'
import type { SmtPrice } from '../core/api'

export class PriceTicker extends BaseWidget {
  private timer:    ReturnType<typeof setInterval> | null = null
  private lastData: SmtPrice | null = null

  static get observedAttributes() {
    return ['data-theme', 'data-base-url', 'data-compact', 'data-interval']
  }

  attributeChangedCallback() {
    this.fetchAndRender()
  }

  connectedCallback() {
    super.connectedCallback()
    this.fetchAndRender()
    this.startAutoRefresh()
  }

  disconnectedCallback() {
    if (this.timer) clearInterval(this.timer)
  }

  protected render() {
    if (this.lastData) {
      this.renderData(this.lastData)
    } else {
      this.setLoading('Loading $SMT price…')
    }
  }

  private async fetchAndRender() {
    try {
      this.lastData = await api.price(this.baseUrl)
      this.renderData(this.lastData)
    } catch {
      this.setError('Price unavailable')
    }
  }

  private startAutoRefresh() {
    const seconds  = parseInt(this.getAttribute('data-interval') ?? '60', 10)
    const interval = Math.max(10, seconds) * 1000
    this.timer     = setInterval(() => this.fetchAndRender(), interval)
  }

  private renderData(p: SmtPrice) {
    const compact   = this.hasAttribute('data-compact')
    const change    = p.priceChange24h ?? 0
    const positive  = change >= 0
    const sign      = positive ? '+' : ''
    const arrow     = positive ? '▲' : '▼'
    const changeClr = positive ? 'var(--green)' : 'var(--red)'

    if (compact) {
      this.setContent(`
        <style>
          .pt-compact {
            display:     flex;
            align-items: center;
            gap:         10px;
            padding:     8px 14px;
          }
          .pt-logo  { font-size: 18px; }
          .pt-sym   { font-weight: 700; font-size: 13px; color: var(--accent); }
          .pt-price { font-weight: 700; font-size: 14px; }
          .pt-ch    { font-size: 12px; font-weight: 600; }
          .pt-live  { font-size: 10px; background: var(--bg3); border-radius: 4px;
                      padding: 2px 6px; color: var(--text2); margin-left: auto; }
        </style>
        <div class="pt-compact">
          <span class="pt-logo">◈</span>
          <span class="pt-sym">$SMT</span>
          <span class="pt-price">${p.isLive ? '$' + p.priceUsd : '–'}</span>
          ${p.isLive
            ? `<span class="pt-ch" style="color:${changeClr}">${arrow} ${sign}${change.toFixed(2)}%</span>`
            : ''}
          <span class="pt-live">${p.isLive ? 'LIVE' : 'NOT LISTED'}</span>
        </div>
      `)
      return
    }

    const vol = (p.volume24h / 1000).toFixed(1)
    const liq = (p.liquidity / 1000).toFixed(1)

    this.setContent(`
      <style>
        .pt-wrap   { padding: 18px 20px; }
        .pt-header { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
        .pt-icon   { font-size: 24px; }
        .pt-name   { font-size: 13px; color: var(--text2); }
        .pt-sym    { font-size: 16px; font-weight: 700; color: var(--accent); line-height: 1; }
        .pt-main   { display: flex; align-items: baseline; gap: 10px; margin-bottom: 14px; }
        .pt-price  { font-size: 28px; font-weight: 800; letter-spacing: -0.5px; }
        .pt-badge  { font-size: 12px; font-weight: 600; padding: 3px 8px;
                     border-radius: 6px; background: var(--bg3); }
        .pt-stats  { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
        .pt-stat   { background: var(--bg2); border-radius: 8px; padding: 10px 12px; }
        .pt-sl     { font-size: 10px; text-transform: uppercase; letter-spacing: 0.6px;
                     color: var(--text2); margin-bottom: 4px; }
        .pt-sv     { font-size: 14px; font-weight: 700; }
        .pt-footer { font-size: 11px; color: var(--text2); text-align: center; }
        .pt-unlisted { text-align: center; padding: 24px 0 8px; }
        .pt-ul-title { font-size: 15px; font-weight: 700; color: var(--accent); margin-bottom: 6px; }
        .pt-ul-sub   { font-size: 12px; color: var(--text2); }
        .pt-cta  { display: block; margin: 14px auto 0; padding: 9px 20px;
                   background: var(--accent); color: #000; font-weight: 700;
                   font-size: 13px; border-radius: 8px; text-align: center;
                   text-decoration: none; width: fit-content; }
      </style>

      <div class="pt-wrap">
        <div class="pt-header">
          <span class="pt-icon">◈</span>
          <div>
            <div class="pt-sym">$SMT</div>
            <div class="pt-name">Simetry Token · Base</div>
          </div>
        </div>

        ${p.isLive ? `
          <div class="pt-main">
            <span class="pt-price">$${p.priceUsd}</span>
            <span class="pt-badge" style="color:${changeClr}">
              ${arrow} ${sign}${change.toFixed(2)}% 24h
            </span>
          </div>

          <div class="pt-stats">
            <div class="pt-stat">
              <div class="pt-sl">24h Volume</div>
              <div class="pt-sv">$${vol}K</div>
            </div>
            <div class="pt-stat">
              <div class="pt-sl">Liquidity</div>
              <div class="pt-sv">$${liq}K</div>
            </div>
          </div>

          <a class="pt-cta" href="https://app.uniswap.org" target="_blank" rel="noopener">
            Buy $SMT on Uniswap →
          </a>

          <div class="pt-footer" style="margin-top:12px">
            Powered by <a href="${this.appUrl}" target="_blank">Simetry</a>
          </div>
        ` : `
          <div class="pt-unlisted">
            <div class="pt-ul-title">$SMT — Coming Soon</div>
            <div class="pt-ul-sub">Token not yet listed. Join the community for launch updates.</div>
            <a class="pt-cta" href="${this.appUrl}" target="_blank" rel="noopener">
              Visit Simetry →
            </a>
          </div>
        `}
      </div>
    `)
  }
}

customElements.define('simetry-price-ticker', PriceTicker)
