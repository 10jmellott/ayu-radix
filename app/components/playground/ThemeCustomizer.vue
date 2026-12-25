<script setup lang="ts">
import type { AyuLayoutVariant } from '~/components/ayu/Layout.vue'
import type { SelectOption } from '~/components/ayu/Select.vue'
import {
  AYU_ACCENTS,
  AYU_APPEARANCES,
  AYU_PANEL_BACKGROUNDS,
  AYU_RADII,
  DEFAULT_THEME_CONFIG,
  type AyuAccentColor,
  type AyuAppearance,
  type AyuPanelBackground,
  type AyuRadius,
  type AyuScaling,
} from '~/design-system/tokens'
import { useAyuTheme } from '~/composables/useAyuTheme'

type PageLayoutId = AyuLayoutVariant | 'desktop'

defineProps<{
  layoutOptions: SelectOption[]
  pageLayout: PageLayoutId
  floatingMenus: boolean
}>()

const emit = defineEmits<{
  'update:pageLayout': [value: PageLayoutId]
  'update:floatingMenus': [value: boolean]
  reset: []
}>()

const {
  appearance,
  accentColor,
  radius,
  scaling,
  panelBackground,
} = useAyuTheme()

const modeOptions = AYU_APPEARANCES.map((m) => ({
  value: m.id,
  label: m.label,
  icon: m.icon,
}))

const radiusOptions = AYU_RADII.map((r) => ({
  value: r.id,
  label: r.label,
}))

// The site offers fewer steps than the package's AyuScaling accepts
const SITE_SCALINGS: readonly AyuScaling[] = ['90%', '100%', '110%']

const scalingOptions = SITE_SCALINGS.map((s) => ({
  value: s,
  label: s,
}))

// A saved 95% or 105% has no button here, so fall back to the default
if (!SITE_SCALINGS.includes(scaling.value)) {
  scaling.value = DEFAULT_THEME_CONFIG.scaling
}

const panelBgOptions = AYU_PANEL_BACKGROUNDS.map((p) => ({
  value: p.id,
  label: p.label,
}))

const menuStyleOptions = [
  { value: 'docked', label: 'Docked' },
  { value: 'floating', label: 'Floating' },
]
</script>

<template>
  <div class="customizer-stack">
    <div class="customizer-group">
      <AyuText variant="label-sm" tone="muted">THEME</AyuText>
      <AyuToggleGroup
        :model-value="appearance"
        :options="modeOptions"
        size="sm"
        aria-label="Color palette mode"
        @update:model-value="appearance = $event as AyuAppearance"
      />
    </div>

    <div class="customizer-group">
      <AyuText variant="label-sm" tone="muted">ACCENT COLOR</AyuText>
      <div class="accent-grid" role="group" aria-label="Accent color">
        <button
          v-for="acc in AYU_ACCENTS"
          :key="acc.id"
          type="button"
          class="accent-chip"
          :aria-pressed="accentColor === acc.id"
          @click="accentColor = acc.id as AyuAccentColor"
        >
          <span class="accent-dot" :style="{ backgroundColor: `var(${acc.cssVar})` }" />
          <span class="ayu-text-label-sm">{{ acc.label }}</span>
        </button>
      </div>
    </div>

    <div class="customizer-group customizer-group--stretch">
      <AyuSelect
        :model-value="radius"
        :options="radiusOptions"
        label="Radius"
        @update:model-value="radius = $event as AyuRadius"
      />
    </div>

    <div class="customizer-group">
      <AyuText variant="label-sm" tone="muted">SCALING</AyuText>
      <AyuToggleGroup
        :model-value="scaling"
        :options="scalingOptions"
        size="sm"
        aria-label="UI scaling"
        @update:model-value="scaling = $event as AyuScaling"
      />
    </div>

    <div class="customizer-group">
      <AyuText variant="label-sm" tone="muted">PANEL BACKGROUND</AyuText>
      <AyuToggleGroup
        :model-value="panelBackground"
        :options="panelBgOptions"
        size="sm"
        aria-label="Panel background"
        @update:model-value="panelBackground = $event as AyuPanelBackground"
      />
    </div>

    <div class="customizer-group customizer-group--stretch">
      <AyuSelect
        :model-value="pageLayout"
        :options="layoutOptions"
        label="Page layout"
        @update:model-value="emit('update:pageLayout', $event as PageLayoutId)"
      />
    </div>

    <div class="customizer-group">
      <AyuText variant="label-sm" tone="muted">MENU STYLE</AyuText>
      <AyuToggleGroup
        :model-value="floatingMenus ? 'floating' : 'docked'"
        :options="menuStyleOptions"
        size="sm"
        aria-label="Menu style"
        @update:model-value="emit('update:floatingMenus', $event === 'floating')"
      />
    </div>

    <AyuSeparator />

    <AyuButton variant="ghost" size="sm" block @click="emit('reset')">
      <AyuIcon name="rotateCcw" size="sm" />
      <span>Reset defaults</span>
    </AyuButton>
  </div>
</template>

<style scoped>
.customizer-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  width: 100%;
  min-width: 0;
}

.customizer-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  min-width: 0;
}

.customizer-group--stretch {
  align-items: stretch;
}

.customizer-group :deep(.ayu-toggle-group) {
  gap: var(--space-0-5);
}

.customizer-group :deep(.ayu-toggle-btn) {
  padding-inline: var(--space-2);
  gap: var(--space-1);
}

.accent-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-1);
}

.accent-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--surface-panel-bg);
  color: var(--text-primary);
  cursor: pointer;
  min-width: 0;
  transition: background-color var(--duration-hover) var(--ease-out-expo), border-color var(--duration-hover) var(--ease-out-expo);
}

@media (hover: hover) {
  .accent-chip:hover {
    background-color: var(--bg-hover);
    color: var(--text-strong);
  }
}

.accent-chip[aria-pressed='true'] {
  border-color: var(--accent-primary);
  background-color: var(--accent-primary-soft);
  color: var(--text-strong);
}

.accent-dot {
  width: calc(10px * var(--ayu-scaling));
  height: calc(10px * var(--ayu-scaling));
  border-radius: var(--radius-full);
  flex-shrink: 0;
}
</style>
