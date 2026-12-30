# Little Saigon Sacramento Design System (`lsds`)

Shared CSS tokens (`--ls-*`), class contract (`.ls-*`), and small progressive-enhancement JavaScript behaviors (`[data-ls-*]`) for sites across Community Partners Advocate of Little Saigon Sacramento (cPALSs) and Little Saigon Sacramento community projects.

Licensed under the [MIT License](LICENSE).

## Core principles

1. **Framework-agnostic.** Plain HTML + CSS + ES modules. Static GitHub Pages sites, Node SSGs, Jekyll, and React/Vite apps all consume the exact same CSS classes and tokens.
2. **Cascade-safe.** All design-system CSS lives inside `@layer lsds.reset, lsds.tokens, lsds.primitives, lsds.patterns, lsds.experimental;`. Unlayered site CSS continues to win until old rules are deleted, allowing incremental migration.
3. **Zero global leaks.** Only `.ls-*` classes are styled; any element reset is wrapped in `:where()`.
4. **Scoped themes.** Each site sets `data-ls-theme="<site>"` (and optionally `data-ls-scheme="light|dark"`) on `<html>`.
5. **Vendored on ship, overlaid in dev.** Every site commits its own snapshot under `vendor/lsds/` (`src/vendor/lsds/` for LSS and Portal) plus `lsds.lock.json`. During local dev, `lsds dev` serves `/vendor/lsds/*` live from `dist/` with no copy or publish step.

## What `sync` vendors

| Path in the site's vendor dir | Contents |
|---|---|
| `lsds.css`, `lsds.js`, `lsds.iife.js` | Bundled tokens, primitives, patterns, experimental CSS, and behaviors |
| `themes/<theme>.css` | The site's theme from `sites.json` |
| `fonts/metropolis.css` + `fonts/Metropolis-*.woff2` | Metropolis `@font-face` rules with relative URLs (see `src/fonts/FONTLOG.md`). Skipped for sites with `"fonts": false` in `sites.json` (EGLNY self-hosts the same files; LSS uses Inter). |

Every copied file is hashed into the site's `lsds.lock.json` with the design-system commit. Sites load the fonts by importing `fonts/metropolis.css` (Vite: `import "@lsds/fonts/metropolis.css"`; static: `<link rel="stylesheet" href="/vendor/lsds/fonts/metropolis.css">`).

## CLI (`tools/lsds.mjs`)

```bash
# First time
pnpm install

# Build dist/ (esbuild CSS + JS + themes, plus fonts/ copied from src/fonts)
pnpm run build

# Iterate live on design-system + sites simultaneously
node tools/lsds.mjs dev eglny portal lss --storybook

# Run static checks (no stray hex/rgb, .ls-* prefix, no bare selectors, stories + MDX)
pnpm run check

# Capture Playwright contact sheets across themes, EN/VI, 375px & 1280px
pnpm run shots

# Sync built dist/ into a site (requires clean git tree + passing check)
node tools/lsds.mjs sync eglny

# Check vendored commit status across all sites
pnpm run status
```

`sync` stops, before writing anything, if a target site's vendored files no longer match its `lsds.lock.json` (someone edited them in the site repo). Move those edits into `src/` first. If they are already there or not wanted, rerun with `--discard-site-edits`. `status` marks these sites `EDITED IN SITE`.

## Storybook gallery

```bash
pnpm run storybook
# http://localhost:6006
```

Toolbar controls switch Theme (`eglny`, `portal`, `lss`), Scheme (`dark`, `light`), Language (`en`, `vi`), and Viewport (`375px`, `768px`, `1280px`), alongside the accessibility panel (`@storybook/addon-a11y`).
