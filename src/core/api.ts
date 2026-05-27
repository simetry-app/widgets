// src/core/api.ts
// Shared API helpers used by all widgets.
// All widgets accept a `data-base-url` attribute so they work against
// any deployment of the Simetry app, not just the production URL.

export const DEFAULT_BASE_URL = 'https://simetry.app'

export interface SmtPrice {
  priceUsd:       string
  priceChange24h: number
  volume24h:      number
  liquidity:      number
  isLive:         boolean
}

export interface ESimPackage {
  id:           string
  title:        string
  country:      string
  countryCode:  string
  flag:         string
  dataGb:       number
  validityDays: number
  priceUsd:     number
  operator:     string
}

async function apiFetch<T>(baseUrl: string, path: string): Promise<T> {
  const res = await fetch(`${baseUrl.replace(/\/$/, '')}${path}`, {
    signal: AbortSignal.timeout(8_000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<T>
}

export const api = {
  price: (base: string) =>
    apiFetch<SmtPrice>(base, '/api/smt-price'),

  packages: (base: string, country?: string) =>
    apiFetch<{ packages: ESimPackage[] }>(
      base,
      `/api/airalo/packages${country ? `?country=${country}` : ''}`,
    ).then(d => d.packages ?? []),
}
