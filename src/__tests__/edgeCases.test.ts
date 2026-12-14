import { describe, expect, it } from 'vitest'

import { convertLexicalToHTML } from '../convertLexicalToHTML.js'
import { toPlaintext } from '../toHTML.js'
import type { SerializedLexicalNode } from '../types.js'
import { listItemNode, listNode, paragraphNode, rootNode, textNode } from './helpers.js'

function uploadNode(value: Record<string, unknown>): SerializedLexicalNode {
  return { type: 'upload', relationTo: 'media', value, fields: {}, version: 1 }
}

function render(nodes: SerializedLexicalNode[]): string {
  return convertLexicalToHTML({ data: rootNode([paragraphNode([textNode('x')]), ...nodes]) })
}

describe('upload URLs', () => {
  it('sanitizes non-image href', () => {
    const html = render([uploadNode({ url: 'javascript:alert(1)', mimeType: 'application/pdf', filename: 'a.pdf' })])
    expect(html).not.toContain('javascript:')
    expect(html).toContain('href="#"')
  })

  it('sanitizes image src and srcset', () => {
    const html = render([
      uploadNode({
        url: 'javascript:alert(1)',
        mimeType: 'image/png',
        sizes: {
          sm: { width: 1, height: 1, mimeType: 'image/png', filesize: 1, filename: 's.png', url: 'javascript:alert(2)' },
        },
      }),
    ])
    expect(html).not.toContain('javascript:')
  })
})

describe('check list items', () => {
  it('emits plain HTML attributes with no random ids', () => {
    const list = { ...listNode([listItemNode([textNode('Task')])]), listType: 'check' }
    const html = render([list])
    expect(html).toContain('<label><input disabled type="checkbox" /> Task</label>')
    expect(html).toContain('tabindex="-1"')
    expect(html).not.toMatch(/htmlFor|readOnly|tabIndex|id="/)
    expect(render([list])).toBe(html)
  })
})

describe('toPlaintext', () => {
  it('keeps plain text that starts with {', () => {
    expect(toPlaintext('{HKK} news')).toBe('{HKK} news')
  })

  it('drops non-Lexical JSON', () => {
    expect(toPlaintext('{"a":1}', 'fb')).toBe('fb')
  })
})
