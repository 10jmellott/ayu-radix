<script setup lang="ts">
import { hasSlotContent } from '~/composables/slotContent'

export type AyuHeaderVariant = 'surface' | 'elevated' | 'transparent'
export type AyuHeaderDensity = 'compact' | 'default' | 'comfortable'

withDefaults(
  defineProps<{
    sticky?: boolean
    bordered?: boolean
    floating?: boolean
    variant?: AyuHeaderVariant
    density?: AyuHeaderDensity
    contained?: boolean
  }>(),
  {
    sticky: false,
    bordered: true,
    floating: false,
    variant: 'surface',
    density: 'default',
    contained: false,
  }
)
</script>

<template>
  <header
    class="ayu-header"
    :class="[
      `ayu-header--${variant}`,
      `ayu-header--${density}`,
      {
        'ayu-header--sticky': sticky,
        'ayu-header--bordered': bordered,
        'ayu-header--floating': floating,
        'ayu-header--contained': contained,
      },
    ]"
  >
    <div class="ayu-header__inner">
      <div v-if="hasSlotContent($slots.leading) || hasSlotContent($slots.brand)" class="ayu-header__start">
        <div v-if="hasSlotContent($slots.leading)" class="ayu-header__leading">
          <slot name="leading" />
        </div>
        <div v-if="hasSlotContent($slots.brand)" class="ayu-header__brand">
          <slot name="brand" />
        </div>
      </div>

      <div v-if="hasSlotContent($slots.default)" class="ayu-header__center">
        <slot />
      </div>

      <div v-if="hasSlotContent($slots.actions)" class="ayu-header__actions">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>

<style scoped>
.ayu-header {
  width: 100%;
  min-width: 0;
  color: var(--text-primary);
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    border-color var(--duration-theme-switch) var(--ease-out-expo),
    color var(--duration-theme-switch) var(--ease-out-expo);
}

.ayu-header--surface {
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
}

.ayu-header--elevated {
  background-color: var(--bg-elevated);
  box-shadow: var(--shadow-1);
}

.ayu-header--transparent {
  background-color: transparent;
}

.ayu-header--bordered {
  border-bottom: var(--border-width-thin) solid var(--border-default);
}

.ayu-header--sticky {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
}

.ayu-header--floating {
  width: calc(100% - 2 * var(--space-3));
  margin: var(--space-3) auto;
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-3);
  backdrop-filter: var(--surface-backdrop-filter);
}

.ayu-header--floating.ayu-header--contained {
  max-width: var(--container-max);
  width: calc(100% - 2 * var(--page-margin));
  padding-inline: 0;
}

.ayu-header--floating.ayu-header--sticky {
  top: var(--space-3);
}

.ayu-header__inner {
  width: 100%;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding-inline: var(--space-4);
}

.ayu-header--contained:not(.ayu-header--floating) {
  padding-inline: var(--page-margin);
}

.ayu-header--contained:not(.ayu-header--floating) .ayu-header__inner {
  max-width: var(--container-max);
  margin-inline: auto;
  padding-inline: 0;
}

.ayu-header--compact .ayu-header__inner {
  min-height: calc(44px * var(--ayu-scaling));
  padding-block: var(--space-1);
}

.ayu-header--default .ayu-header__inner {
  min-height: calc(56px * var(--ayu-scaling));
  padding-block: var(--space-2);
}

.ayu-header--comfortable .ayu-header__inner {
  min-height: calc(68px * var(--ayu-scaling));
  padding-block: var(--space-3);
}

.ayu-header__start,
.ayu-header__leading,
.ayu-header__brand {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
  flex-shrink: 0;
}

.ayu-header__brand {
  gap: var(--space-3);
}

.ayu-header__center {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
}

.ayu-header__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
  max-width: 100%;
  flex: 0 1 auto;
  margin-inline-start: auto;
  flex-wrap: wrap;
  justify-content: flex-end;
}
</style>
