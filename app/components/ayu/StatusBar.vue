<script setup lang="ts">
import { hasSlotContent } from '~/composables/slotContent'

export type AyuStatusBarVariant = 'surface' | 'subtle' | 'accent'
export type AyuStatusBarDensity = 'compact' | 'default'

withDefaults(
  defineProps<{
    variant?: AyuStatusBarVariant
    density?: AyuStatusBarDensity
    bordered?: boolean
    floating?: boolean
    live?: boolean
    ariaLabel?: string
  }>(),
  {
    variant: 'surface',
    density: 'compact',
    bordered: false,
    floating: false,
    live: false,
    ariaLabel: 'Status bar',
  }
)
</script>

<template>
  <footer
    class="ayu-status-bar tabular-nums"
    :class="[
      `ayu-status-bar--${variant}`,
      `ayu-status-bar--${density}`,
      {
        'ayu-status-bar--bordered': bordered,
        'ayu-status-bar--floating': floating,
      },
    ]"
    :role="live ? 'status' : 'contentinfo'"
    :aria-live="live ? 'polite' : undefined"
    :aria-label="ariaLabel"
  >
    <div v-if="hasSlotContent($slots.left)" class="ayu-status-bar__slot ayu-status-bar__left">
      <slot name="left" />
    </div>

    <div v-if="hasSlotContent($slots.default)" class="ayu-status-bar__slot ayu-status-bar__center">
      <slot />
    </div>

    <div v-if="hasSlotContent($slots.right)" class="ayu-status-bar__slot ayu-status-bar__right">
      <slot name="right" />
    </div>
  </footer>
</template>

<style scoped>
.ayu-status-bar {
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding-inline: var(--space-3);
  font-family: var(--font-label);
  font-size: var(--text-label-sm);
  line-height: var(--text-label-sm-lh);
  overflow-x: auto;
  scrollbar-width: none;
  flex-shrink: 0;
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    border-color var(--duration-theme-switch) var(--ease-out-expo),
    color var(--duration-theme-switch) var(--ease-out-expo);
}

.ayu-status-bar::-webkit-scrollbar {
  display: none;
}

.ayu-status-bar--compact {
  min-height: calc(26px * var(--ayu-scaling));
  padding-block: var(--space-0-5);
}

.ayu-status-bar--default {
  min-height: calc(34px * var(--ayu-scaling));
  padding-block: var(--space-1);
}

.ayu-status-bar--surface {
  background-color: var(--bg-panel);
  color: var(--text-primary);
}

.ayu-status-bar--subtle {
  background-color: var(--bg-canvas);
  color: var(--text-muted);
}

.ayu-status-bar--accent {
  background-color: var(--accent-primary);
  color: var(--text-on-primary);
}

.ayu-status-bar--bordered {
  border-top: var(--border-width-thin) solid var(--border-default);
}

.ayu-status-bar--accent.ayu-status-bar--bordered {
  border-top-color: color-mix(in srgb, var(--text-on-primary) 16%, transparent);
}

.ayu-status-bar--floating {
  width: calc(100% - 2 * var(--space-3));
  margin: var(--space-2) auto var(--space-3);
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-2);
}

.ayu-status-bar--accent.ayu-status-bar--floating {
  border-color: color-mix(in srgb, var(--text-on-primary) 16%, transparent);
}

.ayu-status-bar__slot {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  white-space: nowrap;
  flex-shrink: 0;
}

.ayu-status-bar__center {
  flex: 1 1 auto;
  justify-content: center;
}

.ayu-status-bar__right {
  margin-inline-start: auto;
  justify-content: flex-end;
}
</style>
