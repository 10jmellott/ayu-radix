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
    <span class="ayu-spinner__arc" aria-hidden="true" />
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
  --ayu-spinner-diameter: calc(14px * var(--ayu-scaling));
  --ayu-spinner-thickness: var(--border-width-strong);
}

.ayu-spinner--size-2 {
  --ayu-spinner-diameter: calc(18px * var(--ayu-scaling));
  --ayu-spinner-thickness: var(--border-width-strong);
}

.ayu-spinner--size-3 {
  --ayu-spinner-diameter: calc(24px * var(--ayu-scaling));
  --ayu-spinner-thickness: calc(var(--border-width-strong) * 1.5);
}

.ayu-spinner {
  width: var(--ayu-spinner-diameter);
  height: var(--ayu-spinner-diameter);
}

/* A top border on a circle tapers to nothing on the left; the clear right border trims its other end */
.ayu-spinner__arc {
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border-top: var(--ayu-spinner-thickness) solid currentColor;
  border-right: var(--ayu-spinner-thickness) solid transparent;
  animation: ayu-spinner-rotate 1s linear infinite;
}
</style>
