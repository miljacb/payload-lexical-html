# Review notes (2026-04)

## Goals checked

| Goal | Status |
| --- | --- |
| Framework-free Lexical → HTML reader | Pass |
| No React / Payload peers | Pass (`escape-html` only) |
| Foolproof `toHTML(value)` / `toPlaintext(value)` | Pass |
| Payload default HTML converter parity (v3.90.2) | Pass (ported) |
| Tests | 30 Vitest cases |
| ESM + CJS + `.d.ts` | Pass (`pnpm build`) |
| npm name available | `payload-lexical-html` was free |
| Shop integration via `file:../payload-lexical-html` | Pass (`pnpm typecheck` + runtime import) |

## Intentional non-goals

- Not a Lexical editor
- Not a Vue component (host uses `v-html`)
- Custom blocks / internal links need host converters (same as Payload)
- Relationship nodes not in Payload’s default HTML map either

## Residual risks

1. **Upstream drift** — re-diff against Payload when CMS Lexical converters change.
2. **`file:` installs** — run `pnpm build` in this repo after clone so `dist/` exists.
3. **Checklist UUIDs** — non-deterministic `crypto.randomUUID()` (same idea as Payload’s `uuid`).
4. **GitHub fields** — `repository`, `homepage` and `bugs` point to github.com/miljacb/payload-lexical-html.

## Publish gate

See [PUBLISH.md](PUBLISH.md). Maintainer notes only: `docs/REVIEW.md` and `docs/PUBLISH.md` are not shipped in the npm package.
