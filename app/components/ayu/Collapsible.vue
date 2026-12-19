<script setup lang="ts">
import { ref, useId } from 'vue'
import AyuIcon from './Icon.vue'

const props = withDefaults(
  defineProps<{
    title: string
    defaultOpen?: boolean
  }>(),
  {
    defaultOpen: true,
  }
)

const open = ref(props.defaultOpen)
const uid = useId()
</script>

<template>
  <div class="ayu-collapsible">
    <div class="ayu-collapsible__header">
      <span class="ayu-text-label-md ayu-strong">{{ title }}</span>
      <button
        type="button"
        class="ayu-collapsible__trigger"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="`ayu-coll-${uid}`"
        aria-label="Toggle collapsible content"
        @click="open = !open"
      >
        <AyuIcon :name="open ? 'unfoldLess' : 'unfoldMore'" size="sm" />
      </button>
    </div>

    <div v-if="$slots.pinned" class="ayu-collapsible__pinned">
      <slot name="pinned" />
    </div>

    <div
      :id="`ayu-coll-${uid}`"
      class="ayu-collapsible__panel"
      :class="{ 'ayu-collapsible__panel--open': open }"
      :aria-hidden="open ? 'false' : 'true'"
      :inert="!open ? true : undefined"
    >
      <div class="ayu-collapsible__panel-inner">
        <div class="ayu-collapsible__extra">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ayu-collapsible {
  display: flex;
  flex-direction: column;
}

.ayu-collapsible__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.ayu-collapsible__pinned {
  margin-top: var(--space-2);
}

.ayu-collapsible__trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--control-height-sm);
  height: var(--control-height-sm);
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--surface-panel-bg);
  color: var(--text-primary);
  cursor: pointer;
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    color var(--duration-hover) var(--ease-out-expo);
}

.ayu-collapsible__trigger:hover {
  background-color: var(--bg-hover);
  border-color: var(--border-hover);
  color: var(--text-strong);
}

.ayu-collapsible__panel {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 220ms var(--ease-out-expo),
    opacity 180ms var(--ease-out-expo);
}

.ayu-collapsible__panel--open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.ayu-collapsible__panel-inner {
  overflow: hidden;
  min-height: 0;
}

.ayu-collapsible__extra {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-top: var(--space-2);
}
</style>
