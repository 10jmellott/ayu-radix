# REVIEW.md

Code review protocol for reviewing agents evaluating pull requests and diffs in **Ayu Radix (Nuxt 4 + Tauri v2)** for **risk, regressions, and architectural impact**.

---

## 1. Risk & Blast-Radius Classification

Classify every change by its highest-risk touched surface before reviewing details:

| Risk Tier | Touched Paths | Primary Failure Modes |
| :--- | :--- | :--- |
| **Critical** | `package.json`, `pnpm-lock.yaml`, `nuxt.config.ts`, `src-tauri/capabilities/*`, `src-tauri/tauri.conf.json`, `src-tauri/src/*` | Forbidden Radix dependency introduced; `nuxt generate` / Nitro prerender broken on Windows/Node 24; overly broad Tauri desktop permissions; broken Web SPA fallback; bundle bloat. |
| **High** | `app/assets/css/theme.css`, `app/assets/css/tokens.css`, `app/assets/css/base.css`, `app/components/ayu/*` | Contrast failure in Light, Mirage, or Dark mode; broken `--accent-text` or `--border-control` legibility; layout shift (tab switch, table row selection, checkbox toggle); broken keyboard/ARIA accessibility; stacking/z-index clipping on overlays. |
| **Medium** | `app/pages/index.vue`, `app/composables/*`, `scripts/generate-bundle-report.mjs`, `app/components/playground/*` | Eager import defeating lazy tab code-splitting; stale/broken `bundle-report.json` schema; runtime fetch errors; missing offline fallback in Icons Explorer. |
| **Low** | `docs/*`, `README.md`, `tests/*` | Outdated instructions, weakened test assertions, or unverified test skips. |

---

## 2. Merge-Blocking Checklist (Must Pass)

Reject / request changes if **any** item below fails:

### A. Dependency & Bundle Hygiene
- [ ] **No Radix packages:** Diff does not add `@radix-ui/*`, `radix-vue`, or `reka-ui`.
- [ ] **Bundle impact:** No large unoptimized raster images (>150 KB) added to `app/public/`; lazy playground tabs in `app/pages/index.vue` remain `<Lazy*>` inside `<AyuTabs lazy>`; generated report data is not inlined into JS chunks.
- [ ] **Package manager:** Uses `pnpm` only; lockfile is consistent.

### B. Semantic Tokens & Tri-Mode Contrast
- [ ] **Zero hardcoded colors in `.vue` files:** No `#hex` literals in `<style>` or inline styles; all colors resolve through semantic CSS variables.
- [ ] **Tri-mode legibility:** Text, borders, badges, focus rings, and form controls remain legible across **Light**, **Mirage**, and **Dark** themes AND across all 6 `[data-accent]` overrides.
- [ ] **Concentric & contextual radii:** `data-radius="full"` does not break tabs (`--radius-tab`), dropdown/menu items (`--radius-menu-item`), checkboxes (`--radius-checkbox`), or toggle groups (`--radius-toggle-group` / `--radius-toggle-item`).

### C. Interaction, Layout Stability & Accessibility
- [ ] **Zero layout jitter:** Switching tabs, toggling selectable table rows, toggling checkboxes/radios, or showing loading overlays inside buttons does not shift element width or height.
- [ ] **WAI-ARIA & keyboard navigation:** Interactive primitives preserve required `role`, `aria-selected`, `aria-checked` (including `mixed`), `aria-expanded`, `aria-pressed`, `aria-invalid`, Escape dismissal, focus restoration (`Dialog`), and roving arrow-key navigation (`Tabs`, `RadioGroup`, `ToggleGroup`, `Toolbar`, `Accordion`, `Menubar`, `Select`).
- [ ] **Reduced motion:** New animations honor `prefers-reduced-motion: reduce` and animate GPU-friendly properties (`transform`, `opacity`, semantic colors).

### D. Web / Tauri Parity & Security
- [ ] **Web fallback safety:** Any Tauri IPC invocation is gated behind runtime detection and dynamic import so standard browser builds never throw.
- [ ] **Least-privilege capabilities:** Changes to `src-tauri/capabilities/*.json` grant only the minimum permissions required; no wildcard filesystem/shell permissions without explicit justification.
- [ ] **No unsafe HTML injection:** Avoid `v-html` with untrusted/user-supplied strings (only static compile-time icon paths in `AyuIcon.vue` are permitted).

### E. CI & Verification Gates
- [ ] `pnpm test` passes with zero skipped or weakened contract assertions.
- [ ] `pnpm typecheck` exits `0`.
- [ ] `pnpm generate` succeeds (including `scripts/generate-bundle-report.mjs`).
- [ ] If `src-tauri/` changed: `cargo check --manifest-path src-tauri/Cargo.toml` succeeds.

---

## 3. Required Review Output Format

Reviewing agents must report findings concisely in this structure:

```markdown
## Review Verdict: APPROVE | REQUEST_CHANGES
**Overall Risk:** Critical | High | Medium | Low
**Blast Radius:** <affected areas / themes / build targets>

### Blocking Issues
- `[file:line]` <concrete issue, impact, and minimal fix> (or "None")

### Non-Blocking Suggestions
- `[file:line]` <optional maintainability/perf improvement> (or "None")

### Bundle & Test Impact
- Tests: <pass/fail count>
- Typecheck & Build: <pass/fail + initial/total gzip delta if applicable>
- Visual/Theme Risk: <themes/modes verified or requiring visual check>
```
