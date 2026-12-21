<script setup lang="ts">
import '~/assets/css/primitives/intent.css'
export type AyuBadgeTone =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral'

withDefaults(
  defineProps<{
    tone?: AyuBadgeTone
    variant?: 'solid' | 'soft' | 'outline'
    pill?: boolean
    dot?: boolean
    mono?: boolean
  }>(),
  {
    tone: 'neutral',
    variant: 'solid',
    mono: false,
  }
)
</script>

<template>
  <span
    role="status"
    class="ayu-badge tabular-nums"
    :class="[
      `ayu-badge--${tone}`,
      `ayu-intent-${tone}`,
      `ayu-badge--${variant}`,
      {
        'ayu-badge--pill': pill,
        'ayu-badge--mono': mono,
      },
    ]"
  >
    <span v-if="dot" class="ayu-badge__dot" aria-hidden="true" />
    <slot />
  </span>
</template>

<style scoped>
.ayu-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-badge);
  font-family: var(--font-label);
  font-size: var(--text-label-sm);
  line-height: var(--text-label-sm-lh);
  font-weight: var(--font-weight-semibold);
  border: var(--border-width-thin) solid transparent;
  white-space: nowrap;
  transition:
    background-color var(--duration-state-change) var(--ease-out-expo),
    color var(--duration-state-change) var(--ease-out-expo),
    border-color var(--duration-state-change) var(--ease-out-expo);
}

.ayu-badge--pill {
  border-radius: var(--radius-pill);
  padding-inline: var(--space-3);
}

.ayu-badge--mono {
  font-family: var(--font-code);
  font-size: var(--text-code-sm);
  font-weight: var(--font-weight-regular);
}

.ayu-badge__dot {
  width: calc(8px * var(--ayu-scaling));
  height: calc(8px * var(--ayu-scaling));
  border-radius: var(--radius-full);
  background-color: currentColor;
  flex-shrink: 0;
}

.ayu-badge--solid {
  background-color: var(--tone);
  color: var(--tone-on);
}

.ayu-badge--soft {
  background-color: var(--tone-soft);
  color: var(--text-strong);
  border-color: var(--tone);
}

.ayu-badge--solid.ayu-badge--neutral,
.ayu-badge--soft.ayu-badge--neutral,
.ayu-badge--soft.ayu-badge--secondary,
.ayu-badge--soft.ayu-badge--tertiary {
  background-color: var(--surface-panel-bg);
  color: var(--text-primary);
  border-color: var(--border-default);
}

/* Outline variants */
.ayu-badge--outline {
  background-color: transparent;
  color: var(--text-primary);
  border-color: var(--border-default);
}
</style>
