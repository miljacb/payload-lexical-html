# payload-lexical-html

Convert **Payload CMS Lexical** rich text JSON → **HTML** or **plaintext**.

- Framework-agnostic reader (not an editor)
- **Supports Vue, Nuxt, React, Next.js, Svelte, SvelteKit, Astro, Solid, Node**, and any runtime that can import ESM/CJS
- No React / no `@payloadcms/richtext-lexical` peers — only `escape-html`
- Mirrors Payload’s official sync HTML converters (v3.90.2)
- Foolproof helpers: `toHTML(value)` / `toPlaintext(value)`

```bash
npm install payload-lexical-html
```

```ts
import { toHTML } from 'payload-lexical-html'

const html = toHTML(payloadField, { disableContainer: true })
// Vue/Nuxt: v-html="html"
// React/Next: dangerouslySetInnerHTML={{ __html: html }}
```

## Supported frameworks

This package only converts Lexical JSON → string. It works **out of the box** anywhere you can call a function and bind HTML:

| Stack | How you render |
| --- | --- |
| **Vue 3 / Nuxt 3+** | `v-html="html"` |
| **React / Next.js** | `dangerouslySetInnerHTML={{ __html: html }}` |
| **Svelte / SvelteKit** | `{@html html}` |
| **Astro** | `<Fragment set:html={html} />` |
| **Solid** | `innerHTML={html}` |
| **Node / scripts** | write HTML to file, email body, SSR string, etc. |

No Vue/React peer dependency. No Nuxt module required.

**Full guide (examples per stack):** [docs/USAGE.md](docs/USAGE.md)

## Why not the official package?

`@payloadcms/richtext-lexical` peer-depends on React, Payload, and Next UI packages. This library ports the **HTML/plaintext converters only**, so Vue/Nuxt (and other) storefronts stay lean.

## Scripts

| Command | |
| --- | --- |
| `pnpm test` | Vitest |
| `pnpm build` | `dist/` ESM + CJS + types |
| `pnpm typecheck` | `tsc --noEmit` |

## License

MIT
