# Ayu Radix

Tri-mode (**Light**, **Mirage**, **Dark**) design system built natively in **Nuxt 4 + Vue 3 + TypeScript** with zero `@radix-ui/*` runtime packages. Ships as a static playground and a standalone npm package.

## Install

Published to GitHub Packages as `@10jmellott/ayu-radix`.

Add to your project's `.npmrc`:

```ini
@10jmellott:registry=https://npm.pkg.github.com
```

Add a [personal access token (classic)](https://github.com/settings/tokens) with `read:packages` to `~/.npmrc`:

```ini
//npm.pkg.github.com/:_authToken=YOUR_TOKEN
```

```bash
pnpm add @10jmellott/ayu-radix   # or: npm install @10jmellott/ayu-radix
```

## Usage

**Nuxt:**

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@10jmellott/ayu-radix/nuxt'],
})
```

```vue
<!-- app/app.vue -->
<script setup lang="ts">
import { useAyuTheme } from '@10jmellott/ayu-radix/composables/useAyuTheme'

const { appearance, accentColor, radius, scaling, panelBackground } = useAyuTheme()
</script>

<template>
  <AyuTheme
    :appearance="appearance"
    :accent-color="accentColor"
    :radius="radius"
    :scaling="scaling"
    :panel-background="panelBackground"
  >
    <AyuButton>Hello Ayu</AyuButton>
  </AyuTheme>
</template>
```

**Vue 3 + Vite:**

```ts
// src/main.ts
import '@10jmellott/ayu-radix/styles.css'

// src/App.vue
import { AyuButton, AyuTheme, useAyuTheme } from '@10jmellott/ayu-radix'
```

## Development

Requires **Node.js `22.22+` / `24.15+`** and **pnpm `10+`**.

```bash
pnpm install        # Install dependencies
pnpm dev            # Playground at http://localhost:3456/ayu-radix/
pnpm test           # Vitest unit & contract tests
pnpm typecheck      # Nuxt/Vue TypeScript check
pnpm generate       # Static SPA (.output/public) + bundle-report.json
pnpm build:pkg      # Stage standalone package into .pkg/ayu-radix
pnpm report:bundle  # Regenerate bundle report only
```

CI workflows in `.github/workflows/` run merge checks (`ci.yml`), publish the npm package (`publish-design-system.yml`), and deploy GitHub Pages (`deploy-pages.yml`).

## Docs

- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) — Theme attributes & custom icons
- [AGENTS.md](AGENTS.md) — Agent rules & traps
- [REVIEW.md](REVIEW.md) — Code review rubric
