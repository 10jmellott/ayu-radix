# AGENTS.md

Operational guide for autonomous coding agents working in this repository. For human onboarding, setup commands, and high-level feature overview, see `README.md`.

---

## 1. Hard Architectural Invariants

Violating any of these will fail automated tests (`tests/design-system.spec.ts`) or break cross-theme legibility:

1. **Zero Radix NPM Packages:** Never add `@radix-ui/*`, `radix-vue`, or `reka-ui` to `package.json`. Use Radix UI docs/GitHub strictly as a behavioral and visual reference; implement all primitives natively in `app/components/ayu/`.
2. **Zero Hardcoded Hex Colors in Vue Files:** Never write `#RGB`, `#RRGGBB`, or `#RRGGBBAA` inside any `.vue` file (`<style>` or inline template bindings). All raw Ayu palette hex values live **exclusively** in `app/assets/css/theme.css`.
3. **Pure Semantic Tokens Everywhere:** Components must consume semantic variables (`--bg-*`, `--surface-*`, `--text-*`, `--border-*`, `--accent-*`, `--status-*`, `--space-*`, `--radius-*`, `--text-*`, `--duration-*`, `--ease-*`) rather than raw palette names or hardcoded pixel dimensions.
4. **Always Prefer `pnpm`:** Never run `npm install` or `yarn` or commit `package-lock.json`.

---

## 2. Semantic Token Architecture

- **`app/assets/css/theme.css`** — Defines all color tokens per `[data-theme="light" | "mirage" | "dark"]`, accent remaps per `[data-accent="..."]`, and glass tokens per `[data-panel-bg="solid" | "translucent"]`:
  - **Accent Text (`--accent-text`):** Use for colored text and Soft control dots (e.g. active tab labels, Soft Radio/Checkbox indicators). Unlike `--accent-primary`, `--accent-text` is contrast-tuned for readability on light surfaces.
  - **Fixed Swatches (`--swatch-*`):** Use ONLY for palette/accent picker dots so they never change color when `[data-accent]` overrides `--accent-primary`.
  - **Controls & Overlays:** Use `--border-control` (not `--border-default`) for interactive form control outlines (`Checkbox`, `Radio`, `Switch`), `--bg-overlay` for floating menus/popovers/hover cards, `--radio-dot-white` for `Classic`/`Surface` radio dots across all 3 themes, and `--backdrop-blur-glass` for frosted elements.
- **`app/assets/css/tokens.css`** — Defines dynamically scaled spacing (`--space-1`..`--space-9`) and 9-step typography multiplied by `--ayu-scaling`, plus contextual & concentric radii:
  - `--radius-tab`: capped at `8px` in `radius="full"` (tabs must never become 9999px arches).
  - `--radius-menu-item`: concentric with `--radius-panel`, capped at `8px` in `radius="full"`.
  - `--radius-toggle-group` / `--radius-toggle-item`: optically concentric (`outer = inner + 3px` padding).
  - `--radius-checkbox`: stays distinct from circular `Radio` even in `radius="full"`.
