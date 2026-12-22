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
  - **Soft-Tone Text (`--accent-secondary-text`, `--accent-tertiary-text`, `--status-{success,warning,error,info}-text`):** Any text, icon, or label sitting on a `*-soft` background must use the matching tone text token (or `--accent-text` for the primary accent) — never `--text-strong`/`--text-primary`. These resolve to the readable `--text-accent-*` hue per theme (darker in Light, the raw solid hue in Mirage/Dark).
  - **Fixed Swatches (`--swatch-*`):** Use ONLY for palette/accent picker dots so they never change color when `[data-accent]` overrides `--accent-primary`.
  - **Unselected Tabs (`--text-tab-inactive`):** `--text-primary` with per-theme transparency. Light stays at 90% because anything lower drops below 4.5:1.
  - **Controls & Overlays:** Use `--border-control` (not `--border-default`) for interactive form control outlines (`Checkbox`, `Radio`; `Switch` has no outline) and the `Tabs` underline, `--bg-overlay` for floating menus/popovers/hover cards, `--radio-dot-white` for `Surface` radio dots across all 3 themes, and `--backdrop-blur-glass` for frosted elements.
- **`app/assets/css/tokens.css`** — Defines dynamically scaled spacing (`--space-1`..`--space-9`) and 9-step typography multiplied by `--ayu-scaling`, plus contextual & concentric radii:
  - `--radius-tab`: capped at `8px` in `radius="full"` (tabs must never become 9999px arches).
  - `--radius-menu-item`: concentric with `--radius-panel`, capped at `8px` in `radius="full"`.
  - `--radius-toggle-group` / `--radius-toggle-item`: optically concentric (`outer = inner + 3px` padding).
  - `--radius-checkbox`: stays distinct from circular `Radio` even in `radius="full"`.
- **`app/assets/css/base.css`** — Keeps `html { scrollbar-gutter: stable; overflow-y: scroll; }` to eliminate horizontal page shift between tall and short tabs. Its **Shared Component Chrome** section holds the styles more than one component uses: `.ayu-action` (buttons), `.ayu-icon-action` (close/dismiss buttons), `.ayu-trigger` and `.ayu-bar-trigger` (menu triggers), `.ayu-overlay` / `.ayu-overlay--menu` / `.ayu-menu-item` (floating panels), `.ayu-field` / `.ayu-field-control` (inputs), `.ayu-choice` (checkbox and radio), `.ayu-disclosure` (animated height). Use these before writing the same rules in a component, and keep only what differs in its `<style scoped>`.

---

## 3. Component & Performance Conventions

- **Auto-Import Naming:** Files in `app/components/ayu/<Name>.vue` auto-import as `<Ayu<Name>>`; files in `app/components/playground/<Name>.vue` auto-import as `<Name>` or `<Lazy<Name>>`.
- **Variant Defaults:** Every component that offers a `soft` variant (`Button`, `IconButton`, `Badge`, `Callout`, `Checkbox`, `RadioGroup`, `ToggleGroup`) defaults to `variant: 'soft'`. `Input` is the exception and defaults to `variant: 'surface'`. There is no `classic` variant; don't reintroduce one.
- **Zero Layout Shift Controls:**
  - `Checkbox.vue` must preserve constant `2px` `border-box` dimensions (`border-color: transparent` when checked) and keep its checkmark indicator mounted (`opacity`/`scale` transition) so selectable `Table` rows never shift height (`deltaHeight === 0`).
  - `Tabs.vue` keeps constant `font-weight: var(--font-weight-semibold)` across active & inactive tabs (`deltaWidth === 0`) and animates `.ayu-tablist__indicator` via `offsetLeft`/`offsetWidth` + `ResizeObserver`.
  - The full-width Tabs underline is the `border-bottom` of `.ayu-tablist-track`, outside the scrolling tablist. The tablist overlaps it with matching bottom padding and negative margin, so keep all three at `--border-width-strong`.
- **Smooth CSS Transitions:**
  - Use CSS Grid `grid-template-rows: 0fr → 1fr` for height-animated disclosures (`Accordion`, `Collapsible`).
  - Elevate `.ayu-card:hover, .ayu-card:focus-within { z-index: 15; }` so popovers, hover cards, and dropdowns inside cards never paint underneath sibling cards.
