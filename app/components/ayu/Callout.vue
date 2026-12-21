<script setup lang="ts">
import { computed } from 'vue'
import AyuIcon from './Icon.vue'

export type AyuCalloutTone = 'primary' | 'info' | 'success' | 'warning' | 'error' | 'neutral'
export type AyuCalloutVariant = 'soft' | 'surface' | 'outline'
export type AyuCalloutSize = 'sm' | 'md' | 'lg'

const props = withDefaults(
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

const resolvedIcon = computed(() => {
  if (props.icon) return props.icon
  switch (props.tone) {
    case 'primary':
      return 'sparkles'
    case 'success':
      return 'success'
    case 'warning':
      return 'warning'
    case 'error':
      return 'error'
    case 'neutral':
    case 'info':
    default:
      return 'info'
  }
})

const iconSize = computed<'sm' | 'md' | 'lg'>(() => {
  if (props.size === 'sm') return 'sm'
  if (props.size === 'lg') return 'lg'
  return 'md'
})

const ariaRole = computed(() =>
  props.tone === 'error' || props.tone === 'warning' ? 'alert' : 'note'
)
</script>

<template>
  <div
    :role="ariaRole"
    class="ayu-callout"
    :class="[
      `ayu-callout--${tone}`,
      `ayu-callout--${variant}`,
      `ayu-callout--${size}`,
      { 'ayu-callout--high-contrast': highContrast },
    ]"
  >
    <span class="ayu-callout__icon" aria-hidden="true">
      <AyuIcon :name="resolvedIcon" :size="iconSize" />
    </span>
    <div class="ayu-callout__body">
      <div
        v-if="title"
        class="ayu-callout__title"
        :class="size === 'sm' ? 'ayu-text-label-md' : 'ayu-text-label-lg'"
      >
        {{ title }}
      </div>
      <div
        class="ayu-callout__text"
        :class="
          size === 'sm'
            ? 'ayu-text-body-sm'
            : size === 'lg'
              ? 'ayu-text-body-lg'
              : 'ayu-text-body-md'
        "
      >
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.ayu-callout {
  --callout-tone: var(--status-info);
  display: flex;
  align-items: flex-start;
  width: 100%;
  border-radius: var(--radius-panel);
  border: var(--border-width-thin) solid transparent;
  color: var(--text-strong);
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
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: var(--space-0-5);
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

.ayu-callout__text {
  color: inherit;
}

/* Semantic tone variable (zero hex literals) */
.ayu-callout--primary { --callout-tone: var(--accent-primary); --callout-text: var(--accent-text); }
.ayu-callout--info { --callout-tone: var(--status-info); --callout-text: var(--status-info-text); }
.ayu-callout--success { --callout-tone: var(--status-success); --callout-text: var(--status-success-text); }
.ayu-callout--warning { --callout-tone: var(--status-warning); --callout-text: var(--status-warning-text); }
.ayu-callout--error { --callout-tone: var(--status-error); --callout-text: var(--status-error-text); }
.ayu-callout--neutral { --callout-tone: var(--border-hover); --callout-text: var(--text-strong); }

/* Tone icon accents (default contrast) */
.ayu-callout__icon {
  color: var(--callout-tone);
}
.ayu-callout--neutral .ayu-callout__icon {
  color: var(--text-muted);
}

/* Soft variant: tinted fill, NO border */
.ayu-callout--soft {
  border-color: transparent;
  box-shadow: none;
  color: var(--callout-text);
}
.ayu-callout--soft.ayu-callout--primary {
  background-color: var(--accent-primary-soft);
}
.ayu-callout--soft.ayu-callout--info {
  background-color: var(--status-info-soft);
}
.ayu-callout--soft.ayu-callout--success {
  background-color: var(--status-success-soft);
}
.ayu-callout--soft.ayu-callout--warning {
  background-color: var(--status-warning-soft);
}
.ayu-callout--soft.ayu-callout--error {
  background-color: var(--status-error-soft);
}
.ayu-callout--soft.ayu-callout--neutral {
  background-color: var(--surface-panel-bg);
}

/* Surface variant: subtle tinted panel surface + 1px tinted border + elevation */
.ayu-callout--surface {
  background-color: var(--surface-panel-bg);
  background-color: color-mix(in srgb, var(--callout-tone) 10%, var(--bg-panel));
  border-color: var(--border-default);
  border-color: color-mix(in srgb, var(--callout-tone) 42%, var(--border-default));
  box-shadow: var(--shadow-1);
  color: var(--callout-text);
}

/* Outline variant: transparent background + 1px crisp tone border */
.ayu-callout--outline {
  background-color: transparent;
  border-color: var(--callout-tone);
  box-shadow: none;
}

/* High-contrast mode */
.ayu-callout--high-contrast.ayu-callout--soft.ayu-callout--primary {
  background-color: var(--accent-primary);
  color: var(--text-on-primary);
}
.ayu-callout--high-contrast.ayu-callout--soft.ayu-callout--info {
  background-color: var(--status-info);
  color: var(--text-on-info);
}
.ayu-callout--high-contrast.ayu-callout--soft.ayu-callout--success {
  background-color: var(--status-success);
  color: var(--text-on-success);
}
.ayu-callout--high-contrast.ayu-callout--soft.ayu-callout--warning {
  background-color: var(--status-warning);
  color: var(--text-on-warning);
}
.ayu-callout--high-contrast.ayu-callout--soft.ayu-callout--error {
  background-color: var(--status-error);
  color: var(--text-on-error);
}
.ayu-callout--high-contrast.ayu-callout--soft.ayu-callout--neutral {
  background-color: var(--tooltip-bg);
  color: var(--tooltip-text);
}

.ayu-callout--high-contrast.ayu-callout--soft .ayu-callout__icon {
  color: currentColor;
}

.ayu-callout--high-contrast.ayu-callout--surface,
.ayu-callout--high-contrast.ayu-callout--outline {
  border-width: var(--border-width-strong);
  font-weight: var(--font-weight-medium);
}
</style>
