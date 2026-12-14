import { findPlaintextConverterForNode } from './internal/findConverterForNode.js'
import { hasText } from './internal/hasText.js'
import type {
  PlaintextConverter,
  PlaintextConverters,
  SerializedEditorState,
  SerializedLexicalNode,
  SerializedLexicalNodeWithParent,
} from './types.js'

export type ConvertLexicalToPlaintextArgs = {
  converters?: PlaintextConverters
  data: SerializedEditorState
}

/**
 * Payload `convertLexicalToPlaintext` (sync, heuristic defaults).
 * @see @payloadcms/richtext-lexical/plaintext
 */
export function convertLexicalToPlaintext({
  converters,
  data,
}: ConvertLexicalToPlaintextArgs): string {
  if (hasText(data)) {
    return convertLexicalNodesToPlaintext({
      converters: converters ?? {},
      nodes: data.root.children,
      parent: data.root,
    }).join('')
  }
  return ''
}

export function convertLexicalNodesToPlaintext({
  converters,
  nodes,
  parent,
}: {
  converters: PlaintextConverters
  nodes: SerializedLexicalNode[]
  parent: SerializedLexicalNodeWithParent
}): string[] {
  const plainTextArray: string[] = []

  let i = -1
  for (const node of nodes) {
    i++
    const converter = findPlaintextConverterForNode({
      converters,
      node,
    }) as PlaintextConverter | undefined

    if (converter) {
      try {
        const converted =
          typeof converter === 'function'
            ? converter({
                childIndex: i,
                converters,
                node,
                nodesToPlaintext: (args) =>
                  convertLexicalNodesToPlaintext({
                    converters: args.converters ?? converters,
                    nodes: args.nodes,
                    parent: args.parent ?? { ...node, parent },
                  }),
                parent,
              })
            : converter

        if (converted && typeof converted === 'string') {
          plainTextArray.push(converted)
        }
      } catch (error) {
        console.error(
          'Error converting lexical node to plaintext:',
          error,
          'node:',
          node,
        )
      }
    } else {
      if (
        node.type === 'paragraph' ||
        node.type === 'heading' ||
        node.type === 'list' ||
        node.type === 'table'
      ) {
        if (plainTextArray.length) plainTextArray.push('\n\n')
      } else if (node.type === 'listitem' || node.type === 'tablerow') {
        if (plainTextArray.length) plainTextArray.push('\n')
      } else if (node.type === 'tablecell') {
        if (plainTextArray.length) plainTextArray.push(' | ')
      } else if (node.type === 'linebreak') {
        plainTextArray.push('\n')
      } else if (node.type === 'tab') {
        plainTextArray.push('\t')
      } else if ('text' in node && node.text) {
        plainTextArray.push(String(node.text))
      }

      if ('children' in node && Array.isArray(node.children)) {
        plainTextArray.push(
          ...convertLexicalNodesToPlaintext({
            converters,
            nodes: node.children as SerializedLexicalNode[],
            parent: node,
          }),
        )
      }
    }
  }

  return plainTextArray.filter(Boolean)
}
