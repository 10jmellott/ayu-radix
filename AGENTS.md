# AGENTS.md

Operational rules for coding agents. Setup: `README.md`. Review criteria: `REVIEW.md`.

## Invariants
Enforced by `tests/design-system.spec.ts`:
- **No Radix packages:** Never add `@radix-ui/*`, `radix-vue`, or `reka-ui`.
- **No hex literals in `.vue` files:** All raw hex values live in `app/assets/css/theme.css`.
- **Semantic tokens only** (`--bg-*`, `--surface-*`, `--text-*`, `--border-*`, `--accent-*`, `--status-*`, `--space-*`, `--radius-*`, `--duration-*`, `--ease-*`).
- **`pnpm` only:** Never use `npm install`/`yarn` or commit `package-lock.json`.
- **Touch hover & iOS floor:** Gate decorative `:hover` with `@media (hover: hover)` (and ignore `pointerType === 'touch'`). Text fields use `--field-font-size-min`.
- **Playground coverage:** Every `Ayu*` primitive (except `ToastViewport`) must be used in `PlaygroundPanel.vue`, except page-level layout shells and `BottomNav` which are covered in `LayoutsPanel.vue`.

## Non-Obvious Traps
- **Color tokens (`app/assets/css/theme.css`):**
  - `--accent-text` for colored text and Soft control dots (contrast-tuned for Light).
  - `--accent-{secondary,tertiary}-text` and `--status-*-text` on `*-soft` backgrounds (never `--text-strong`/`--text-primary`).
  - `--swatch-*` for palette/accent pickers only (unaffected by `[data-accent]`).
  - `--text-tab-inactive`: keep Light at 90% opacity (4.5:1 contrast).
  - `--border-control` for form outlines (`Switch` is borderless) and `Tabs` underline; `--bg-overlay` for floating panels; `--radio-dot-white` for `Surface` radio dots.
- **Radii (`app/assets/css/tokens.css`):** `--radius-tab` and `--radius-menu-item` cap at `8px` in `radius="full"`; `--radius-toggle-group` = `--radius-toggle-item` + `3px`; `--radius-checkbox` stays distinct from circular `Radio`.
- **Shared chrome & composables:** Reuse classes in `app/assets/css/base.css` and helpers in `app/composables/` (`useOverlayPlacement`, `useDismiss`, `useModal`, `useRovingFocus`, `useSlidingIndicator`, `sizeAliasClasses`, `hasSlotContent`) instead of reimplementing them.
- **Defaults & layout:** Default `variant: 'soft'` (`Input`: `'surface'`; no `classic`). Keep zero layout shift on `Checkbox`/`Tabs`, CSS Grid `0fr → 1fr` disclosures, and `.ayu-card:hover, .ayu-card:focus-within { z-index: 15; }`.
- **Playground & Gallery:** Keep top-level tabs inside `<AyuTabs lazy>` with `<Lazy*>` in `app/pages/index.vue`. Gallery cards use `<GalleryCard>` (no resting `transform`), `<GalleryCardHead>` with `variations` (no status badges), and `code` from `app/data/gallerySnippets.ts`.
- **Assets & SPA:** `dir.public` is `app/public`, default `app.baseURL` is `/ayu-radix/` (`NUXT_APP_BASE_URL` overrides), `ssr: false`. Resolve public files with `useAssetUrl(...)`.
- **Package isolation:** `scripts/build-design-system-pkg.mjs` stages only `app/assets/css/`, `app/design-system/tokens.ts`, `dsComposables`, and `app/components/ayu/*.vue`. Don't import `playground/` or `useAssetUrl` inside `app/components/ayu/`; register new shared composables in `dsComposables`.
- **Icons & scope:** Built-in icon names only (no `@nuxt/icon`). Web & npm package only — no native/desktop-shell code.
- **Generated files:** Never hand-edit `app/public/bundle-report.json` or `app/data/bundleReport.generated.ts`; run `pnpm generate` (or `pnpm report:bundle`).

## Verification
1. `pnpm test`
2. `pnpm typecheck`
3. `pnpm generate`
4. UI changes: inspect `http://localhost:3456/ayu-radix/` in **Light**, **Mirage**, and **Dark**.
