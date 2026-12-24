<script setup lang="ts">
import { hasSlotContent } from '~/composables/slotContent'

export type AyuBentoPreset = 'featured' | 'balanced' | 'asymmetric' | 'dashboard'
export type AyuBentoGap = 'sm' | 'md' | 'lg'
export type AyuBentoWidth = 'narrow' | 'default' | 'wide' | 'full'

withDefaults(
  defineProps<{
    preset?: AyuBentoPreset
    gap?: AyuBentoGap
    maxWidth?: AyuBentoWidth
    stickyHeader?: boolean
    padded?: boolean
    floating?: boolean
    showBottomNav?: 'mobile' | 'always' | 'never'
    minHeight?: string
  }>(),
  {
    preset: 'featured',
    gap: 'md',
    maxWidth: 'default',
    stickyHeader: true,
    padded: true,
    floating: false,
    showBottomNav: 'mobile',
    minHeight: 'auto',
  }
)
</script>

<template>
  <div
    class="ayu-bento-layout"
    :class="[
      `ayu-bento-layout--preset-${preset}`,
      `ayu-bento-layout--gap-${gap}`,
      `ayu-bento-layout--width-${maxWidth}`,
      `ayu-bento-layout--bottom-${showBottomNav}`,
      {
        'ayu-bento-layout--sticky-header': stickyHeader,
        'ayu-bento-layout--padded': padded,
        'ayu-bento-layout--floating': floating,
      },
    ]"
    :style="{ minHeight }"
  >
    <div v-if="hasSlotContent($slots.header)" class="ayu-bento-layout__header">
      <slot name="header" />
    </div>

    <div class="ayu-bento-layout__body">
      <div class="ayu-bento-layout__grid">
        <section
          v-if="hasSlotContent($slots.side)"
          class="ayu-bento-layout__tile ayu-bento-layout__tile--side"
        >
          <slot name="side" />
        </section>

        <section
          v-if="hasSlotContent($slots.hero)"
          class="ayu-bento-layout__tile ayu-bento-layout__tile--hero"
        >
          <slot name="hero" />
        </section>

        <section
          v-if="hasSlotContent($slots.secondary)"
          class="ayu-bento-layout__tile ayu-bento-layout__tile--secondary"
        >
          <slot name="secondary" />
        </section>

        <section
          v-if="hasSlotContent($slots.accent)"
          class="ayu-bento-layout__tile ayu-bento-layout__tile--accent"
        >
          <slot name="accent" />
        </section>

        <section
          v-if="hasSlotContent($slots.wide)"
          class="ayu-bento-layout__tile ayu-bento-layout__tile--wide"
        >
          <slot name="wide" />
        </section>

        <main
          v-if="hasSlotContent($slots.default)"
          class="ayu-bento-layout__tile ayu-bento-layout__tile--main"
        >
          <slot />
        </main>
      </div>
    </div>

    <div v-if="hasSlotContent($slots.footer)" class="ayu-bento-layout__footer">
      <div class="ayu-bento-layout__footer-inner">
        <slot name="footer" />
      </div>
    </div>

    <div
      v-if="hasSlotContent($slots['bottom-nav']) && showBottomNav !== 'never'"
      class="ayu-bento-layout__bottom-nav"
    >
      <slot name="bottom-nav" />
    </div>
  </div>
</template>

<style scoped>
.ayu-bento-layout {
  container-type: inline-size;
  container-name: ayu-bento;
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  background-color: var(--bg-canvas);
  color: var(--text-primary);
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    color var(--duration-theme-switch) var(--ease-out-expo);
}

.ayu-bento-layout > .ayu-bento-layout__header {
  flex-shrink: 0;
  z-index: var(--z-sticky);
}

.ayu-bento-layout--sticky-header > .ayu-bento-layout__header {
  position: sticky;
  top: 0;
}

.ayu-bento-layout > .ayu-bento-layout__body {
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  margin-inline: auto;
}

.ayu-bento-layout--width-narrow > .ayu-bento-layout__body,
.ayu-bento-layout--width-narrow > .ayu-bento-layout__footer > .ayu-bento-layout__footer-inner {
  max-width: 760px;
}

.ayu-bento-layout--width-default > .ayu-bento-layout__body,
.ayu-bento-layout--width-default > .ayu-bento-layout__footer > .ayu-bento-layout__footer-inner {
  max-width: var(--container-max);
}

