<script setup lang="ts">
import { computed } from 'vue'
import AyuSpinner from './Spinner.vue'

export type AyuIconButtonVariant = 'solid' | 'soft' | 'surface' | 'outline' | 'ghost' | 'destructive'
export type AyuIconButtonSize = 'sm' | 'md' | 'lg'
export type AyuIconButtonRadius = 'none' | 'small' | 'medium' | 'large' | 'full'

const props = withDefaults(
  defineProps<{
    variant?: AyuIconButtonVariant
    size?: AyuIconButtonSize
    ariaLabel?: string
    disabled?: boolean
    loading?: boolean
    radius?: AyuIconButtonRadius
    type?: 'button' | 'submit' | 'reset'
  }>(),
  {
    variant: 'solid',
    size: 'md',
    ariaLabel: undefined,
    disabled: false,
    loading: false,
    radius: undefined,
    type: 'button',
  }
)

const isDisabled = computed(() => props.disabled || props.loading)
</script>

<template>
  <button
    :type="type"
    :disabled="isDisabled"
    :aria-label="ariaLabel"
    :aria-busy="loading || undefined"
    class="ayu-icon-btn ayu-btn-base"
    :class="[
      `ayu-icon-btn--${variant}`,
      `ayu-variant-${variant}`,
      `ayu-icon-btn--${size}`,
      radius ? `ayu-icon-btn--radius-${radius}` : undefined,
    ]"
  >
    <AyuSpinner v-if="loading" size="sm" />
    <slot v-else />
  </button>
</template>

<style scoped>
.ayu-icon-btn {
  padding: 0;
  flex-shrink: 0;
}

.ayu-icon-btn:active:not(:disabled) {
  transform: scale(0.95);
}

/* Sizes */
.ayu-icon-btn--sm {
  width: var(--control-height-sm);
  height: var(--control-height-sm);
}

.ayu-icon-btn--md {
  width: var(--control-height-md);
  height: var(--control-height-md);
}

.ayu-icon-btn--lg {
  width: var(--control-height-lg);
  height: var(--control-height-lg);
}

/* Radius Overrides */
.ayu-icon-btn--radius-none { border-radius: var(--radius-0); }
.ayu-icon-btn--radius-small { border-radius: var(--radius-1); }
.ayu-icon-btn--radius-medium { border-radius: var(--radius-3); }
.ayu-icon-btn--radius-large { border-radius: var(--radius-4); }
.ayu-icon-btn--radius-full { border-radius: var(--radius-full); }
</style>
