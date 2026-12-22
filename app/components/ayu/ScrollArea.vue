<script setup lang="ts">
export type AyuScrollOrientation = 'vertical' | 'horizontal' | 'both'
export type AyuScrollType = 'auto' | 'always' | 'hover'

withDefaults(
  defineProps<{
    maxHeight?: string
    maxWidth?: string
    orientation?: AyuScrollOrientation
    type?: AyuScrollType
  }>(),
  {
    maxHeight: '160px',
    maxWidth: undefined,
    orientation: 'vertical',
    type: 'auto',
  }
)
</script>

<template>
  <div
    class="ayu-scroll-area"
    :class="[
      `ayu-scroll-area--${orientation}`,
      `ayu-scroll-area--type-${type}`,
    ]"
    :style="{ maxHeight, maxWidth }"
    tabindex="0"
  >
    <slot />
  </div>
</template>

<style scoped>
.ayu-scroll-area {
  width: 100%;
  border-radius: var(--radius-panel);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--surface-panel-bg);
  scrollbar-width: thin;
  scrollbar-color: var(--border-control) transparent;
  transition: border-color var(--duration-hover) var(--ease-out-expo);
}

.ayu-scroll-area:focus-visible {
  border-color: var(--border-hover);
  scrollbar-color: var(--border-hover) var(--surface-panel-bg);
}

@media (hover: hover) {
  .ayu-scroll-area:hover {
    border-color: var(--border-hover);
    scrollbar-color: var(--border-hover) var(--surface-panel-bg);
  }
}

.ayu-scroll-area--vertical {
  overflow-y: auto;
  overflow-x: hidden;
}

.ayu-scroll-area--horizontal {
  overflow-x: auto;
  overflow-y: hidden;
}

.ayu-scroll-area--both {
  overflow: auto;
}

/* Always show scrollbars along active axes */
.ayu-scroll-area--type-always.ayu-scroll-area--vertical {
  overflow-y: scroll;
}

.ayu-scroll-area--type-always.ayu-scroll-area--horizontal {
  overflow-x: scroll;
}

.ayu-scroll-area--type-always.ayu-scroll-area--both {
  overflow: scroll;
}

/* Hover-only scrollbar visibility */
.ayu-scroll-area--type-hover {
  scrollbar-color: transparent transparent;
}

/* Not limited to hover devices: touch has no other way to reveal this scrollbar */
.ayu-scroll-area--type-hover:hover,
.ayu-scroll-area--type-hover:focus-within {
  scrollbar-color: var(--border-hover) transparent;
}

/* Crisp WebKit/Chromium scrollbar styling */
.ayu-scroll-area::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.ayu-scroll-area::-webkit-scrollbar-track {
  background: transparent;
  border-radius: var(--radius-pill);
}

.ayu-scroll-area::-webkit-scrollbar-thumb {
  background-color: var(--border-control);
  border-radius: var(--radius-pill);
  border: 2px solid transparent;
  background-clip: content-box;
}

@media (hover: hover) {
  .ayu-scroll-area::-webkit-scrollbar-thumb:hover {
    background-color: var(--border-hover);
  }
}

.ayu-scroll-area::-webkit-scrollbar-corner {
  background: transparent;
}

.ayu-scroll-area--type-hover::-webkit-scrollbar-thumb {
  background-color: transparent;
}

.ayu-scroll-area--type-hover:hover::-webkit-scrollbar-thumb,
.ayu-scroll-area--type-hover:focus-within::-webkit-scrollbar-thumb {
  background-color: var(--border-hover);
}
</style>
