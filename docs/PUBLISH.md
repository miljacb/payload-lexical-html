# Publishing to npm

## Prerequisites

1. [npm account](https://www.npmjs.com/signup) and `npm login`
2. Package name `payload-lexical-html` is currently **available** (verified empty on registry)
3. Optional: create a GitHub repo and add `repository` / `bugs` / `homepage` to `package.json`

## Checklist

```bash
cd payload-lexical-html
pnpm install
pnpm test
pnpm typecheck
pnpm build
# Inspect pack contents (no secrets, only dist + docs + LICENSE + README)
pnpm pack --dry-run
```

Bump version when ready:

```bash
npm version patch   # or minor / major
npm publish --access public
```

First publish of an unscoped package is public by default.

## After publish

In consumer apps (e.g. kkljubuski-shop):

```bash
pnpm add payload-lexical-html@^0.1.0
```

Remove any `file:` / `workspace:` link once you are on the registry version.

## Do not

- Publish without `dist/` (scripts enforce via `prepublishOnly`)
- Commit `.npmrc` with tokens
- Force-publish over an existing version — always bump