.ayu-bento-layout--width-wide > .ayu-bento-layout__body,
.ayu-bento-layout--width-wide > .ayu-bento-layout__footer > .ayu-bento-layout__footer-inner {
  max-width: 1520px;
}

.ayu-bento-layout--width-full > .ayu-bento-layout__body,
.ayu-bento-layout--width-full > .ayu-bento-layout__footer > .ayu-bento-layout__footer-inner {
  max-width: none;
}

.ayu-bento-layout--padded > .ayu-bento-layout__body {
  padding: var(--space-5) var(--page-margin);
}

.ayu-bento-layout--padded > .ayu-bento-layout__footer > .ayu-bento-layout__footer-inner {
  padding: var(--space-4) var(--page-margin);
}

.ayu-bento-layout > .ayu-bento-layout__body > .ayu-bento-layout__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-flow: dense;
  align-items: stretch;
  min-width: 0;
}

.ayu-bento-layout--gap-sm > .ayu-bento-layout__body > .ayu-bento-layout__grid {
  gap: var(--space-2);
}

.ayu-bento-layout--gap-md > .ayu-bento-layout__body > .ayu-bento-layout__grid {
  gap: var(--space-3);
}

.ayu-bento-layout--gap-lg > .ayu-bento-layout__body > .ayu-bento-layout__grid {
  gap: var(--space-5);
}

.ayu-bento-layout > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: var(--space-4);
  background-color: var(--bg-panel);
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

.ayu-bento-layout > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--hero {
  background-color: var(--surface-card-bg);
}

.ayu-bento-layout > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--accent {
  background-color: color-mix(in srgb, var(--accent-primary) 8%, var(--bg-panel));
  border-color: color-mix(in srgb, var(--accent-primary) 28%, var(--border-default));
}

.ayu-bento-layout > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--main {
  grid-column: 1 / -1;
}

/* Preset: featured (classic editorial Bento: 2x2 hero, stacked right, wide strip) */
@container ayu-bento (width >= 960px) {
  .ayu-bento-layout--preset-featured > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--hero {
    grid-column: 1 / span 2;
    grid-row: 1 / span 2;
  }

  .ayu-bento-layout--preset-featured > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--secondary {
    grid-column: 3 / span 2;
    grid-row: 1;
  }

  .ayu-bento-layout--preset-featured > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--accent {
    grid-column: 3 / span 1;
    grid-row: 2;
  }

  .ayu-bento-layout--preset-featured > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--side {
    grid-column: 4 / span 1;
    grid-row: 2;
  }
}

.ayu-bento-layout--preset-featured > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--wide {
  grid-column: 1 / -1;
}

/* Preset: balanced (even 2-up Bento cards across rows) */
.ayu-bento-layout--preset-balanced > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--hero,
.ayu-bento-layout--preset-balanced > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--secondary,
.ayu-bento-layout--preset-balanced > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--accent,
.ayu-bento-layout--preset-balanced > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--side {
  grid-column: span 2;
}

.ayu-bento-layout--preset-balanced > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--wide {
  grid-column: 1 / -1;
}

/* Preset: asymmetric (3:1 hero row + tall side rail alongside secondary & wide) */
.ayu-bento-layout--preset-asymmetric > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--hero {
  grid-column: span 3;
}

.ayu-bento-layout--preset-asymmetric > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--accent {
  grid-column: span 1;
}

.ayu-bento-layout--preset-asymmetric > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--side {
  grid-column: span 1;
  grid-row: span 2;
}

.ayu-bento-layout--preset-asymmetric > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--secondary,
.ayu-bento-layout--preset-asymmetric > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--wide {
  grid-column: span 3;
}

/* Preset: dashboard (tall nav rail + hero + secondary + accent + wide strip) */
.ayu-bento-layout--preset-dashboard > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--side {
  grid-column: span 1;
  grid-row: span 2;
}

.ayu-bento-layout--preset-dashboard > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--hero {
  grid-column: span 2;
}

.ayu-bento-layout--preset-dashboard > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--secondary,
.ayu-bento-layout--preset-dashboard > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--accent {
  grid-column: span 1;
}

.ayu-bento-layout--preset-dashboard > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--wide {
  grid-column: span 2;
}

.ayu-bento-layout > .ayu-bento-layout__footer {
  flex-shrink: 0;
  border-top: var(--border-width-thin) solid var(--border-default);
  background-color: var(--bg-panel);
}

