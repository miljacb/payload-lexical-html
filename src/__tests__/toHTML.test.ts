import { describe, expect, it } from 'vitest'

import { toHTML, toPlaintext } from '../toHTML.js'
import { paragraphNode, rootNode, textNode } from './helpers.js'

describe('toHTML / toPlaintext', () => {
  it('accepts Lexical object', () => {
    const data = rootNode([paragraphNode([textNode('Hi')])])
    expect(toHTML(data, { disableContainer: true })).toBe('<p>Hi</p>')
    expect(toPlaintext(data)).toBe('Hi')
  })

  it('accepts JSON string', () => {
    const data = rootNode([paragraphNode([textNode('JSON')])])
    const json = JSON.stringify(data)
    expect(toHTML(json, { disableContainer: true })).toBe('<p>JSON</p>')
  })

  it('returns fallback for null / garbage', () => {
    expect(toHTML(null, { fallback: 'x' })).toBe('x')
    expect(toHTML(undefined, { fallback: 'y' })).toBe('y')
    expect(toHTML(42, { fallback: 'z' })).toBe('z')
    expect(toHTML('{not-json', { fallback: 'bad' })).toBe('bad')
  })

  it('toPlaintext keeps plain non-JSON strings', () => {
    expect(toPlaintext('Just text')).toBe('Just text')
    expect(toPlaintext('')).toBe('')
    expect(toPlaintext(null, 'fb')).toBe('fb')
  })
})
