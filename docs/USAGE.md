# How to use `payload-lexical-html`

Convert **Payload CMS Lexical rich text** (JSON) into **HTML** or **plaintext**.

This package is a **reader/converter**, not an editor. It mirrors Payload’s official sync HTML converters (`@payloadcms/richtext-lexical` **v3.90.2**) without React or Payload peer dependencies.

## Supported frameworks

Works in **any** JavaScript environment that can import the package. First-class docs/examples for:

| Framework | Supported | Render helper |
| --- | --- | --- |
| Vue 3 | Yes | `v-html` |
| Nuxt 3 / 4 | Yes | `v-html` |
| React | Yes | `dangerouslySetInnerHTML` |
| Next.js (App or Pages) | Yes | `dangerouslySetInnerHTML` |
| Svelte / SvelteKit | Yes | `{@html …}` |
| Astro | Yes | `set:html` |
| Solid | Yes | `innerHTML` |
| Node (SSR, emails, CLI) | Yes | string output |

Same API everywhere: `toHTML(lexicalField)` → HTML string. No framework plugins required.

---

## Install

```bash
npm install payload-lexical-html
# or
pnpm add payload-lexical-html
# or
yarn add payload-lexical-html
```

Node **≥ 18**. ESM and CJS builds are published — works with Vite, Webpack, Nuxt, Next, etc. out of the box.

---

## Quick start (recommended)

Pass the Lexical field from your API into `toHTML`:

```ts
import { toHTML } from 'payload-lexical-html'

const html = toHTML(doc.content, {
  disableContainer: true, // omit <div class="payload-richtext">
  fallback: '',           // if empty / not Lexical
})
```

### Vue / Nuxt

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { toHTML } from 'payload-lexical-html'

const props = defineProps<{ content: unknown }>()

const html = computed(() =>
  toHTML(props.content, { disableContainer: true, fallback: '' }),
)
</script>

<template>
  <!-- HTML is produced by this package (escaped text + sanitized hrefs). -->
  <div class="rich-text" v-html="html" />
</template>
```

### React / Next.js

```tsx
import { toHTML } from 'payload-lexical-html'

export function RichText({ content }: { content: unknown }) {
  const html = toHTML(content, { disableContainer: true })
  return <div className="rich-text" dangerouslySetInnerHTML={{ __html: html }} />
}
```

### Svelte / SvelteKit

```svelte
<script lang="ts">
  import { toHTML } from 'payload-lexical-html'
  export let content: unknown
  $: html = toHTML(content, { disableContainer: true })
</script>

<div class="rich-text">{@html html}</div>
```

### Astro

```astro
---
import { toHTML } from 'payload-lexical-html'
const html = toHTML(Astro.props.content, { disableContainer: true })
---
<div class="rich-text" set:html={html} />
```

Why `v-html` / `dangerouslySetInnerHTML` / `{@html}`? The package returns an **HTML string**. Browsers need an HTML sink to render markup. Text is escaped and URLs go through Payload’s `sanitizeUrl` rules.

For text-only (emails, meta, search indexes):

```ts
import { toPlaintext } from 'payload-lexical-html'

const plain = toPlaintext(doc.content, '')
```

---

## API reference

### `toHTML(value, options?)`

| Argument | Description |
| --- | --- |
| `value` | Lexical editor state object, JSON string, or anything else (returns `fallback`) |
| `options.disableContainer` | `true` → no wrapping `<div class="payload-richtext">` |
| `options.className` | Wrapper class when container is enabled (default `payload-richtext`) |
| `options.fallback` | Returned when value is empty / not Lexical (default `''`) |
| `options.converters` | Override or extend default node converters |
| `options.disableIndent` | Disable indent styles (bool or node-type list) |
| `options.disableTextAlign` | Disable text-align styles |

### `toPlaintext(value, fallback?)`

Lexical → plain string. Non-JSON plain strings are returned trimmed as-is.

### `convertLexicalToHTML({ data, ... })`

Same as Payload’s official name. Requires a typed/normalized `data: SerializedEditorState`. Prefer `toHTML` in apps.

### `convertLexicalToPlaintext({ data, converters? })`

Payload-compatible plaintext converter.

### Helpers

| Export | Role |
| --- | --- |
| `normalizeLexical(value)` | Object or JSON string → `SerializedEditorState \| null` |
| `isLexicalState(value)` | Type guard |
| `hasText(data)` | False for empty / empty paragraph |
| `sanitizeUrl(url)` | Allow http(s)/mailto/tel/relative/hash; else `#` |
| `defaultHTMLConverters` | Default node map |
| `LinkHTMLConverter({ internalDocToHref })` | Custom internal link resolution |

---

## What Payload nodes are covered?

Matches Payload’s **default HTML converters**:

| Node | Output |
| --- | --- |
| `text` | Escaped + bold/italic/underline/strike/code/sub/sup |
| `paragraph` | `<p>` (empty → `<p><br /></p>`) |
| `heading` | `h1`–`h6` |
| `quote` | `<blockquote>` |
| `list` / `listitem` | `ul`/`ol`, checklists |
| `link` / `autolink` | `<a>` + sanitized href |
| `upload` | `<img>` / `<picture>` / file `<a>` (needs **populated** media) |
| `table` / `tablerow` / `tablecell` | Table markup |
| `linebreak` | `<br />` |
| `horizontalrule` | `<hr />` |
| `tab` | `\t` |
| Align / indent | Inline `style` on supported nodes |

### Needs your config (same as official Payload HTML)

| Case | What to do |
| --- | --- |
| **Internal links** (`linkType: 'internal'`) | Pass `LinkHTMLConverter({ internalDocToHref })` |
| **Custom blocks** (`BlocksFeature`) | `converters: ({ defaultConverters }) => ({ ...defaultConverters, blocks: { myBlock: … } })` |
| **Relationship** nodes | Not in Payload’s default HTML map — add a custom converter if you use them |
| Unpopulated uploads | Fetch API with enough `depth`, or override `upload` |

Example — internal links:

```ts
import { toHTML, LinkHTMLConverter, defaultHTMLConverters } from 'payload-lexical-html'

const html = toHTML(doc.content, {
  disableContainer: true,
  converters: ({ defaultConverters }) => ({
    ...defaultConverters,
    ...LinkHTMLConverter({
      internalDocToHref: ({ linkNode }) => {
        const doc = linkNode.fields?.doc // shape depends on your CMS
        // return storefront path, e.g. `/blog/${slug}`
        return '/'
      },
    }),
  }),
})
```

---

## Security notes

- Text nodes are passed through `escape-html`.
- Link `href` values use Payload’s `sanitizeUrl` (blocks `javascript:`, `data:`, etc.).
- Table cell background colors must pass a safe CSS color check.
- Still treat CMS authors as trusted for *structure*; do not pipe arbitrary user HTML through this API.

---

## Input shape

Typical Payload rich text field:

```json
{
  "root": {
    "type": "root",
    "children": [
      {
        "type": "paragraph",
        "children": [
          { "type": "text", "text": "Hello", "format": 1, "version": 1 }
        ],
        "version": 1
      }
    ],
    "version": 1
  }
}
```

`format: 1` = bold (Lexical bitflags).

---

## Versioning / upstream

Converters are aligned with Payload **`richtext-lexical` v3.90.2**. When you upgrade CMS major/minor and Lexical HTML output changes, re-diff against that tag and bump this package.

---

## Local development

```bash
pnpm install
pnpm test
pnpm build
```

`prepublishOnly` runs test + typecheck + build before `npm publish`.
