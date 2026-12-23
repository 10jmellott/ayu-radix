# Ayu Radix Design System

Raw hex values live exclusively in `app/assets/css/theme.css`. All components consume semantic tokens (`--bg-*`, `--surface-*`, `--text-*`, `--border-*`, `--accent-*`, `--status-*`, `--space-*`, `--radius-*`, `--duration-*`, `--ease-*`) and scale via `--ayu-scaling`.

## `<AyuTheme>` Attributes

| Attribute | Values | Default |
| :--- | :--- | :--- |
| `data-theme` | `light` \| `mirage` \| `dark` | `light` |
| `data-accent` | `amber` \| `blue` \| `purple` \| `green` \| `cyan` \| `red` | `amber` |
| `data-radius` | `none` \| `small` \| `medium` \| `large` \| `full` | `medium` |
| `data-scaling` | `90%` \| `95%` \| `100%` \| `105%` \| `110%` | `100%` |
| `data-panel-bg` | `solid` \| `translucent` | `solid` |

## Custom Icons

Built-in icon names render natively. Provide a component taking a `name` prop via `ayuIconRenderer` for others:

```ts
import { ayuIconRenderer } from '@<owner>/ayu-radix'

app.provide(ayuIconRenderer, MyIcon) // or nuxtApp.vueApp.provide(...) in a Nuxt plugin
```

Names containing `:` also fall back to a global `<Icon>` (e.g. `@nuxt/icon`); unknown names render `layers` and warn in dev.
