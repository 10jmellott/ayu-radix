<script setup lang="ts">
import { hasSlotContent } from '~/composables/slotContent'

export type AyuSplitRatio = '1:2' | '1:3' | '1:1' | '2:1'

withDefaults(
  defineProps<{
    ratio?: AyuSplitRatio
    reverseOnMobile?: boolean
    divided?: boolean
    floating?: boolean
    minHeight?: string
  }>(),
  {
    ratio: '1:2',
    reverseOnMobile: false,
    divided: true,
    floating: false,
    minHeight: 'auto',
  }
)
</script>

<template>
  <div
    class="ayu-split-layout"
    :class="[
      `ayu-split-layout--ratio-${ratio.replace(':', '-')}`,
      {
        'ayu-split-layout--reverse-mobile': reverseOnMobile,
        'ayu-split-layout--divided': divided,
        'ayu-split-layout--floating': floating,
      },
    ]"
    :style="{ minHeight }"
  >
    <div v-if="hasSlotContent($slots.header)" class="ayu-split-layout__header">
      <slot name="header" />
    </div>

    <div class="ayu-split-layout__grid">
      <section class="ayu-split-layout__primary">
        <slot name="primary" />
      </section>

      <section class="ayu-split-layout__secondary">
        <slot name="secondary">
          <slot />
        </slot>
      </section>
    </div>

    <div v-if="hasSlotContent($slots.footer)" class="ayu-split-layout__footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped>
.ayu-split-layout {
  container-type: inline-size;
  container-name: ayu-split;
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

.ayu-split-layout > .ayu-split-layout__header {
  position: relative;
  z-index: var(--z-sticky);
  flex-shrink: 0;
  border-bottom: var(--border-width-thin) solid var(--border-default);
}

.ayu-split-layout > .ayu-split-layout__footer {
  flex-shrink: 0;
  border-top: var(--border-width-thin) solid var(--border-default);
}

.ayu-split-layout > .ayu-split-layout__grid {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: grid;
  grid-template-columns: 1fr 2fr;
}

.ayu-split-layout--ratio-1-2 > .ayu-split-layout__grid {
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
}

.ayu-split-layout--ratio-1-3 > .ayu-split-layout__grid {
  grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
}

.ayu-split-layout--ratio-1-1 > .ayu-split-layout__grid {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.ayu-split-layout--ratio-2-1 > .ayu-split-layout__grid {
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
}

.ayu-split-layout > .ayu-split-layout__grid > .ayu-split-layout__primary,
.ayu-split-layout > .ayu-split-layout__grid > .ayu-split-layout__secondary {
  min-width: 0;
  min-height: 0;
  padding: var(--space-4);
}

.ayu-split-layout > .ayu-split-layout__grid > .ayu-split-layout__primary {
  background-color: var(--bg-panel);
}

.ayu-split-layout--divided > .ayu-split-layout__grid > .ayu-split-layout__primary {
  border-inline-end: var(--border-width-thin) solid var(--border-default);
}

@container ayu-split (max-width: 768px) {
  .ayu-split-layout > .ayu-split-layout__grid {
    grid-template-columns: 1fr !important;
  }

  .ayu-split-layout--divided > .ayu-split-layout__grid > .ayu-split-layout__primary {
    border-inline-end: none;
    border-bottom: var(--border-width-thin) solid var(--border-default);
  }

  .ayu-split-layout--reverse-mobile > .ayu-split-layout__grid > .ayu-split-layout__primary {
    order: 2;
  }

  .ayu-split-layout--reverse-mobile > .ayu-split-layout__grid > .ayu-split-layout__secondary {
    order: 1;
  }

  .ayu-split-layout--divided.ayu-split-layout--reverse-mobile > .ayu-split-layout__grid > .ayu-split-layout__primary {
    border-bottom: none;
    border-top: var(--border-width-thin) solid var(--border-default);
  }
}

/* Floating mode: header, primary, secondary, and footer float as rounded cards */
.ayu-split-layout--floating {
  padding: var(--space-3);
  gap: var(--space-3);
}

.ayu-split-layout--floating > .ayu-split-layout__header {
  border-bottom: none;
}

.ayu-split-layout--floating > .ayu-split-layout__header :deep(.ayu-header--floating) {
  margin: 0;
  width: 100%;
}

.ayu-split-layout--floating > .ayu-split-layout__footer {
  border-top: none;
}

.ayu-split-layout--floating > .ayu-split-layout__footer :deep(.ayu-status-bar--floating) {
  margin: 0;
  width: 100%;
}

.ayu-split-layout--floating > .ayu-split-layout__grid {
  gap: var(--space-3);
}

.ayu-split-layout--floating > .ayu-split-layout__grid > .ayu-split-layout__primary,
.ayu-split-layout--floating > .ayu-split-layout__grid > .ayu-split-layout__secondary {
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-1);
}

.ayu-split-layout--floating.ayu-split-layout--divided > .ayu-split-layout__grid > .ayu-split-layout__primary {
  border: var(--border-width-thin) solid var(--border-default);
}
</style>
