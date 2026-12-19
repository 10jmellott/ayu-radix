<script setup lang="ts">
import { computed } from 'vue'
import AyuSpinner from './Spinner.vue'

export type AyuButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'soft'
export type AyuButtonSize = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    variant?: AyuButtonVariant
    size?: AyuButtonSize
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    loading?: boolean
    iconOnly?: boolean
    block?: boolean
    ariaLabel?: string
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    loading: false,
    iconOnly: false,
    block: false,
    ariaLabel: undefined,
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
    class="ayu-btn"
    :class="[
      `ayu-btn--${variant}`,
      `ayu-btn--${size}`,
      {
        'ayu-btn--icon-only': iconOnly,
        'ayu-btn--block': block,
      },
    ]"
  >
    <AyuSpinner v-if="loading" size="sm" />
    <slot />
  </button>
</template>

<style scoped>
.ayu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid transparent;
  font-family: var(--font-label);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  white-space: nowrap;
  user-select: none;
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    color var(--duration-hover) var(--ease-out-expo),
    transform var(--duration-state-change) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

.ayu-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.ayu-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.ayu-btn--block {
  width: 100%;
}

/* Sizes */
.ayu-btn--sm {
  min-height: var(--control-height-sm);
  padding: var(--space-1) var(--space-3);
  font-size: var(--text-label-sm);
  line-height: var(--text-label-sm-lh);
}

.ayu-btn--md {
  min-height: var(--control-height-md);
  padding: var(--space-2) var(--space-4);
  font-size: var(--text-label-md);
  line-height: var(--text-label-md-lh);
}

.ayu-btn--lg {
  min-height: var(--control-height-lg);
  padding: var(--space-2) var(--space-5);
  font-size: var(--text-label-lg);
  line-height: var(--text-label-lg-lh);
}

.ayu-btn--icon-only.ayu-btn--sm {
  width: var(--control-height-sm);
  padding: 0;
}

.ayu-btn--icon-only.ayu-btn--md {
  width: var(--control-height-md);
  padding: 0;
}

.ayu-btn--icon-only.ayu-btn--lg {
  width: var(--control-height-lg);
  padding: 0;
}

/* Semantic Variants */
.ayu-btn--primary {
  background-color: var(--accent-primary);
  color: var(--text-on-primary);
}
.ayu-btn--primary:hover:not(:disabled) {
  background-color: var(--accent-primary-hover);
}

.ayu-btn--secondary {
  background-color: var(--surface-panel-bg);
  color: var(--text-primary);
  border-color: var(--border-default);
}
.ayu-btn--secondary:hover:not(:disabled) {
  background-color: var(--bg-hover);
  border-color: var(--border-hover);
  color: var(--text-strong);
}

.ayu-btn--ghost {
  background-color: transparent;
  color: var(--text-primary);
}
.ayu-btn--ghost:hover:not(:disabled) {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}

.ayu-btn--soft {
  background-color: var(--accent-primary-soft);
  color: var(--text-strong);
  border-color: transparent;
}
.ayu-btn--soft:hover:not(:disabled) {
  background-color: var(--accent-primary);
  color: var(--text-on-primary);
}

.ayu-btn--destructive {
  background-color: var(--status-error);
  color: var(--text-on-error);
}
.ayu-btn--destructive:hover:not(:disabled) {
  background-color: var(--status-error-hover);
}
</style>
