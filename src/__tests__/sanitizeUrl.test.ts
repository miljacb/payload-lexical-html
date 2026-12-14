import { describe, expect, it } from 'vitest'

import { sanitizeUrl } from '../internal/sanitizeUrl.js'

describe('sanitizeUrl', () => {
  it('allows safe schemes and paths', () => {
    expect(sanitizeUrl('https://a.com')).toBe('https://a.com')
    expect(sanitizeUrl('http://a.com')).toBe('http://a.com')
    expect(sanitizeUrl('mailto:a@b.com')).toBe('mailto:a@b.com')
    expect(sanitizeUrl('tel:+123')).toBe('tel:+123')
    expect(sanitizeUrl('/path')).toBe('/path')
    expect(sanitizeUrl('./x')).toBe('./x')
    expect(sanitizeUrl('../x')).toBe('../x')
    expect(sanitizeUrl('#hash')).toBe('#hash')
  })

  it('blocks dangerous schemes', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBe('#')
    expect(sanitizeUrl('data:text/html,x')).toBe('#')
    expect(sanitizeUrl('vbscript:x')).toBe('#')
  })

  it('handles empty', () => {
    expect(sanitizeUrl('')).toBe('')
    expect(sanitizeUrl('   ')).toBe('')
  })
})
