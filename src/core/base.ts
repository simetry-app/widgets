// src/core/base.ts
// Abstract base class for all Simetry Web Components.
// Handles shadow DOM setup, attribute reflection, and lifecycle boilerplate.

import { DEFAULT_BASE_URL } from './api'

export abstract class BaseWidget extends HTMLElement {
  protected shadow: ShadowRoot
  protected root:   HTMLDivElement

  constructor() {
    super()
    this.shadow = this.attachShadow({ mode: 'open' })
    this.root   = document.createElement('div')
    this.root.classList.add('sw-root')
    this.shadow.appendChild(this.root)
  }

  // ── Lifecycle ───────────────────────────────────────────────────────────────

  connectedCallback() {
    this.injectBaseStyles()
    this.render()
  }

  // ── Attribute helpers ────────────────────────────────────────────────────────

  protected get baseUrl(): string {
    return this.getAttribute('data-base-url') ?? DEFAULT_BASE_URL
  }

  protected get theme(): 'dark' | 'light' {
    const t = this.getAttribute('data-theme')
    return t === 'light' ? 'light' : 'dark'
  }

  protected get appUrl(): string {
    return this.getAttribute('data-app-url') ?? 'https://simetry.app'
  }

  // ── Rendering ────────────────────────────────────────────────────────────────

  /** Called on connectedCallback — subclasses must implement. */
  protected abstract render(): void

  protected setContent(html: string) {
    this.root.innerHTML = html
  }

  protected setLoading(message = 'Loading…') {
    this.root.innerHTML = `<div class="sw-loading">${message}</div>`
  }

  protected setError(message = 'Failed to load') {
    this.root.innerHTML = `<div class="sw-error">⚠ ${message}</div>`
  }

  // ── Base styles (injected into every shadow root) ────────────────────────────

  private injectBaseStyles() {
    const style = document.createElement('style')
    style.textContent = BASE_STYLES(this.theme)
    this.shadow.insertBefore(style, this.root)
  }
}

// Shared CSS variables scoped to each shadow root
function BASE_STYLES(theme: 'dark' | 'light'): string {
  const dark  = theme === 'dark'
  return `
    :host {
      --bg:      ${dark ? '#0d1117' : '#ffffff'};
      --bg2:     ${dark ? '#161b22' : '#f6f8fa'};
      --bg3:     ${dark ? '#1c2128' : '#eaeef2'};
      --border:  ${dark ? '#30363d' : '#d1d9e0'};
      --text:    ${dark ? '#e6edf3' : '#1f2328'};
      --text2:   ${dark ? '#848d97' : '#636c76'};
      --accent:  #4fffb0;
      --red:     #f85149;
      --green:   #3fb950;
      --yellow:  #d29922;
      --sans:    -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
      --mono:    'SFMono-Regular', Consolas, monospace;
      --radius:  10px;
      font-family: var(--sans);
      box-sizing: border-box;
    }

    *, *::before, *::after { box-sizing: inherit; }

    .sw-root {
      background:    var(--bg);
      border:        1px solid var(--border);
      border-radius: var(--radius);
      overflow:      hidden;
      color:         var(--text);
      font-size:     14px;
    }

    .sw-loading, .sw-error {
      padding:    20px;
      text-align: center;
      color:      var(--text2);
      font-size:  13px;
    }
    .sw-error { color: var(--red); }

    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
  `
}
