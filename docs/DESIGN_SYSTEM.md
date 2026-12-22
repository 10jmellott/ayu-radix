# Ayu Radix Design System

**Ayu Radix** pairs the warm, eye-comfortable tri-mode palettes of **Ayu** (**Light**, **Mirage**, and **Dark**) with the structural rigor, composable primitives, dynamic theme provider, and WAI-ARIA accessibility guarantees of **Radix UI** — implemented natively in **Vue 3 / Nuxt 4** without pulling in any `@radix-ui/*` npm packages.

## 1. Semantic Token Architecture

Raw Ayu hex values exist **exclusively** inside `app/assets/css/theme.css` under `[data-theme="light"]`, `[data-theme="mirage"]`, and `[data-theme="dark"]`. Every UI component consumes only semantic CSS variables so legibility and WCAG contrast hold across all modes, accents, radii, and scaling factors.

### Theme Provider Attributes (`<AyuTheme>`)

| Attribute | Values | Default | Behavior |
| :--- | :--- | :--- | :--- |
| `data-theme` | `light` \| `mirage` \| `dark` | `light` | Switches all surface, text, border, status, syntax, VCS, and shadow tokens |
| `data-accent` | `amber` \| `blue` \| `purple` \| `green` \| `cyan` \| `red` | `amber` | Remaps `--accent-primary`, `--accent-primary-hover`, `--text-on-primary`, and `--row-selected` |
| `data-radius` | `none` \| `small` \| `medium` \| `large` \| `full` | `medium` | Sets contextual `--radius-control`, `--radius-panel`, `--radius-card`, `--radius-dialog`, `--radius-checkbox` |
| `data-scaling` | `90%` \| `95%` \| `100%` \| `105%` \| `110%` | `100%` | Scales `--ayu-scaling` dynamically across all 9 spacing and 9 typography steps |
| `data-panel-bg` | `solid` \| `translucent` | `solid` | Controls `--surface-card-bg`, `--surface-panel-bg`, and `--surface-backdrop-filter` |

### Surface Hierarchy
1. `--bg-panel`: Recessed sidebars, input insets, segmented tracks
2. `--bg-canvas`: Primary workspace canvas
3. `--bg-elevated`: Cards, dialogs, dropdowns, popovers, toolbars
4. `--bg-hover` / `--bg-active`: Interactive hover and pressed state fills

### Typography & Spacing
- **Fonts:** `Montserrat` for UI display/headlines/body/labels, `Fira Code` for code, shortcuts (`AyuKbd`), and technical identifiers.
- **9-Step Type Scale:** `--text-step-1` (`12px`) through `--text-step-9` (`60px`), scaled via `var(--ayu-scaling)` with responsive mobile adjustments below `768px`.
- **Text Field Floor:** `--field-font-size-min` is `16px` on touch devices (`pointer: coarse`) and `0px` elsewhere. Editable fields and selects set `font-size: max(var(--field-font-size-min), var(--text-*))` so iOS Safari doesn't zoom the page on focus, at any size or scaling factor. `--field-line-height-min` does the same for line height.
- **9-Step Spacing Scale:** `--space-1` (`4px`) through `--space-9` (`64px`), scaled via `var(--ayu-scaling)`.

### Motion Choreography
- `state-change`: `100ms cubic-bezier(0.16, 1, 0.3, 1)`
- `popover-enter`: `160ms cubic-bezier(0.16, 1, 0.3, 1)`
- `surface-enter`: `200ms cubic-bezier(0.16, 1, 0.3, 1)`
- `surface-exit`: `150ms cubic-bezier(0.3, 0, 1, 1)`
- `theme-switch`: `220ms cubic-bezier(0.16, 1, 0.3, 1)`
- Respects `prefers-reduced-motion: reduce` globally and supports runtime `--ayu-motion-scale`.

## 2. Component Inventory (38 Custom Radix-Inspired Primitives)

- **Theme & Layout:** `AyuTheme`, `AyuIcon`, `AyuBox`, `AyuFlex`, `AyuGrid`, `AyuContainer`, `AyuSeparator`, `AyuAspectRatio`, `AyuScrollArea`
- **Typography & Feedback:** `AyuText`, `AyuCode`, `AyuKbd`, `AyuBadge`, `AyuAlert`, `AyuProgress`, `AyuSpinner`, `AyuSkeleton`, `AyuToastViewport`
- **Actions & Forms:** `AyuButton`, `AyuInput`, `AyuPasswordField`, `AyuOtpField`, `AyuSelect`, `AyuCheckbox`, `AyuRadioGroup`, `AyuSwitch`, `AyuSlider`, `AyuToggleGroup`, `AyuToolbar`
- **Navigation & Overlays:** `AyuTabs`, `AyuAccordion`, `AyuCollapsible`, `AyuDropdownMenu`, `AyuContextMenu`, `AyuMenubar`, `AyuNavigationMenu`, `AyuPopover`, `AyuTooltip`, `AyuHoverCard`, `AyuDialog` (Modal, Alert Dialog & Drawer modes)
- **Data & Identity:** `AyuCard`, `AyuAvatar`, `AyuTable`, `AyuDataList`

## 3. Icons

`AyuIcon`, and every `icon` prop, accepts the built-in names (`search`, `check`, `close`, ...). To use another icon library, provide one component that takes a `name` prop. It handles every name that isn't built in:

```ts
import { ayuIconRenderer } from '@<owner>/ayu-radix'

// Vue
app.provide(ayuIconRenderer, MyIcon)

// Nuxt plugin
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.provide(ayuIconRenderer, MyIcon)
})
```

- **Iconify names:** with `@nuxt/icon` installed, names such as `lucide:rocket` work without a renderer.
- **Unknown names:** these show the `layers` icon and log a warning in development.
