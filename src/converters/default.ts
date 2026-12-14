import escapeHTML from 'escape-html'

import { isSafeCssColor } from '../internal/cssColors.js'
import { NodeFormat } from '../internal/nodeFormat.js'
import { sanitizeUrl } from '../internal/sanitizeUrl.js'
import type { HTMLConverters, SerializedLexicalNode } from '../types.js'

const ALLOWED_HEADING_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'])
const ALLOWED_LIST_TAGS = new Set(['ol', 'ul'])
const ALLOWED_LIST_TYPES = new Set(['bullet', 'check', 'number'])

type LinkFields = {
  url?: string | null
  newTab?: boolean | null
  linkType?: string | null
}

export type LinkHTMLConverterArgs = {
  internalDocToHref?: (args: { linkNode: SerializedLexicalNode }) => string
}

/** Payload `LinkHTMLConverter` factory. */
export function LinkHTMLConverter({
  internalDocToHref,
}: LinkHTMLConverterArgs = {}): HTMLConverters {
  return {
    autolink: ({ node, nodesToHTML, providedStyleTag }) => {
      const children = nodesToHTML({
        nodes: (node.children || []) as SerializedLexicalNode[],
      }).join('')
      const fields = (node.fields || {}) as LinkFields
      const href = escapeHTML(sanitizeUrl(fields.url ?? ''))
      return `<a${providedStyleTag} href="${href}"${fields.newTab ? ' rel="noopener noreferrer" target="_blank"' : ''}>${children}</a>`
    },
    link: ({ node, nodesToHTML, providedStyleTag }) => {
      const children = nodesToHTML({
        nodes: (node.children || []) as SerializedLexicalNode[],
      }).join('')
      const fields = (node.fields || {}) as LinkFields
      let href: string = fields.url ?? ''
      if (fields.linkType === 'internal') {
        if (internalDocToHref) {
          href = internalDocToHref({ linkNode: node })
        } else {
          console.error(
            'Lexical => HTML converter: Link converter: found internal link, but internalDocToHref is not provided',
          )
          href = '#'
        }
      }
      const safeHref = escapeHTML(sanitizeUrl(href))
      return `<a${providedStyleTag} href="${safeHref}"${fields.newTab ? ' rel="noopener noreferrer" target="_blank"' : ''}>${children}</a>`
    },
  }
}

/**
 * Default HTML converters — mirrors Payload `defaultHTMLConverters` (v3.90.2).
 * @see @payloadcms/richtext-lexical lexicalToHtml/sync/defaultConverters.ts
 */
