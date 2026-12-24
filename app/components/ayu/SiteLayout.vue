<script setup lang="ts">
import { hasSlotContent } from '~/composables/slotContent'

export type AyuSiteLayoutWidth = 'narrow' | 'default' | 'wide' | 'full'

withDefaults(
  defineProps<{
    maxWidth?: AyuSiteLayoutWidth
    stickyHeader?: boolean
    padded?: boolean
    showBottomNav?: 'mobile' | 'always' | 'never'
    minHeight?: string
  }>(),
  {
    maxWidth: 'default',
    stickyHeader: true,
    padded: true,
    showBottomNav: 'mobile',
    minHeight: '100dvh',
  }
)
</script>

<template>
  <div
    class="ayu-site-layout"
    :class="[
      `ayu-site-layout--width-${maxWidth}`,
      `ayu-site-layout--bottom-${showBottomNav}`,
      {
        'ayu-site-layout--sticky-header': stickyHeader,
        'ayu-site-layout--padded': padded,
      },
    ]"
    :style="{ minHeight }"
  >
    <div v-if="hasSlotContent($slots.header)" class="ayu-site-layout__header">
      <slot name="header" />
    </div>

    <div v-if="hasSlotContent($slots.hero)" class="ayu-site-layout__hero">
      <div class="ayu-site-layout__container">
        <slot name="hero" />
      </div>
    </div>

    <main class="ayu-site-layout__main">
      <div class="ayu-site-layout__container">
        <slot />
      </div>
    </main>

    <div v-if="hasSlotContent($slots.footer)" class="ayu-site-layout__footer">
      <div class="ayu-site-layout__container">
        <slot name="footer" />
      </div>
    </div>

    <div v-if="hasSlotContent($slots['bottom-nav']) && showBottomNav !== 'never'" class="ayu-site-layout__bottom-nav">
      <slot name="bottom-nav" />
    </div>
  </div>
</template>

<style scoped>
.ayu-site-layout {
  container-type: inline-size;
  container-name: ayu-site;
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

.ayu-site-layout__header {
  flex-shrink: 0;
  z-index: var(--z-sticky);
}

.ayu-site-layout--sticky-header .ayu-site-layout__header {
  position: sticky;
  top: 0;
}

.ayu-site-layout__hero {
  flex-shrink: 0;
  border-bottom: var(--border-width-thin) solid var(--border-default);
  background-color: var(--bg-panel);
}

.ayu-site-layout__main {
  flex: 1 1 auto;
  min-width: 0;
}

.ayu-site-layout__footer {
  flex-shrink: 0;
  border-top: var(--border-width-thin) solid var(--border-default);
  background-color: var(--bg-panel);
}

.ayu-site-layout__container {
  width: 100%;
  margin-inline: auto;
  min-width: 0;
}

.ayu-site-layout--width-narrow .ayu-site-layout__container {
  max-width: 760px;
}

.ayu-site-layout--width-default .ayu-site-layout__container {
  max-width: var(--container-max);
}

.ayu-site-layout--width-wide .ayu-site-layout__container {
  max-width: 1520px;
}

.ayu-site-layout--width-full .ayu-site-layout__container {
  max-width: none;
}

.ayu-site-layout--padded .ayu-site-layout__hero .ayu-site-layout__container {
  padding: var(--space-6) var(--page-margin);
}

.ayu-site-layout--padded .ayu-site-layout__main .ayu-site-layout__container {
  padding: var(--space-5) var(--page-margin);
}

.ayu-site-layout--padded .ayu-site-layout__footer .ayu-site-layout__container {
  padding: var(--space-4) var(--page-margin);
}

.ayu-site-layout__bottom-nav {
  position: sticky;
  bottom: 0;
  z-index: var(--z-sticky);
  flex-shrink: 0;
}

.ayu-site-layout--bottom-mobile .ayu-site-layout__bottom-nav {
  display: none;
}

@container ayu-site (max-width: 768px) {
  .ayu-site-layout--padded .ayu-site-layout__hero .ayu-site-layout__container {
    padding: var(--space-4);
  }

  .ayu-site-layout--padded .ayu-site-layout__main .ayu-site-layout__container {
    padding: var(--space-4);
  }

  .ayu-site-layout--padded .ayu-site-layout__footer .ayu-site-layout__container {
    padding: var(--space-3) var(--space-4);
  }

  .ayu-site-layout--bottom-mobile .ayu-site-layout__bottom-nav {
    display: block;
  }
}
</style>
