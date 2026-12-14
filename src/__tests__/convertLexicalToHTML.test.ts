import { describe, expect, it } from 'vitest'

import { convertLexicalToHTML } from '../convertLexicalToHTML.js'
import { sanitizeUrl } from '../internal/sanitizeUrl.js'
import {
  headingNode,
  linkNode,
  listItemNode,
  listNode,
  paragraphNode,
  rootNode,
  textNode,
} from './helpers.js'

describe('convertLexicalToHTML', () => {
  it('wraps in payload-richtext container by default', () => {
    const data = rootNode([paragraphNode([textNode('Hello')])])
    expect(convertLexicalToHTML({ data })).toBe(
      '<div class="payload-richtext"><p>Hello</p></div>',
    )
  })

  it('disableContainer returns inner HTML only', () => {
    const data = rootNode([paragraphNode([textNode('Hello')])])
    expect(convertLexicalToHTML({ data, disableContainer: true })).toBe('<p>Hello</p>')
  })

  it('empty editor returns empty container', () => {
    const data = rootNode([paragraphNode([])])
    expect(convertLexicalToHTML({ data })).toBe(
      '<div class="payload-richtext"></div>',
    )
    expect(convertLexicalToHTML({ data, disableContainer: true })).toBe('')
  })

  it('applies text format bitflags like Payload (bold/italic/underline/strike/code)', () => {
    // bold=1 italic=2 strike=4 underline=8 code=16
    const data = rootNode([
      paragraphNode([
        textNode('B', 1),
        textNode('I', 2),
        textNode('S', 4),
        textNode('U', 8),
        textNode('C', 16),
      ]),
    ])
    const html = convertLexicalToHTML({ data, disableContainer: true })
    expect(html).toBe(
      '<p><strong>B</strong><em>I</em><span style="text-decoration: line-through;">S</span><span style="text-decoration: underline;">U</span><code>C</code></p>',
    )
  })

  it('escapes HTML in text nodes', () => {
    const data = rootNode([paragraphNode([textNode('<script>x</script>')])])
    const html = convertLexicalToHTML({ data, disableContainer: true })
    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toContain('<script>')
  })

  it('renders headings and lists', () => {
    const data = rootNode([
      headingNode([textNode('Title')], 'h2'),
      listNode([
        listItemNode([textNode('One')]),
        listItemNode([textNode('Two')]),
      ]),
    ])
    const html = convertLexicalToHTML({ data, disableContainer: true })
    expect(html).toContain('<h2>Title</h2>')
    expect(html).toContain('<ul class="list-bullet">')
    expect(html).toContain('>One</li>')
    expect(html).toContain('>Two</li>')
  })

  it('renders links with sanitized href and newTab attrs', () => {
    const data = rootNode([
      paragraphNode([
        linkNode([textNode('Go')], 'https://example.com', { newTab: true }),
      ]),
    ])
    const html = convertLexicalToHTML({ data, disableContainer: true })
    expect(html).toBe(
      '<p><a href="https://example.com" rel="noopener noreferrer" target="_blank">Go</a></p>',
    )
  })

  it('blocks javascript: URLs via sanitizeUrl', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBe('#')
    const data = rootNode([
      paragraphNode([linkNode([textNode('x')], 'javascript:alert(1)')]),
    ])
    const html = convertLexicalToHTML({ data, disableContainer: true })
    expect(html).toContain('href="#"')
  })

  it('applies paragraph text-align via providedStyleTag', () => {
    const data = rootNode([paragraphNode([textNode('C')], 'center')])
    const html = convertLexicalToHTML({ data, disableContainer: true })
    expect(html).toBe('<p style="text-align: center;">C</p>')
  })

  it('contact-style confirmation message', () => {
    const data = rootNode([
      paragraphNode([textNode('Hvala — zaprimili smo vašu poruku.', 1)]),
    ])
    expect(convertLexicalToHTML({ data, disableContainer: true })).toBe(
      '<p><strong>Hvala — zaprimili smo vašu poruku.</strong></p>',
    )
  })
})
