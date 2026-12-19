<script setup lang="ts">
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
    pill: false,
    dot: false,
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

/* Solid variants */
.ayu-badge--solid.ayu-badge--primary {
  background-color: var(--accent-primary);
  color: var(--text-on-primary);
}
.ayu-badge--solid.ayu-badge--secondary {
  background-color: var(--accent-secondary);
  color: var(--text-on-secondary);
}
.ayu-badge--solid.ayu-badge--tertiary {
  background-color: var(--accent-tertiary);
  color: var(--text-on-tertiary);
}
.ayu-badge--solid.ayu-badge--success {
  background-color: var(--status-success);
  color: var(--text-on-success);
}
.ayu-badge--solid.ayu-badge--warning {
  background-color: var(--status-warning);
  color: var(--text-on-warning);
}
.ayu-badge--solid.ayu-badge--error {
  background-color: var(--status-error);
  color: var(--text-on-error);
}
.ayu-badge--solid.ayu-badge--info {
  background-color: var(--status-info);
  color: var(--text-on-info);
}
.ayu-badge--solid.ayu-badge--neutral {
  background-color: var(--surface-panel-bg);
  color: var(--text-primary);
  border-color: var(--border-default);
}

/* Soft variants */
.ayu-badge--soft.ayu-badge--primary {
  background-color: var(--accent-primary-soft);
  color: var(--text-strong);
  border-color: var(--accent-primary);
}
.ayu-badge--soft.ayu-badge--success {
  background-color: var(--status-success-soft);
  color: var(--text-strong);
  border-color: var(--status-success);
}
.ayu-badge--soft.ayu-badge--warning {
  background-color: var(--status-warning-soft);
  color: var(--text-strong);
  border-color: var(--status-warning);
}
.ayu-badge--soft.ayu-badge--error {
  background-color: var(--status-error-soft);
  color: var(--text-strong);
  border-color: var(--status-error);
}
.ayu-badge--soft.ayu-badge--info {
  background-color: var(--status-info-soft);
  color: var(--text-strong);
  border-color: var(--status-info);
}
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
