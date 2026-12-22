<script setup lang="ts">
import { computed } from 'vue'
import { sizeAliasClasses, type AyuSizeAlias } from '~/composables/sizeAliases'
import { hasSlotContent } from '~/composables/slotContent'

defineOptions({
  // Lets the template render itself; an explicit name wins over any component the app registers
  name: 'AyuSpinner',
  inheritAttrs: false,
})

export type AyuSpinnerSize = AyuSizeAlias

const props = withDefaults(
  defineProps<{
    size?: AyuSpinnerSize
    loading?: boolean
    label?: string
  }>(),
  {
    size: '2',
    loading: true,
    label: 'Loading',
  }
)

const sizeClasses = computed(() => sizeAliasClasses('ayu-spinner', props.size))
</script>

<template>
  <template v-if="hasSlotContent($slots.default)">
    <slot v-if="!loading" />
    <span v-else v-bind="$attrs" class="ayu-spinner-wrapper">
      <span class="ayu-spinner-hidden" aria-hidden="true">
        <slot />
      </span>
      <span class="ayu-spinner-overlay">
        <AyuSpinner :size="size" :label="label" />
      </span>
    </span>
  </template>

  <span
    v-else-if="loading"
    v-bind="$attrs"
    role="status"
    :aria-label="label"
    class="ayu-spinner"
    :class="sizeClasses"
  >
    <svg class="ayu-spinner__arc" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9.5" pathLength="100" />
    </svg>
    <span class="sr-only">{{ label }}</span>
  </span>
</template>

<style scoped>
.ayu-spinner-wrapper {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ayu-spinner-hidden {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: inherit;
  visibility: hidden;
}

.ayu-spinner-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ayu-spinner {
  position: relative;
  display: inline-block;
  color: inherit;
  flex-shrink: 0;
}

.ayu-spinner--size-1 {
  width: calc(14px * var(--ayu-scaling));
  height: calc(14px * var(--ayu-scaling));
}

.ayu-spinner--size-2 {
  width: calc(18px * var(--ayu-scaling));
  height: calc(18px * var(--ayu-scaling));
}

.ayu-spinner--size-3 {
  width: calc(24px * var(--ayu-scaling));
  height: calc(24px * var(--ayu-scaling));
}

.ayu-spinner__arc {
  display: block;
  width: 100%;
  height: 100%;
  animation: ayu-spinner-rotate 750ms linear infinite;
  transform-origin: 50% 50%;
}

/* A single round-capped stroke covering ~28% of the circumference */
.ayu-spinner__arc circle {
  stroke: currentColor;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-dasharray: 28 72;
}
</style>
