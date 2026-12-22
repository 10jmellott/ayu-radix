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
    /** @deprecated Use `AyuIconButton`, which has the same looks plus `outline` and `radius`. */
    iconOnly?: boolean
    block?: boolean
    ariaLabel?: string
  }>(),
  {
    variant: 'soft',
    size: 'md',
    type: 'button',
    disabled: false,
    loading: false,
    iconOnly: false,
    block: false,
    ariaLabel: undefined,
  }
)

// Looks shared with IconButton (.ayu-action in base.css)
const ACTION: Record<AyuButtonVariant, string> = {
  primary: 'solid',
  secondary: 'surface',
  ghost: 'ghost',
  destructive: 'destructive',
  soft: 'soft',
}

const isDisabled = computed(() => props.disabled || props.loading)
</script>

<template>
  <button
    :type="type"
    :disabled="isDisabled"
    :aria-label="ariaLabel"
    :aria-busy="loading || undefined"
    class="ayu-btn ayu-action"
    :class="[
      `ayu-btn--${variant}`,
      `ayu-action--${ACTION[variant]}`,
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
  gap: var(--space-2);
  font-family: var(--font-label);
  font-weight: var(--font-weight-medium);
  white-space: nowrap;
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

/* Square: as wide as the size's min-height */
.ayu-btn.ayu-btn--icon-only {
  padding: 0;
}
.ayu-btn--icon-only.ayu-btn--sm { width: var(--control-height-sm); }
.ayu-btn--icon-only.ayu-btn--md { width: var(--control-height-md); }
.ayu-btn--icon-only.ayu-btn--lg { width: var(--control-height-lg); }
</style>
