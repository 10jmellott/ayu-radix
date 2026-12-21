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

const resolvedIcon = computed(
  () => props.icon || (props.tone === 'primary' ? 'sparkles' : props.tone === 'neutral' ? 'info' : props.tone)
)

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
      `ayu-tone-${tone}`,
      `ayu-callout--${variant}`,
      `ayu-callout--${size}`,
      { 'ayu-callout--high-contrast': highContrast },
    ]"
  >
    <span class="ayu-callout__icon" aria-hidden="true">
      <AyuIcon :name="resolvedIcon" :size="size" />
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

/* Neutral callouts accent with the hover border instead of the panel fill */
.ayu-callout--neutral { --tone: var(--border-hover); }

.ayu-callout__icon {
  color: var(--tone);
}

.ayu-callout--neutral .ayu-callout__icon {
  color: var(--text-muted);
}

/* Soft variant: tinted fill, NO border */
.ayu-callout--soft {
  background-color: var(--tone-soft);
  border-color: transparent;
  box-shadow: none;
}

/* Surface variant: subtle tinted panel surface + 1px tinted border + elevation */
.ayu-callout--surface {
  background-color: var(--surface-panel-bg);
  background-color: color-mix(in srgb, var(--tone) 10%, var(--bg-panel));
  border-color: var(--border-default);
  border-color: color-mix(in srgb, var(--tone) 42%, var(--border-default));
  box-shadow: var(--shadow-1);
}

/* Outline variant: transparent background + 1px crisp tone border */
.ayu-callout--outline {
  background-color: transparent;
  border-color: var(--tone);
  box-shadow: none;
}

/* High-contrast mode */
.ayu-callout--high-contrast.ayu-callout--soft {
  background-color: var(--tone);
  color: var(--tone-on);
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