.ayu-bento-layout > .ayu-bento-layout__footer > .ayu-bento-layout__footer-inner {
  width: 100%;
  margin-inline: auto;
  min-width: 0;
}

.ayu-bento-layout > .ayu-bento-layout__bottom-nav {
  position: sticky;
  bottom: 0;
  z-index: var(--z-sticky);
  flex-shrink: 0;
}

.ayu-bento-layout--bottom-mobile > .ayu-bento-layout__bottom-nav {
  display: none;
}

/* Tablet breakpoint: 2-column Bento grid */
@container ayu-bento (width < 960px) {
  .ayu-bento-layout > .ayu-bento-layout__body > .ayu-bento-layout__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .ayu-bento-layout > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile {
    grid-column: span 1;
    grid-row: span 1;
  }

  .ayu-bento-layout > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--hero,
  .ayu-bento-layout > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--wide,
  .ayu-bento-layout > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--main {
    grid-column: 1 / -1;
    grid-row: span 1;
  }
}

/* Mobile breakpoint: single-column Bento stack */
@container ayu-bento (width < 640px) {
  .ayu-bento-layout--padded > .ayu-bento-layout__body {
    padding: var(--space-3) var(--space-3);
  }

  .ayu-bento-layout--padded > .ayu-bento-layout__footer > .ayu-bento-layout__footer-inner {
    padding: var(--space-3) var(--space-3);
  }

  .ayu-bento-layout > .ayu-bento-layout__body > .ayu-bento-layout__grid {
    grid-template-columns: 1fr;
  }

  .ayu-bento-layout > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile {
    grid-column: 1 / -1;
    grid-row: span 1;
    padding: var(--space-3);
  }
}

@container ayu-bento (width < 768px) {
  .ayu-bento-layout--bottom-mobile > .ayu-bento-layout__bottom-nav {
    display: block;
  }
}

/* Floating mode: header, footer, mobile bottom nav, and bento tiles float as elevated cards */
.ayu-bento-layout--floating > .ayu-bento-layout__header {
  padding: var(--space-3) var(--page-margin) 0;
}

.ayu-bento-layout--floating > .ayu-bento-layout__header :deep(.ayu-header--floating) {
  margin: 0;
  width: 100%;
  max-width: none;
}

.ayu-bento-layout--floating.ayu-bento-layout--width-default > .ayu-bento-layout__header :deep(.ayu-header--floating) {
  max-width: var(--container-max);
  margin-inline: auto;
}

.ayu-bento-layout--floating.ayu-bento-layout--width-narrow > .ayu-bento-layout__header :deep(.ayu-header--floating) {
  max-width: 760px;
  margin-inline: auto;
}

.ayu-bento-layout--floating.ayu-bento-layout--width-wide > .ayu-bento-layout__header :deep(.ayu-header--floating) {
  max-width: 1520px;
  margin-inline: auto;
}

.ayu-bento-layout--floating > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile {
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  box-shadow: var(--shadow-1);
}

.ayu-bento-layout--floating > .ayu-bento-layout__body > .ayu-bento-layout__grid > .ayu-bento-layout__tile--accent {
  background-color: color-mix(in srgb, var(--accent-primary) 10%, var(--surface-card-bg));
}

.ayu-bento-layout--floating > .ayu-bento-layout__footer {
  background: transparent;
  border-top: none;
  padding: 0 var(--page-margin) var(--space-4);
}

.ayu-bento-layout--floating.ayu-bento-layout--padded > .ayu-bento-layout__footer > .ayu-bento-layout__footer-inner {
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-1);
}

.ayu-bento-layout--floating > .ayu-bento-layout__bottom-nav {
  padding: 0 var(--space-3) max(var(--space-3), env(safe-area-inset-bottom));
}

.ayu-bento-layout--floating > .ayu-bento-layout__bottom-nav :deep(.ayu-bottom-nav--floating) {
  margin: 0 auto;
  width: 100%;
}

@container ayu-bento (width < 768px) {
  .ayu-bento-layout--floating > .ayu-bento-layout__header {
    padding: var(--space-2) var(--space-3) 0;
  }

  .ayu-bento-layout--floating > .ayu-bento-layout__footer {
    padding: 0 var(--space-3) var(--space-3);
  }
}
</style>
