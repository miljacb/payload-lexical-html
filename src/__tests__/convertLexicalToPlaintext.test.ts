import { describe, expect, it } from 'vitest'

import { convertLexicalToPlaintext } from '../convertLexicalToPlaintext.js'
import {
  headingNode,
  linebreakNode,
  listItemNode,
  listNode,
  paragraphNode,
  rootNode,
  tableCellNode,
  tableNode,
  tableRowNode,
  tabNode,
  textNode,
} from './helpers.js'

/** Ported from Payload convertLexicalToPlaintext.spec.ts (v3.90.2). */
describe('convertLexicalToPlaintext', () => {
  it('ensure paragraph with text is correctly converted', () => {
    const data = rootNode([paragraphNode([textNode('Basic Text')])])
    expect(convertLexicalToPlaintext({ data })).toBe('Basic Text')
  })

  it('ensure paragraph with multiple text nodes is correctly converted', () => {
    const data = rootNode([
      paragraphNode([
        textNode('Basic Text'),
        textNode(' Bold', 1),
        textNode(' Text'),
      ]),
    ])
    expect(convertLexicalToPlaintext({ data })).toBe('Basic Text Bold Text')
  })

  it('ensure linebreaks are converted correctly', () => {
    const data = rootNode([
      paragraphNode([textNode('Basic Text'), linebreakNode(), textNode('Next Line')]),
    ])
    expect(convertLexicalToPlaintext({ data })).toBe('Basic Text\nNext Line')
  })

  it('ensure tabs are converted correctly', () => {
    const data = rootNode([
      paragraphNode([textNode('Basic Text'), tabNode(), textNode('Next Line')]),
    ])
    expect(convertLexicalToPlaintext({ data })).toBe('Basic Text\tNext Line')
  })

  it('ensure new lines are added between paragraphs', () => {
    const data = rootNode([
      paragraphNode([textNode('Basic text')]),
      paragraphNode([textNode('Next block-node')]),
    ])
    expect(convertLexicalToPlaintext({ data })).toBe('Basic text\n\nNext block-node')
  })

  it('ensure new lines are added between heading nodes', () => {
    const data = rootNode([
      headingNode([textNode('Basic text')]),
      headingNode([textNode('Next block-node')]),
    ])
    expect(convertLexicalToPlaintext({ data })).toBe('Basic text\n\nNext block-node')
  })

  it('ensure new lines are added between list items and lists', () => {
    const data = rootNode([
      listNode([
        listItemNode([textNode('First item')]),
        listItemNode([textNode('Second item')]),
      ]),
      listNode([listItemNode([textNode('Next list')])]),
    ])
    expect(convertLexicalToPlaintext({ data })).toBe(
      'First item\nSecond item\n\nNext list',
    )
  })

  it('ensure new lines are added between tables, table rows, and table cells', () => {
    const data = rootNode([
      tableNode([
        tableRowNode([
          tableCellNode([textNode('Cell 1, Row 1')]),
          tableCellNode([textNode('Cell 2, Row 1')]),
        ]),
        tableRowNode([
          tableCellNode([textNode('Cell 1, Row 2')]),
          tableCellNode([textNode('Cell 2, Row 2')]),
        ]),
      ]),
      tableNode([tableRowNode([tableCellNode([textNode('Cell in Table 2')])])]),
    ])
    expect(convertLexicalToPlaintext({ data })).toBe(
      'Cell 1, Row 1 | Cell 2, Row 1\nCell 1, Row 2 | Cell 2, Row 2\n\nCell in Table 2',
    )
  })
})
