import type {
  HTMLConverter,
  HTMLConverters,
  SerializedLexicalNode,
} from '../types.js'

type ProvidedCSS = Record<string, string>

/**
 * Payload `findConverterForNode` for HTML converters (alignment + indent styles).
 * @see richtext-lexical lexicalToHtml/shared/findConverterForNode.ts
 */
export function findConverterForNode({
  converters,
  disableIndent,
  disableTextAlign,
  node,
  unknownConverter,
}: {
  converters: HTMLConverters
  disableIndent?: boolean | string[]
  disableTextAlign?: boolean | string[]
  node: SerializedLexicalNode
  unknownConverter?: HTMLConverter
}): {
  converterForNode: HTMLConverter | undefined
  providedCSSString: string
  providedStyleTag: string
} {
  let converterForNode: HTMLConverter | undefined

  if (node.type === 'block') {
    const blockType = (node.fields as { blockType?: string } | undefined)?.blockType
    converterForNode = blockType ? converters.blocks?.[blockType] : undefined
    if (!converterForNode && !unknownConverter) {
      console.error(
        `Lexical => HTML converter: Blocks converter: found ${blockType} block, but no converter is provided`,
      )
    }
  } else if (node.type === 'inlineBlock') {
    const blockType = (node.fields as { blockType?: string } | undefined)?.blockType
    converterForNode = blockType ? converters.inlineBlocks?.[blockType] : undefined
    if (!converterForNode && !unknownConverter) {
      console.error(
        `Lexical => HTML converter: Inline Blocks converter: found ${blockType} inline block, but no converter is provided`,
      )
    }
  } else {
    converterForNode = converters[node.type] as HTMLConverter | undefined
  }

  const style: ProvidedCSS = {}

  if (
    !disableTextAlign &&
    (!Array.isArray(disableTextAlign) || !disableTextAlign.includes(node.type))
  ) {
    if ('format' in node && node.format) {
      switch (node.format) {
        case 'center':
          style['text-align'] = 'center'
          break
        case 'end':
          style['text-align'] = 'right'
          break
        case 'justify':
          style['text-align'] = 'justify'
          break
        case 'left':
          break
        case 'right':
          style['text-align'] = 'right'
          break
        case 'start':
          style['text-align'] = 'left'
          break
      }
    }
  }

  if (!disableIndent && (!Array.isArray(disableIndent) || !disableIndent.includes(node.type))) {
    if ('indent' in node && node.indent && node.type !== 'listitem') {
      style['padding-inline-start'] = `${Number(node.indent) * 40}px`
    }
  }

  let providedCSSString = ''
  for (const key of Object.keys(style)) {
    providedCSSString += `${key}: ${style[key]};`
  }
  const providedStyleTag = providedCSSString.length ? ` style="${providedCSSString}"` : ''

  return {
    converterForNode: converterForNode ?? unknownConverter,
    providedCSSString,
    providedStyleTag,
  }
}

/** Plaintext converter lookup (no style). */
export function findPlaintextConverterForNode({
  converters,
  node,
}: {
  converters: Record<string, unknown>
  node: SerializedLexicalNode
}): unknown {
  if (node.type === 'block') {
    const blockType = (node.fields as { blockType?: string } | undefined)?.blockType
    const blocks = converters.blocks as Record<string, unknown> | undefined
    return blockType ? blocks?.[blockType] : undefined
  }
  if (node.type === 'inlineBlock') {
    const blockType = (node.fields as { blockType?: string } | undefined)?.blockType
    const inlineBlocks = converters.inlineBlocks as Record<string, unknown> | undefined
    return blockType ? inlineBlocks?.[blockType] : undefined
  }
  return converters[node.type]
}
