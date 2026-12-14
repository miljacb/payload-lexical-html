import { convertLexicalToHTML, type ConvertLexicalToHTMLArgs } from './convertLexicalToHTML.js'
import { convertLexicalToPlaintext } from './convertLexicalToPlaintext.js'
import { normalizeLexical } from './normalize.js'

export type ToHTMLOptions = Omit<ConvertLexicalToHTMLArgs, 'data'> & {
  /** Returned when value is empty / not Lexical. Default `''`. */
  fallback?: string
}

/**
 * Foolproof entry: accept Lexical object, JSON string, or nullish → HTML.
 * Prefer this from Vue/Nuxt apps; use `convertLexicalToHTML` when you already have typed data.
 */
export function toHTML(value: unknown, options: ToHTMLOptions = {}): string {
  const { fallback = '', ...convertOptions } = options
  const data = normalizeLexical(value)
  if (!data) return fallback
  return convertLexicalToHTML({ ...convertOptions, data })
}

/**
 * Foolproof entry: Lexical object / JSON string → plaintext.
 */
export function toPlaintext(value: unknown, fallback = ''): string {
  const data = normalizeLexical(value)
  if (!data) {
    if (typeof value !== 'string') return fallback
    const trimmed = value.trim()
    if (!trimmed) return fallback
    if (trimmed.startsWith('{')) {
      try {
        JSON.parse(trimmed)
        return fallback
      } catch {
        // Not JSON — plain text that happens to start with `{`.
      }
    }
    return trimmed
  }
  const text = convertLexicalToPlaintext({ data }).trim()
  return text || fallback
}
