# Ayu Radix — Nuxt 4 + Tauri v2 Design System & Template

**Ayu Radix** is a tri-mode (**Light**, **Mirage**, **Dark**) design system and starter template pairing the warm, eye-comfortable **Ayu** color palettes with **Radix UI**'s structural rigor, 9-step scales, and WAI-ARIA accessibility — engineered natively in **Nuxt 4 + Vue 3 + TypeScript + Tauri v2** with zero `@radix-ui/*` runtime packages.

It runs identically as a static web SPA (`pnpm dev` / `pnpm generate`) and as a native cross-platform desktop application (`pnpm tauri:dev` / `pnpm tauri:build`).

---

## Key Features

- **Tri-Mode Semantic Design System:** Switch live between **Light**, **Mirage**, and **Dark** appearances, **6 Ayu accent roles** (`amber`, `blue`, `purple`, `green`, `cyan`, `red`), **5 corner radii** (`none`, `small`, `medium`, `large`, `full`), **5 scaling factors** (`90%`–`110%`), and **Solid / Translucent** frosted-glass surfaces.
- **38+ Custom Accessible Primitives:** Built from scratch with keyboard roving focus, ARIA semantics, and smooth GPU-friendly motion — including `Button`, `IconButton`, `Badge`, `Alert`, `Callout`, `Card`, `Avatar`, `AvatarGroup`, `Input`, `PasswordField`, `OtpField`, `Select` (custom + native), `Checkbox` (`classic`/`surface`/`soft` + indeterminate), `RadioGroup` (`classic`/`surface`/`soft`), `Switch`, `Slider` (single + dual-thumb), `ToggleGroup` (4 variants + sliding highlight), `Toolbar`, `Tabs` (lazy + sliding underline), `Accordion`, `Collapsible`, `DropdownMenu`, `ContextMenu`, `Menubar`, `NavigationMenu`, `Popover`, `Tooltip`, `HoverCard`, `Dialog` (modal, alert, drawer), `Progress`, `Spinner`, `Skeleton`, `ScrollArea`, `Separator`, `AspectRatio`, `Table` (selectable, standard, striped), `DataList` (sizes `1`/`2`/`3`), `Code`, `Kbd`, and `ToastViewport`.
- **Iconify Explorer (`@nuxt/icon`):** Dedicated **Icons** tab showcasing 12 curated open-source Iconify sets with 5-icon previews, live set browsing & search, offline fallbacks, and one-click snippet copy.
- **Auto-Generated Bundle & Architecture Telemetry:** Dedicated **Bundle & Files** tab populated automatically on build (`scripts/generate-bundle-report.mjs`) showing raw/gzip/brotli chunk sizes, lazy-split savings, Tauri release artifacts, and an indexed key-files explorer.
- **Unified Web + Tauri v2 Desktop Shell:** `useTauriRuntime()` bridges native Rust IPC commands (`get_system_info`, `sync_window_theme`) when running inside Tauri and degrades seamlessly in standard browsers.

---

## Prerequisites

- **Node.js** `22.22+` or `24.15+` (Nuxt 4.7 requirement; tested on Node 24)
- **pnpm** `10+` (`corepack enable` or standalone `pnpm`)
- **Rust & Cargo** (`1.80+`, only required for `pnpm tauri:dev` / `pnpm tauri:build`)
- On Windows, Visual Studio C++ Build Tools & WebView2 (bundled on Windows 10/11)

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

### Production & Desktop Builds

```bash
# Build static Web SPA (.output/public with /ayu-radix/ base path) and regenerate bundle-report.json
pnpm generate

# Stage ONLY the standalone design system npm package (@<owner>/ayu-radix) into .pkg/ayu-radix
pnpm build:pkg

# Regenerate bundle & key-file telemetry on demand
pnpm report:bundle

# Launch native Tauri v2 desktop window in dev mode
pnpm tauri:dev

# Package optimized native desktop executable & installers (MSI / NSIS on Windows, base path `/`)
pnpm tauri:build
```

### Publishing & Deployment (GitHub Actions)

- **CI Merge Gate** (`.github/workflows/ci.yml`): Runs Vitest unit/contract tests, `nuxt typecheck`, static web build + bundle summary, and Tauri v2 Rust `cargo check`.
- **Publish Design System Package** (`.github/workflows/publish-design-system.yml`): Triggered on GitHub Release publish or manual dispatch; packages **only** the design system (`css/`, `components/`, `composables/`, `design-system/`, `nuxt.mjs`, `index.ts`) and publishes `@<owner>/ayu-radix` to `https://npm.pkg.github.com`.
- **Deploy to GitHub Pages** (`.github/workflows/deploy-pages.yml`): Triggered on pushes to `main` or manual dispatch; deploys `.output/public` under base path `/ayu-radix/`.

---

## Project Structure

```text
ayu-radix-nuxt-tauri/
├── app/
│   ├── assets/css/          # Pure semantic token layers (tokens, theme, motion, base)
│   ├── components/
│   │   ├── ayu/             # 30+ reusable Ayu* primitives (auto-imported by Nuxt)
│   │   └── playground/      # Lazy-loaded playground tabs (Workspace, Gallery, Icons, Bundle, etc.)
│   ├── composables/         # useAyuTheme, useToast, useDismiss, useIndicator, rovingFocus, useTauriRuntime
│   ├── data/                # Iconify sets metadata & auto-generated bundle report schema
│   ├── design-system/       # Typed design token definitions
│   ├── pages/index.vue      # Main playground shell & Theme Customizer
│   └── public/              # Static media (ayu-landscape.jpg), favicon & bundle-report.json
├── docs/DESIGN_SYSTEM.md    # Full semantic token & component specification
├── scripts/                 # Auto-generated bundle & source telemetry generator
├── src-tauri/               # Tauri v2 Rust backend, capabilities & bundle config
├── tests/                   # Vitest + @vue/test-utils unit & contract suites
└── .github/workflows/       # CI merge gates (tests, typecheck, web build, Rust check)
```

---

## Using This as a Starter Template

1. Keep `app/assets/css/` and `app/components/ayu/` as your design system foundation.
2. Wrap your app in `<AyuTheme>` (see `app/app.vue`) and configure appearance, accent color, radius, scaling, and panel background via `useAyuTheme()`.
3. Replace or extend `app/pages/index.vue` with your own Nuxt pages while reusing any `<Ayu*>` component directly (Nuxt auto-imports them globally with the `Ayu` prefix).
4. Add native desktop Rust commands in `src-tauri/src/lib.rs` and expose safe browser fallbacks in `app/composables/useTauriRuntime.ts`.

---

## Documentation

- **Design System Spec:** [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
- **AI Agent Guidelines:** [AGENTS.md](AGENTS.md)
- **Code Review & Risk Rubric:** [REVIEW.md](REVIEW.md)
