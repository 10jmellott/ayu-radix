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

export type AyuBadgeVariant = 'solid' | 'soft' | 'surface' | 'outline'

withDefaults(
  defineProps<{
    tone?: AyuBadgeTone
    variant?: AyuBadgeVariant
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
  /* Per-tone palette, filled in by the tone modifiers below */
  --badge-tone: var(--border-hover);
  --badge-soft: var(--bg-hover);
  --badge-text: var(--text-primary);
  --badge-on: var(--text-strong);

  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  height: calc(20px * var(--ayu-scaling));
  padding: 0 var(--space-2);
  border-radius: var(--radius-badge);
  font-family: var(--font-label);
  font-size: var(--text-label-sm);
  line-height: 1;
  letter-spacing: var(--text-label-sm-ls);
  font-weight: var(--font-weight-semibold);
  border: var(--border-width-thin) solid transparent;
  white-space: nowrap;
  vertical-align: middle;
  transition:
    background-color var(--duration-state-change) var(--ease-out-expo),
    color var(--duration-state-change) var(--ease-out-expo),
    border-color var(--duration-state-change) var(--ease-out-expo);
}

/* Optical centering: trim the font's ascender/descender padding so the
   cap height sits dead-center (Montserrat's ascent is much taller than its
   descent, which otherwise pushes labels toward the top). */
@supports (text-box: trim-both cap alphabetic) {
  .ayu-badge {
    text-box: trim-both cap alphabetic;
  }
}

.ayu-badge--pill {
  border-radius: var(--radius-pill);
  padding-inline: var(--space-3);
}

.ayu-badge--mono {
  font-family: var(--font-code);
  font-size: var(--text-code-sm);
  font-weight: var(--font-weight-regular);
  letter-spacing: 0;
}

.ayu-badge__dot {
  width: calc(8px * var(--ayu-scaling));
  height: calc(8px * var(--ayu-scaling));
  border-radius: var(--radius-full);
  background-color: currentColor;
  flex-shrink: 0;
}

/* Tones */
.ayu-badge--primary {
  --badge-tone: var(--accent-primary);
  --badge-soft: var(--accent-primary-soft);
  --badge-text: var(--accent-text);
  --badge-on: var(--text-on-primary);
}
.ayu-badge--secondary {
  --badge-tone: var(--accent-secondary);
  --badge-soft: var(--accent-secondary-soft);
  --badge-text: var(--accent-secondary-text);
  --badge-on: var(--text-on-secondary);
}
.ayu-badge--tertiary {
  --badge-tone: var(--accent-tertiary);
  --badge-soft: var(--accent-tertiary-soft);
  --badge-text: var(--accent-tertiary-text);
  --badge-on: var(--text-on-tertiary);
}
.ayu-badge--success {
  --badge-tone: var(--status-success);
  --badge-soft: var(--status-success-soft);
  --badge-text: var(--status-success-text);
  --badge-on: var(--text-on-success);
}
.ayu-badge--warning {
  --badge-tone: var(--status-warning);
  --badge-soft: var(--status-warning-soft);
  --badge-text: var(--status-warning-text);
  --badge-on: var(--text-on-warning);
}
.ayu-badge--error {
  --badge-tone: var(--status-error);
  --badge-soft: var(--status-error-soft);
  --badge-text: var(--status-error-text);
  --badge-on: var(--text-on-error);
}
.ayu-badge--info {
  --badge-tone: var(--status-info);
  --badge-soft: var(--status-info-soft);
  --badge-text: var(--status-info-text);
  --badge-on: var(--text-on-info);
}

/* Solid: full tone fill, contrast-tuned on-tone text */
.ayu-badge--solid {
  background-color: var(--badge-tone);
  color: var(--badge-on);
}
.ayu-badge--solid.ayu-badge--neutral {
  background-color: var(--bg-active);
  color: var(--text-strong);
}

/* Soft: tinted fill, tone-colored text, no border */
.ayu-badge--soft {
  background-color: var(--badge-soft);
  color: var(--badge-text);
}

/* Surface: lighter tint + tone hairline border, tone-colored text */
.ayu-badge--surface {
  background-color: var(--badge-soft);
  background-color: color-mix(in srgb, var(--badge-soft) 60%, var(--surface-card-bg));
  border-color: var(--badge-tone);
  border-color: color-mix(in srgb, var(--badge-tone) 55%, transparent);
  color: var(--badge-text);
}

/* Outline: transparent, tone border, tone-colored text */
.ayu-badge--outline {
  background-color: transparent;
  border-color: var(--badge-tone);
  color: var(--badge-text);
}
.ayu-badge--outline.ayu-badge--neutral,
.ayu-badge--surface.ayu-badge--neutral {
  border-color: var(--border-control);
}
</style>