export const defaultHTMLConverters: HTMLConverters = {
  paragraph: ({ node, nodesToHTML, providedStyleTag }) => {
    const children = nodesToHTML({
      nodes: (node.children || []) as SerializedLexicalNode[],
    })
    if (!children?.length) {
      return `<p${providedStyleTag}><br /></p>`
    }
    return `<p${providedStyleTag}>${children.join('')}</p>`
  },

  text: ({ node }) => {
    let text = escapeHTML(String(node.text ?? ''))
    const format = typeof node.format === 'number' ? node.format : 0

    if (format & NodeFormat.IS_BOLD) text = `<strong>${text}</strong>`
    if (format & NodeFormat.IS_ITALIC) text = `<em>${text}</em>`
    if (format & NodeFormat.IS_STRIKETHROUGH) {
      text = `<span style="text-decoration: line-through;">${text}</span>`
    }
    if (format & NodeFormat.IS_UNDERLINE) {
      text = `<span style="text-decoration: underline;">${text}</span>`
    }
    if (format & NodeFormat.IS_CODE) text = `<code>${text}</code>`
    if (format & NodeFormat.IS_SUBSCRIPT) text = `<sub>${text}</sub>`
    if (format & NodeFormat.IS_SUPERSCRIPT) text = `<sup>${text}</sup>`

    return text
  },

  linebreak: '<br />',

  quote: ({ node, nodesToHTML, providedStyleTag }) => {
    const children = nodesToHTML({
      nodes: (node.children || []) as SerializedLexicalNode[],
    }).join('')
    return `<blockquote${providedStyleTag}>${children}</blockquote>`
  },

  heading: ({ node, nodesToHTML, providedStyleTag }) => {
    const children = nodesToHTML({
      nodes: (node.children || []) as SerializedLexicalNode[],
    }).join('')
    const tag = ALLOWED_HEADING_TAGS.has(String(node.tag)) ? String(node.tag) : 'h1'
    return `<${tag}${providedStyleTag}>${children}</${tag}>`
  },

  horizontalrule: '<hr />',

  tab: '\t',

  list: ({ node, nodesToHTML, providedStyleTag }) => {
    const children = nodesToHTML({
      nodes: (node.children || []) as SerializedLexicalNode[],
    }).join('')
    const tag = ALLOWED_LIST_TAGS.has(String(node.tag)) ? String(node.tag) : 'ul'
    const listType = ALLOWED_LIST_TYPES.has(String(node.listType))
      ? String(node.listType)
      : 'bullet'
    return `<${tag}${providedStyleTag} class="list-${listType}">${children}</${tag}>`
  },

  listitem: ({ node, nodesToHTML, parent, providedCSSString }) => {
    const childrenNodes = (node.children || []) as SerializedLexicalNode[]
    const hasSubLists = childrenNodes.some((child) => child.type === 'list')
    const children = nodesToHTML({ nodes: childrenNodes }).join('')

    if ('listType' in parent && parent.listType === 'check') {
      return `<li
          aria-checked="${node.checked ? 'true' : 'false'}"
          class="list-item-checkbox${node.checked ? ' list-item-checkbox-checked' : ' list-item-checkbox-unchecked'}${hasSubLists ? ' nestedListItem' : ''}"
          role="checkbox"
          style="list-style-type: none;${providedCSSString}"
          tabindex="-1"
          value="${escapeHTML(String(node.value ?? ''))}"
        >
          ${
            hasSubLists
              ? children
              : `<label><input${node.checked ? ' checked' : ''} disabled type="checkbox" /> ${children}</label>`
          }
        </li>`
    }

    return `<li
          class="${hasSubLists ? 'nestedListItem' : ''}"
          style="${hasSubLists ? `list-style-type: none;${providedCSSString}` : providedCSSString}"
          value="${escapeHTML(String(node.value ?? ''))}"
        >${children}</li>`
  },

  table: ({ node, nodesToHTML, providedStyleTag }) => {
    const children = nodesToHTML({
      nodes: (node.children || []) as SerializedLexicalNode[],
    }).join('')
    return `<div${providedStyleTag} class="lexical-table-container">
        <table class="lexical-table" style="border-collapse: collapse;">
          <tbody>${children}</tbody>
        </table>
      </div>`
  },

  tablecell: ({ node, nodesToHTML, providedCSSString }) => {
    const children = nodesToHTML({
      nodes: (node.children || []) as SerializedLexicalNode[],
    }).join('')
    const headerState = Number(node.headerState ?? 0)
    const TagName = headerState > 0 ? 'th' : 'td'
    const headerStateClass = `lexical-table-cell-header-${headerState}`
    let style = `border: 1px solid #ccc; padding: 8px;${providedCSSString}`
    if (
      typeof node.backgroundColor === 'string' &&
      isSafeCssColor(node.backgroundColor)
    ) {
      style += ` background-color: ${node.backgroundColor};`
    }
    const colSpan = Number(node.colSpan ?? 0)
    const rowSpan = Number(node.rowSpan ?? 0)
    const colSpanAttr = colSpan > 1 ? ` colspan="${colSpan}"` : ''
    const rowSpanAttr = rowSpan > 1 ? ` rowspan="${rowSpan}"` : ''
    return `<${TagName}
        class="lexical-table-cell ${headerStateClass}"
        ${colSpanAttr}
        ${rowSpanAttr}
        style="${style}"
      >
        ${children}
      </${TagName}>
    `
  },

  tablerow: ({ node, nodesToHTML, providedStyleTag }) => {
    const children = nodesToHTML({
      nodes: (node.children || []) as SerializedLexicalNode[],
    }).join('')
    return `<tr${providedStyleTag} class="lexical-table-row">
        ${children}
      </tr>`
  },

  upload: ({ node, providedStyleTag }) => {
    if (typeof node.value !== 'object' || !node.value) return ''
    const uploadDoc = node.value as {
      url?: string
      alt?: string
      filename?: string
      mimeType?: string
      height?: number
      width?: number
      sizes?: Record<
        string,
        {
          width?: number
          height?: number
          mimeType?: string
          filesize?: number
          filename?: string
          url?: string
        }
      >
    }

    const fields = (node.fields || {}) as { alt?: string }
    const alt = escapeHTML(fields.alt || uploadDoc.alt || '')
    const url = escapeHTML(sanitizeUrl(uploadDoc.url ?? ''))

    if (!uploadDoc.mimeType?.startsWith('image')) {
      return `<a${providedStyleTag} href="${url}" rel="noopener noreferrer">${escapeHTML(uploadDoc.filename ?? '')}</a>`
    }

    if (!uploadDoc.sizes || !Object.keys(uploadDoc.sizes).length) {
      return `
        <img${providedStyleTag}
          alt="${alt}"
          height="${escapeHTML(String(uploadDoc.height ?? ''))}"
          src="${url}"
          width="${escapeHTML(String(uploadDoc.width ?? ''))}"
        />
      `
    }

    let pictureHTML = ''
    for (const size in uploadDoc.sizes) {
      const imageSize = uploadDoc.sizes[size]
      if (
        !imageSize?.width ||
        !imageSize.height ||
        !imageSize.mimeType ||
        !imageSize.filesize ||
        !imageSize.filename ||
        !imageSize.url
      ) {
        continue
      }
      pictureHTML += `
        <source
          media="(max-width: ${escapeHTML(String(imageSize.width))}px)"
          srcset="${escapeHTML(sanitizeUrl(imageSize.url))}"
          type="${escapeHTML(imageSize.mimeType)}"
        />
      `
    }
    pictureHTML += `
      <img
        alt="${alt}"
        height="${escapeHTML(String(uploadDoc.height ?? ''))}"
        src="${url}"
        width="${escapeHTML(String(uploadDoc.width ?? ''))}"
      />
    `
    return `<picture${providedStyleTag}>${pictureHTML}</picture>`
  },

  ...LinkHTMLConverter({}),
}
