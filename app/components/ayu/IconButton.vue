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
    class="ayu-icon-btn"
    :class="[
      `ayu-icon-btn--${variant}`,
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
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid transparent;
  cursor: pointer;
  flex-shrink: 0;
  user-select: none;
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    color var(--duration-hover) var(--ease-out-expo),
    transform var(--duration-state-change) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

.ayu-icon-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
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

/* Semantic Variants */
.ayu-icon-btn--solid {
  background-color: var(--accent-primary);
  color: var(--text-on-primary);
}
.ayu-icon-btn--solid:hover:not(:disabled) {
  background-color: var(--accent-primary-hover);
}

.ayu-icon-btn--soft {
  background-color: var(--accent-primary-soft);
  color: var(--accent-text);
  border-color: transparent;
}
.ayu-icon-btn--soft:hover:not(:disabled) {
  background-color: var(--accent-primary);
  color: var(--text-on-primary);
}

.ayu-icon-btn--surface {
  background-color: var(--surface-panel-bg);
  color: var(--text-primary);
  border-color: var(--border-default);
}
.ayu-icon-btn--surface:hover:not(:disabled) {
  background-color: var(--bg-hover);
  border-color: var(--border-hover);
  color: var(--text-strong);
}

.ayu-icon-btn--outline {
  background-color: transparent;
  color: var(--text-primary);
  border-color: var(--border-control);
}
.ayu-icon-btn--outline:hover:not(:disabled) {
  background-color: var(--bg-hover);
  border-color: var(--border-hover);
  color: var(--text-strong);
}

.ayu-icon-btn--ghost {
  background-color: transparent;
  color: var(--text-primary);
  border-color: transparent;
}
.ayu-icon-btn--ghost:hover:not(:disabled) {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}

.ayu-icon-btn--destructive {
  background-color: var(--status-error);
  color: var(--text-on-error);
}
.ayu-icon-btn--destructive:hover:not(:disabled) {
  background-color: var(--status-error-hover);
}
</style>
