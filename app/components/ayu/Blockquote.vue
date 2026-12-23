<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { hasSlotContent } from '~/composables/slotContent'

export type AyuBlockquoteTone =
  | 'primary'
  | 'secondary'
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'neutral'
export type AyuBlockquoteVariant = 'soft' | 'surface' | 'line'
export type AyuBlockquoteSize = 'sm' | 'md' | 'lg'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    tone?: AyuBlockquoteTone
    variant?: AyuBlockquoteVariant
    size?: AyuBlockquoteSize
    cite?: string
    citation?: string
  }>(),
  {
    tone: 'primary',
    variant: 'soft',
    size: 'md',
    cite: undefined,
    citation: undefined,
  }
)

const slots = useSlots()
const hasCitation = computed(() => Boolean(props.citation) || hasSlotContent(slots.citation))

const classes = computed(() => [
  'ayu-blockquote',
  `ayu-blockquote--${props.tone}`,
  `ayu-blockquote--${props.variant}`,
  `ayu-blockquote--${props.size}`,
])
</script>

<template>
  <figure v-if="hasCitation" v-bind="$attrs" :class="classes" class="ayu-blockquote--figure">
    <blockquote class="ayu-blockquote__quote" :class="`ayu-text-body-${size}`" :cite="cite">
      <slot />
    </blockquote>
    <figcaption class="ayu-blockquote__caption ayu-text-body-sm">
      <span aria-hidden="true">— </span>
      <slot name="citation">{{ citation }}</slot>
    </figcaption>
  </figure>
  <blockquote
    v-else
    v-bind="$attrs"
    :class="[classes, `ayu-text-body-${size}`]"
    :cite="cite"
  >
    <slot />
  </blockquote>
</template>

<style scoped>
.ayu-blockquote {
  --bq-tone: var(--accent-primary);
  --bq-soft: var(--accent-primary-soft);
  --bq-text: var(--accent-text);

  margin: 0;
  border: 0 solid transparent;
  border-inline-start: calc(3px * var(--ayu-scaling)) solid var(--bq-tone);
  border-radius: var(--radius-panel);
  text-wrap: pretty;
  overflow-wrap: break-word;
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    border-color var(--duration-theme-switch) var(--ease-out-expo),
    box-shadow var(--duration-theme-switch) var(--ease-out-expo),
    color var(--duration-theme-switch) var(--ease-out-expo);
}

.ayu-blockquote--figure {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.ayu-blockquote__quote {
  margin: 0;
}

.ayu-blockquote__caption {
  color: var(--text-muted);
}

/* Sizes */
.ayu-blockquote--sm {
  padding: var(--space-2) var(--space-3);
}

.ayu-blockquote--md {
  padding: var(--space-3) var(--space-4);
}

.ayu-blockquote--lg {
  padding: var(--space-4) var(--space-5);
}

/* Per-tone palette */
.ayu-blockquote--primary {
  --bq-tone: var(--accent-primary);
  --bq-soft: var(--accent-primary-soft);
  --bq-text: var(--accent-text);
}

.ayu-blockquote--secondary {
  --bq-tone: var(--accent-secondary);
  --bq-soft: var(--accent-secondary-soft);
  --bq-text: var(--accent-secondary-text);
}

.ayu-blockquote--info {
  --bq-tone: var(--status-info);
  --bq-soft: var(--status-info-soft);
  --bq-text: var(--status-info-text);
}

.ayu-blockquote--success {
  --bq-tone: var(--status-success);
  --bq-soft: var(--status-success-soft);
  --bq-text: var(--status-success-text);
}

.ayu-blockquote--warning {
  --bq-tone: var(--status-warning);
  --bq-soft: var(--status-warning-soft);
  --bq-text: var(--status-warning-text);
}

.ayu-blockquote--error {
  --bq-tone: var(--status-error);
  --bq-soft: var(--status-error-soft);
  --bq-text: var(--status-error-text);
}

.ayu-blockquote--neutral {
  --bq-tone: var(--border-hover);
  --bq-soft: var(--surface-panel-bg);
  --bq-text: var(--text-strong);
}

/* Soft variant: tinted fill + accent bar */
.ayu-blockquote--soft {
  background-color: var(--bq-soft);
  color: var(--bq-text);
}

/* Surface variant: subtle tinted panel surface + hairline border + accent bar */
.ayu-blockquote--surface {
  background-color: color-mix(in srgb, var(--bq-tone) 8%, var(--bg-panel));
  border-width: var(--border-width-thin);
  border-color: color-mix(in srgb, var(--bq-tone) 32%, var(--border-default));
  border-inline-start-width: calc(3px * var(--ayu-scaling));
  border-inline-start-color: var(--bq-tone);
  box-shadow: var(--shadow-1);
  color: var(--bq-text);
}

/* Line variant: transparent background + accent bar */
.ayu-blockquote--line {
  background-color: transparent;
  border-radius: 0;
  color: var(--text-primary);
  padding-block: var(--space-1);
}
</style>
