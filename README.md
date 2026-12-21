# Ayu Radix

**Ayu Radix** is a tri-mode (**Light**, **Mirage**, **Dark**) design system and starter template pairing the warm, eye-comfortable **Ayu** color palettes with **Radix UI**'s structural rigor, 9-step scales, and WAI-ARIA accessibility — engineered natively in **Nuxt 4 + Vue 3 + TypeScript** with zero `@radix-ui/*` runtime packages.

It ships as two things: a static web app (`pnpm dev` / `pnpm generate`) and a standalone npm package containing only the design system (`pnpm build:pkg`).

---

## Key Features

- **Tri-mode theming:** Light, Mirage, and Dark, with live control over accent color, radius, scaling, and surface style.
- **Accessible Vue components:** A full set of primitives with keyboard navigation, ARIA semantics, and smooth motion.
- **No Radix runtime dependency:** Built natively for Nuxt 4 and Vue 3.
- **Bring your own icons:** Common icons are built in, and any icon component can supply the rest.
- **Built-in bundle report:** See chunk sizes and key files in the playground, refreshed on every build.

---

## Prerequisites

- **Node.js** `22.22+` or `24.15+` (Nuxt 4.7 requirement; tested on Node 24)
- **pnpm** `10+` (`corepack enable` or standalone `pnpm`)

---

## Quick Start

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
│   ├── composables/         # useAyuTheme, useToast, useAssetUrl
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

## Using This as a Starter Template

1. Keep `app/assets/css/` and `app/components/ayu/` as your design system foundation.
2. Wrap your app in `<AyuTheme>` (see `app/app.vue`) and configure appearance, accent color, radius, scaling, and panel background via `useAyuTheme()`.
3. Replace or extend `app/pages/index.vue` with your own Nuxt pages while reusing any `<Ayu*>` component directly (Nuxt auto-imports them globally with the `Ayu` prefix).

---

## Documentation

- **Design System Spec:** [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
- **AI Agent Guidelines:** [AGENTS.md](AGENTS.md)
- **Code Review & Risk Rubric:** [REVIEW.md](REVIEW.md)
