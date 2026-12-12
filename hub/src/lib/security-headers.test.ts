import { describe, expect, it } from 'vitest'
import headers from '../../security-headers.conf?raw'

describe('hub security headers', () => {
  it('lets the portfolio frame the studio’s own project sites', () => {
    // Live previews iframe law, linghwa, endorbit, dinnerbits and the rest of
    // the catalogue. Without these sources every preview is blocked by CSP.
    expect(headers).toMatch(/frame-src[^;]*https:\/\/nevatal\.id/)
    expect(headers).toMatch(/frame-src[^;]*https:\/\/\*\.nevatal\.id/)
  })

  it('keeps the hub out of third-party frames', () => {
    expect(headers).toMatch(/frame-ancestors 'self'/)
  })
})