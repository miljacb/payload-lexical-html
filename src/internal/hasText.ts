import type { SerializedEditorState, SerializedLexicalNode } from '../types.js'

/**
 * Payload `hasText`: false when empty or a single empty paragraph.
 * @see @payloadcms/richtext-lexical validate/hasText
 */
export function hasText(
  value: null | SerializedEditorState | undefined,
): value is SerializedEditorState {
  const hasChildren = !!value?.root?.children?.length
  if (!hasChildren) return false

  let hasOnlyEmptyParagraph = false
  if (value?.root?.children?.length === 1) {
    if (value.root.children[0]?.type === 'paragraph') {
      const paragraphNode = value.root.children[0]
      const children = paragraphNode.children as SerializedLexicalNode[] | undefined

      if (!children || children.length === 0) {
        hasOnlyEmptyParagraph = true
      } else if (children.length === 1) {
        const child = children[0]
        if (child?.type === 'text') {
          if (!(typeof child.text === 'string' && child.text.length > 0)) {
            hasOnlyEmptyParagraph = true
          }
        }
      }
    }
  }

  return !hasOnlyEmptyParagraph
}
