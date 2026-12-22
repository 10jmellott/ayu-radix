<script setup lang="ts">
import AyuIcon from './Icon.vue'

export type AyuCalloutTone = 'primary' | 'info' | 'success' | 'warning' | 'error' | 'neutral'
export type AyuCalloutVariant = 'soft' | 'surface' | 'outline'
export type AyuCalloutSize = 'sm' | 'md' | 'lg'

withDefaults(
  defineProps<{
    tone?: AyuCalloutTone
    variant?: AyuCalloutVariant
    size?: AyuCalloutSize
    icon?: string
    highContrast?: boolean
    title?: string
  }>(),
  {
    tone: 'info',
    variant: 'soft',
    size: 'md',
    icon: undefined,
    highContrast: false,
    title: undefined,
  }
)

const TONE_ICONS: Record<AyuCalloutTone, string> = {
  primary: 'sparkles',
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
  neutral: 'info',
}
</script>

<template>
  <div
    :role="tone === 'error' || tone === 'warning' ? 'alert' : 'note'"
    class="ayu-callout"
    :class="[
      `ayu-callout--${tone}`,
      `ayu-callout--${variant}`,
      `ayu-callout--${size}`,
      { 'ayu-callout--high-contrast': highContrast },
    ]"
  >
    <AyuIcon :name="icon || TONE_ICONS[tone]" :size="size" class="ayu-callout__icon" />
    <div class="ayu-callout__body">
      <div
        v-if="title"
        class="ayu-callout__title"
        :class="size === 'sm' ? 'ayu-text-label-md' : 'ayu-text-label-lg'"
      >
        {{ title }}
      </div>
      <div class="ayu-callout__text" :class="`ayu-text-body-${size}`">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.ayu-callout {
  --callout-solid: var(--callout-tone);
  --callout-icon: var(--callout-tone);
  display: flex;
  align-items: flex-start;
  width: 100%;
  border-radius: var(--radius-panel);
  border: var(--border-width-thin) solid transparent;
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    border-color var(--duration-theme-switch) var(--ease-out-expo),
    box-shadow var(--duration-theme-switch) var(--ease-out-expo),
    color var(--duration-theme-switch) var(--ease-out-expo);
}

/* Sizes */
.ayu-callout--sm {
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
}

.ayu-callout--md {
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
}

.ayu-callout--lg {
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
}

.ayu-callout__icon {
  margin-top: var(--space-0-5);
  color: var(--callout-icon);
}

.ayu-callout__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
  min-width: 0;
  flex: 1;
}

.ayu-callout__title {
  font-weight: var(--font-weight-semibold);
}

/* Per-tone palette, read by the variants below */
.ayu-callout--primary {
  --callout-tone: var(--accent-primary);
  --callout-soft: var(--accent-primary-soft);
  --callout-text: var(--accent-text);
  --callout-on: var(--text-on-primary);
}
.ayu-callout--info {
  --callout-tone: var(--status-info);
  --callout-soft: var(--status-info-soft);
  --callout-text: var(--status-info-text);
  --callout-on: var(--text-on-info);
}
.ayu-callout--success {
  --callout-tone: var(--status-success);
  --callout-soft: var(--status-success-soft);
  --callout-text: var(--status-success-text);
  --callout-on: var(--text-on-success);
}
.ayu-callout--warning {
  --callout-tone: var(--status-warning);
  --callout-soft: var(--status-warning-soft);
  --callout-text: var(--status-warning-text);
  --callout-on: var(--text-on-warning);
}
.ayu-callout--error {
  --callout-tone: var(--status-error);
  --callout-soft: var(--status-error-soft);
  --callout-text: var(--status-error-text);
  --callout-on: var(--text-on-error);
}
.ayu-callout--neutral {
  --callout-tone: var(--border-hover);
  --callout-soft: var(--surface-panel-bg);
  --callout-text: var(--text-strong);
  --callout-solid: var(--tooltip-bg);
  --callout-on: var(--tooltip-text);
  --callout-icon: var(--text-muted);
}

/* Soft variant: tinted fill, no border */
.ayu-callout--soft {
  background-color: var(--callout-soft);
  color: var(--callout-text);
}

/* Surface variant: subtle tinted panel surface + 1px tinted border + elevation */
.ayu-callout--surface {
  background-color: color-mix(in srgb, var(--callout-tone) 10%, var(--bg-panel));
  border-color: color-mix(in srgb, var(--callout-tone) 42%, var(--border-default));
  box-shadow: var(--shadow-1);
  color: var(--callout-text);
}

/* Outline variant: transparent background + 1px crisp tone border */
.ayu-callout--outline {
  border-color: var(--callout-tone);
  color: var(--text-strong);
}

/* High contrast: Soft becomes a solid fill, the others get a heavier outline */
.ayu-callout--high-contrast.ayu-callout--soft {
  --callout-icon: currentColor;
  background-color: var(--callout-solid);
  color: var(--callout-on);
}

.ayu-callout--high-contrast.ayu-callout--surface,
.ayu-callout--high-contrast.ayu-callout--outline {
  border-width: var(--border-width-strong);
  font-weight: var(--font-weight-medium);
}
</style>