- **Hover on Touch:** Touch browsers keep `:hover` applied after a tap, so every hover style goes inside `@media (hover: hover)`. The contract test lists the two exceptions, where `:hover` does more than decorate. In scripts, ignore enter events whose `pointerType` is `touch`.
- **Overlay Placement:** Position anchored panels (popovers, menus, submenus, hover cards) with `useOverlayPlacement`, which flips or shifts them to stay inside the viewport. Never pin one with a fixed `left`/`right` alone; it widens the page on phones.
- **Shared Behavior:** Use `useDismiss` for closing on an outside click or Escape (never add your own `document` listeners), `useModal` for modal panels (focus trap, scroll lock, focus return), `useRovingFocus` for arrow-key navigation and `v-for` element refs, `useSlidingIndicator` for highlights that slide between items, `sizeAliasClasses` for `1|2|3` / `sm|md|lg` sizes, and `hasSlotContent` to detect an empty slot.
- **Lazy Code-Splitting:** Keep top-level playground tabs wrapped in `<AyuTabs lazy>` with `<Lazy*>` components in `app/pages/index.vue` so non-active tabs (`ComponentGalleryPanel`, `TypographyPanel`, `PaletteScalePanel`, `BundleReportPanel`) remain deferred async chunks.
- **Playground Coverage:** `PlaygroundPanel.vue` is one working example that must use every `Ayu*` primitive. When you add a component, use it there too; `tests/design-system.spec.ts` fails if one is missing.
- **Gallery Cards:** Every card in `ComponentGalleryPanel.vue` uses `<GalleryCard>`, which flips between the demo and its code. Pass `code` from `app/data/gallerySnippets.ts`: a complete, copyable Vue file that uses the card's current variations. `tests/gallery-snippets.spec.ts` checks it against the real component props. A demo at rest must not get a `transform`, which would trap fixed-position menus inside the card.
- **Gallery Card Headers:** `<GalleryCard>` renders its header with `<GalleryCardHead>`. Pass `variations` for anything toggleable (variant, size, orientation) instead of rendering every option side by side: one renders as an inline toggle, two or more collapse into a popover. Don't put status badges in the header.
- **Public Dir:** `dir.public` is pinned to `app/public` in `nuxt.config.ts` (Nuxt 4 defaults to root `public/`). Keep static assets there.
- **Base Path & Public Assets:** Default `app.baseURL` in `nuxt.config.ts` is `/ayu-radix/` (for GitHub Pages), overridable with the `NUXT_APP_BASE_URL` environment variable. Always resolve `app/public/` files through `useAssetUrl(...)` — never hardcode root-relative `/images/...` or `/bundle-report.json` paths.
- **Design System Package Isolation:** `scripts/build-design-system-pkg.mjs` stages **only** `app/assets/css/`, `app/design-system/tokens.ts`, the composables listed in the script's `dsComposables`, and `app/components/ayu/*.vue` into `.pkg/ayu-radix/` (rewriting `~/` aliases to relative imports). Keep `app/components/ayu/` free of imports from `playground/` or `useAssetUrl` so the published `@<owner>/ayu-radix` package stays 100% standalone. Add any new composable a component imports to `dsComposables`; the script fails on an import it can't resolve.
- **Static SPA:** This project uses `ssr: false` for static web hosting.
- **No Icon Package Dependency:** `Icon.vue` renders built-in SVG paths first, then the component provided through `ayuIconRenderer`, then (for names containing `:`) a globally registered `<Icon>` such as `@nuxt/icon`'s. Unknown names show the `layers` icon and warn in development. Don't add `@nuxt/icon` or an icon set to this repo; components should only use built-in names.
- **Web & Package Only:** This repo ships a static web app and an npm package. Don't add native or desktop-shell code or dependencies; anything that wraps the app belongs in a separate project that consumes the package.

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
2. `pnpm typecheck` — Strict Nuxt/Vue TypeScript check (`0` errors). Nuxt 4 uses project references (`tsconfig.json` → `.nuxt/tsconfig.{app,server,shared,node}.json`); `tests/` is added to the app project and `vitest.config.ts` to the node project via `typescript.tsConfig` / `typescript.nodeTsConfig` in `nuxt.config.ts`.
3. `pnpm generate` — Confirms static SPA generation and refreshes `bundle-report.json` cleanly.
4. For visual/UI changes: verify live on `http://localhost:3456/ayu-radix/` across **Light**, **Mirage**, and **Dark** themes (check contrast, hover/focus states, zero console errors, zero layout jumps).
