import type { SerializedEditorState } from './types.js'

export function isLexicalState(value: unknown): value is SerializedEditorState {
  return (
    !!value &&
    typeof value === 'object' &&
    'root' in value &&
    !!(value as SerializedEditorState).root &&
    typeof (value as SerializedEditorState).root === 'object' &&
    Array.isArray((value as SerializedEditorState).root.children)
  )
}

/** Accept Lexical object or JSON string. */
export function normalizeLexical(value: unknown): SerializedEditorState | null {
  if (value == null) return null
  if (isLexicalState(value)) return value
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed.startsWith('{') || !trimmed.includes('"root"')) return null
    try {
      const parsed: unknown = JSON.parse(trimmed)
      return isLexicalState(parsed) ? parsed : null
    } catch {
      return null
    }
  }
  return null
}