- **`app/assets/css/base.css`** — Keeps `html { scrollbar-gutter: stable; overflow-y: scroll; }` to eliminate horizontal page shift between tall and short tabs.
- **`app/assets/css/primitives/*.css`** — Shared component primitives reused by 2+ components, split per family and imported from each component's `<script>` (e.g. `import '~/assets/css/primitives/field.css'`) — never registered globally — so consumers only ship the families of components they render. Reuse these before writing new rules:
  - `intent.css`: `.ayu-intent-<tone>` sets `--tone` / `--tone-on` / `--tone-soft` (Badge, Callout, Avatar, Alert, Progress, Toast). `Text.vue` owns the unrelated scoped `.ayu-tone-*` colour classes.
  - `control.css`: `.ayu-control` + `--<surface|classic|soft>` + `--checked` (Checkbox box, Radio circle).
  - `field.css`: `.ayu-field-control` (Input, OTP slots, Select); error inputs opt out of hover via `[aria-invalid='true']`.
  - `overlay.css`: `.ayu-overlay` / `.ayu-overlay--menu` / `.ayu-menu-item` / `.ayu-trigger` (popovers, hover cards, menus, listboxes). `bar.css`: `.ayu-bar` / `.ayu-bar__trigger` (Menubar, NavigationMenu). `ghost-button.css`: `.ayu-ghost-btn` (close / dismiss / reveal buttons).
  - `button.css`: `.ayu-btn-base` + `.ayu-variant-<solid|soft|surface|outline|ghost|destructive>` (Button aliases `primary`/`secondary` in CSS; IconButton).
  - Only extract a family when 2+ components share it, and keep families small: gzip already collapses duplicated text inside one bundle, so a primitive pays off in shipped bytes only when several of its users are rendered together.
  - Keep test-pinned component classes (e.g. `ayu-checkbox--surface`, `ayu-icon-btn--solid`) alongside the shared ones. Shared rules are global (0,1,0)–(0,3,0) specificity while scoped rules gain an attribute selector, so a component that must outrank a shared state (e.g. `Input`'s `:focus` over its variant borders) re-asserts it in scoped CSS.

---

## 3. Component & Performance Conventions

- **Auto-Import Naming:** Files in `app/components/ayu/<Name>.vue` auto-import as `<Ayu<Name>>`; files in `app/components/playground/<Name>.vue` auto-import as `<Name>` or `<Lazy<Name>>`.
- **Zero Layout Shift Controls:**
  - `Checkbox.vue` must preserve constant `2px` `border-box` dimensions (`border-color: transparent` when checked) and keep its checkmark indicator mounted (`opacity`/`scale` transition) so selectable `Table` rows never shift height (`deltaHeight === 0`).
  - `Tabs.vue` keeps constant `font-weight: var(--font-weight-semibold)` across active & inactive tabs (`deltaWidth === 0`) and animates `.ayu-tablist__indicator` via `useIndicator` (`offsetLeft`/`offsetWidth` + `ResizeObserver`).
- **Smooth CSS Transitions:**
  - Never snap `background-image` directly on `Classic` controls (`Checkbox`, `Radio`); render the bevel gradient on a `::before` pseudo-element transitioning `opacity: 0 → 1` so `background-color` glides smoothly underneath.
  - Use CSS Grid `grid-template-rows: 0fr → 1fr` for height-animated disclosures (`Accordion`, `Collapsible`).
  - Elevate `.ayu-card:hover, .ayu-card:focus-within { z-index: 15; }` so popovers, hover cards, and dropdowns inside cards never paint underneath sibling cards.
- **Lazy Code-Splitting:** Keep top-level playground tabs wrapped in `<AyuTabs lazy>` with `<Lazy*>` components in `app/pages/index.vue` so non-active tabs (`ComponentGalleryPanel`, `IconsGalleryPanel`, `PaletteScalePanel`, `BundleReportPanel`) remain deferred async chunks.
- **Public Dir:** `dir.public` is pinned to `app/public` in `nuxt.config.ts` (Nuxt 4 defaults to root `public/`). Keep static assets there.
- **Base Path & Public Assets:** Default `app.baseURL` in `nuxt.config.ts` is `/ayu-radix/` (for GitHub Pages), overridden to `/` in Tauri production builds via `pnpm generate:tauri`. Always resolve `app/public/` files through `useAssetUrl(...)` — never hardcode root-relative `/images/...` or `/bundle-report.json` paths.
- **Design System Package Isolation:** `scripts/build-design-system-pkg.mjs` stages **only** `app/assets/css/`, `app/design-system/tokens.ts`, `app/composables/{useAyuTheme,useToast,useDismiss,useIndicator,rovingFocus}.ts`, and `app/components/ayu/*.vue` into `.pkg/ayu-radix/` (rewriting `~/` aliases to relative imports). Keep `app/components/ayu/` free of imports from `playground/`, `useTauriRuntime`, or `useAssetUrl` so the published `@<owner>/ayu-radix` package stays 100% standalone. The build fails if any relative import in the staged components/composables doesn't resolve, so add new shared composables to `dsComposables` in that script.
- **Shared Behaviour Composables:** Use `useDismiss` (outside-click/Escape), `useIndicator` (sliding indicator) and `rovingFocus` (arrow-key focus) instead of hand-rolling document listeners, `ResizeObserver` measurement, or per-item template ref arrays.
- **Static SPA & `@nuxt/icon` Compatibility:**
  - This project uses `ssr: false` for Tauri + static web parity and `@nuxt/icon` (`2.x` for Nuxt 4).
  - Keep `icon: { provider: 'iconify', mode: 'svg', serverBundle: 'remote' }` and the `nitro:config` virtual `#nuxt-icon-server-bundle` stub in `nuxt.config.ts`. Removing that stub causes Node 24 on Windows to fail `nuxt generate` with `createRequire('file:///_entry.js')`.
  - `AyuIcon.vue` renders built-in offline SVG paths for short names and safely resolves `@nuxt/icon`'s `<Icon>` when `name.includes(':')` (falling back cleanly in Vitest without Nuxt runtime).
- **Tauri IPC Safety:** Always guard `@tauri-apps/api/*` calls behind runtime detection (`'__TAURI_INTERNALS__' in window`) and dynamic `import(...)` inside `useTauriRuntime.ts` so the web build never crashes or eagerly pulls desktop modules.

---

## 4. Auto-Generated Artifacts & Scripts

- `scripts/generate-bundle-report.mjs` writes:
  - `app/public/bundle-report.json` (and `.output/public/bundle-report.json` if built)
  - `app/data/bundleReport.generated.ts` (TypeScript interfaces + tiny empty fallback — do NOT inline full JSON into JS chunks)
- Never hand-edit `bundle-report.json` or `bundleReport.generated.ts`; run `pnpm generate` (or `pnpm report:bundle`) after adding/removing files or optimizing assets.

---

## 5. Required Verification Before Completing Changes

Run and confirm all gates pass before reporting completion:

1. `pnpm test` — Vitest unit, interaction, and architectural contract suites (checks zero hex literals, zero Radix npm packages, token integrity, and component behavior).
2. `pnpm typecheck` — Strict Nuxt/Vue TypeScript check (`0` errors). Nuxt 4 uses project references (`tsconfig.json` → `.nuxt/tsconfig.{app,server,shared,node}.json`); `tests/` is added to the app project and `vitest.config.ts` to the node project via `typescript.tsConfig` / `typescript.nodeTsConfig` in `nuxt.config.ts`. `src-tauri` is outside every project.
3. `pnpm generate` — Confirms static SPA generation and refreshes `bundle-report.json` cleanly.
4. For visual/UI changes: verify live on `http://localhost:3456/ayu-radix/` across **Light**, **Mirage**, and **Dark** themes (check contrast, hover/focus states, zero console errors, zero layout jumps).
5. For `src-tauri/` edits: run `cargo check --manifest-path src-tauri/Cargo.toml`.
