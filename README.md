# Ayu Radix

**Ayu Radix** is a tri-mode (**Light**, **Mirage**, **Dark**) design system pairing the warm, eye-comfortable **Ayu** color palettes with **Radix UI**'s structural rigor, 9-step scales, and WAI-ARIA accessibility — engineered natively in **Nuxt 4 + Vue 3 + TypeScript** with zero `@radix-ui/*` runtime packages.

It ships as two things: a static web app (`pnpm dev` / `pnpm generate`) and a standalone npm package containing only the design system (`pnpm build:pkg`).

---

## Key Features

- **Tri-mode theming:** Light, Mirage, and Dark, with live control over accent color, radius, scaling, and surface style.
- **Accessible Vue components:** A full set of primitives with keyboard navigation, ARIA semantics, and smooth motion.
- **No Radix runtime dependency:** Built natively for Nuxt 4 and Vue 3.
- **Bring your own icons:** Common icons are built in, and any icon component can supply the rest.
- **Built-in bundle report:** See chunk sizes and key files in the playground, refreshed on every build.

---

## Installing Ayu Radix

Ayu Radix is published to GitHub Packages as `@10jmellott/ayu-radix`. It works in any Nuxt or Vue 3 + Vite project.

### 1. Create a project

Skip this if you already have one.

```bash
pnpm create nuxt@latest my-app   # or: npm create nuxt@latest my-app
cd my-app
```

### 2. Connect to GitHub Packages

Point the package scope at GitHub in your project's `.npmrc`:

```ini
@10jmellott:registry=https://npm.pkg.github.com
```

GitHub Packages requires a token even for public packages. Create a [personal access token (classic)](https://github.com/settings/tokens) with the `read:packages` scope and add it to your **user-level** `~/.npmrc`, so it never gets committed:

```ini
//npm.pkg.github.com/:_authToken=YOUR_TOKEN
```

### 3. Install the package

```bash
pnpm add @10jmellott/ayu-radix   # or: npm install @10jmellott/ayu-radix
```

### 4. Use it

**Nuxt:** the module loads the styles and auto-imports every component with the `Ayu` prefix.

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

**Vue 3 + Vite:** import the styles once in `src/main.ts`, then import what you need. The `<AyuTheme>` markup is the same as above.

```ts
// src/main.ts
import '@10jmellott/ayu-radix/styles.css'
```

```ts
// src/App.vue
import { AyuButton, AyuTheme, useAyuTheme } from '@10jmellott/ayu-radix'
```

---

## Developing This Repository

### Prerequisites

- **Node.js** `22.22+` or `24.15+` (Nuxt 4.7 requirement; tested on Node 24)
- **pnpm** `10+` (`corepack enable` or standalone `pnpm`)

### Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Start the Nuxt web playground (http://localhost:3456/ayu-radix/)
pnpm dev

# 3. Run unit & design-system contract tests
pnpm test

# 4. Run TypeScript typechecking
pnpm typecheck
```

### Production Builds

```bash
# Build static Web SPA (.output/public with /ayu-radix/ base path) and regenerate bundle-report.json
pnpm generate

# Stage ONLY the standalone design system npm package (@<owner>/ayu-radix) into .pkg/ayu-radix
pnpm build:pkg

# Regenerate bundle & key-file telemetry on demand
pnpm report:bundle
```

### Publishing & Deployment (GitHub Actions)

- **CI Merge Gate** (`.github/workflows/ci.yml`): Runs Vitest unit/contract tests, `nuxt typecheck`, and the static web build + bundle summary.
- **Publish Design System Package** (`.github/workflows/publish-design-system.yml`): Triggered on GitHub Release publish or manual dispatch; packages **only** the design system (`css/`, `components/`, `composables/`, `design-system/`, `nuxt.mjs`, `index.ts`) and publishes `@<owner>/ayu-radix` to `https://npm.pkg.github.com`.
- **Deploy to GitHub Pages** (`.github/workflows/deploy-pages.yml`): Triggered on pushes to `main` or manual dispatch; deploys `.output/public` under base path `/ayu-radix/`.

---

## Project Structure

```text
ayu-radix/
├── app/
│   ├── assets/css/          # Pure semantic token layers (tokens, theme, motion, base)
│   ├── components/
│   │   ├── ayu/             # 30+ reusable Ayu* primitives (auto-imported by Nuxt)
│   │   └── playground/      # Lazy-loaded playground tabs (Playground, Gallery, Bundle, etc.)
│   ├── composables/         # useAyuTheme, useToast, useOverlayPlacement, useAssetUrl
│   ├── data/                # Auto-generated bundle report schema
│   ├── design-system/       # Typed design token definitions
│   ├── pages/index.vue      # Main playground shell & Theme Customizer
│   └── public/              # Static media (ayu-landscape.jpg), favicon & bundle-report.json
├── docs/DESIGN_SYSTEM.md    # Full semantic token & component specification
├── scripts/                 # Auto-generated bundle & source telemetry generator
├── tests/                   # Vitest + @vue/test-utils unit & contract suites
└── .github/workflows/       # CI merge gates (tests, typecheck, web build), package publish & Pages deploy
```

---

## Documentation

- **Design System Spec:** [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
- **AI Agent Guidelines:** [AGENTS.md](AGENTS.md)
- **Code Review & Risk Rubric:** [REVIEW.md](REVIEW.md)
