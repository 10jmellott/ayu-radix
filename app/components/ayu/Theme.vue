<script setup lang="ts">
import { computed } from 'vue'
import type {
  AyuAccentColor,
  AyuAppearance,
  AyuPanelBackground,
  AyuRadius,
  AyuScaling,
} from '~/design-system/tokens'

const props = withDefaults(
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

const attrs = computed(() => ({
  'data-theme': props.appearance,
  'data-accent': props.accentColor,
  'data-radius': props.radius,
  'data-scaling': props.scaling,
  'data-panel-bg': props.panelBackground,
}))
</script>

<template>
  <div
    class="ayu-theme-root"
    :class="{ 'ayu-theme-has-bg': hasBackground }"
    v-bind="attrs"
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
