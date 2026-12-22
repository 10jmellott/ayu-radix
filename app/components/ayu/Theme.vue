<script setup lang="ts">
import type {
  AyuAccentColor,
  AyuAppearance,
  AyuPanelBackground,
  AyuRadius,
  AyuScaling,
} from '~/design-system/tokens'

withDefaults(
  defineProps<{
    appearance?: AyuAppearance
    accentColor?: AyuAccentColor
    radius?: AyuRadius
    scaling?: AyuScaling
    panelBackground?: AyuPanelBackground
    hasBackground?: boolean
  }>(),
  {
    appearance: undefined,
    accentColor: undefined,
    radius: undefined,
    scaling: undefined,
    panelBackground: undefined,
    hasBackground: true,
  }
)
</script>

<template>
  <div
    class="ayu-theme-root"
    :class="{ 'ayu-theme-has-bg': hasBackground }"
    :data-theme="appearance"
    :data-accent="accentColor"
    :data-radius="radius"
    :data-scaling="scaling"
    :data-panel-bg="panelBackground"
  >
    <slot />
  </div>
</template>

<style scoped>
.ayu-theme-root {
  color: var(--text-primary);
  font-family: var(--font-body);
  font-size: var(--text-body-md);
  line-height: var(--text-body-md-lh);
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    color var(--duration-theme-switch) var(--ease-out-expo);
}

.ayu-theme-has-bg {
  background-color: var(--bg-canvas);
  min-height: 100vh;
}
</style>
