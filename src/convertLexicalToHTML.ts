import { defaultHTMLConverters } from './converters/default.js'
import { findConverterForNode } from './internal/findConverterForNode.js'
import { hasText } from './internal/hasText.js'
import type {
  HTMLConverter,
  HTMLConverters,
  HTMLConvertersFunction,
  SerializedEditorState,
  SerializedLexicalNode,
  SerializedLexicalNodeWithParent,
} from './types.js'

export type ConvertLexicalToHTMLArgs = {
  className?: string
  converters?: HTMLConverters | HTMLConvertersFunction
  data: SerializedEditorState
  disableContainer?: boolean
  disableIndent?: boolean | string[]
  disableTextAlign?: boolean | string[]
}

/**
 * Payload `convertLexicalToHTML` (sync).
 * @see @payloadcms/richtext-lexical/html
 */
export function convertLexicalToHTML({
  className,
  converters,
  data,
  disableContainer,
  disableIndent,
  disableTextAlign,
}: ConvertLexicalToHTMLArgs): string {
  if (hasText(data)) {
    const finalConverters: HTMLConverters = !converters
      ? defaultHTMLConverters
      : typeof converters === 'function'
        ? converters({ defaultConverters: defaultHTMLConverters })
        : converters

    const html = convertLexicalNodesToHTML({
      converters: finalConverters,
      disableIndent,
      disableTextAlign,
      nodes: data.root.children,
      parent: data.root,
    }).join('')

    if (disableContainer) return html
    return `<div class="${className ?? 'payload-richtext'}">${html}</div>`
  }

  if (disableContainer) return ''
  return `<div class="${className ?? 'payload-richtext'}"></div>`
}

export function convertLexicalNodesToHTML({
  converters,
  disableIndent,
  disableTextAlign,
  nodes,
  parent,
}: {
  converters: HTMLConverters
  disableIndent?: boolean | string[]
  disableTextAlign?: boolean | string[]
  nodes: SerializedLexicalNode[]
  parent: SerializedLexicalNodeWithParent
}): string[] {
  const unknownConverter = converters.unknown as HTMLConverter | undefined
  const htmlArray: string[] = []

  let i = -1
  for (const node of nodes) {
    i++
    const { converterForNode, providedCSSString, providedStyleTag } =
      findConverterForNode({
        converters,
        disableIndent,
        disableTextAlign,
        node,
        unknownConverter,
      })

    try {
      let nodeHTML: string

      if (converterForNode) {
        const converted =
          typeof converterForNode === 'function'
            ? converterForNode({
                childIndex: i,
                converters,
                node,
                nodesToHTML: (args) =>
                  convertLexicalNodesToHTML({
                    converters: args.converters ?? converters,
                    disableIndent: args.disableIndent ?? disableIndent,
                    disableTextAlign: args.disableTextAlign ?? disableTextAlign,
                    nodes: args.nodes,
                    parent: args.parent ?? { ...node, parent },
                  }),
                parent,
                providedCSSString,
                providedStyleTag,
              })
            : converterForNode
        nodeHTML = converted
      } else {
        nodeHTML = '<span>unknown node</span>'
      }

      htmlArray.push(nodeHTML)
    } catch (error) {
      console.error('Error converting lexical node to HTML:', error, 'node:', node)
      htmlArray.push('')
    }
  }

  return htmlArray.filter(Boolean)
}
