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
  width: auto;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  aspect-ratio: 1;
  min-width: calc(14px * var(--ayu-scaling));
  min-height: calc(14px * var(--ayu-scaling));
  container-type: size;
}

.ayu-spinner__arc {
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  aspect-ratio: 1;
  border-radius: 50%;
  border: clamp(2px, 16cqmin, 8px) solid var(--accent-primary-soft);
  border-right-color: var(--accent-primary);
  animation: ayu-spinner-rotate 1s infinite linear;
}
</style>
