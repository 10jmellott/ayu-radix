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
        class="ayu-collapsible__trigger ayu-trigger"
        :aria-expanded="open"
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
      class="ayu-collapsible__panel ayu-disclosure"
      :class="{ 'ayu-collapsible__panel--open ayu-disclosure--open': open }"
      :aria-hidden="!open"
      :inert="!open"
    >
      <div class="ayu-disclosure__inner">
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
  justify-content: center;
  width: var(--control-height-sm);
  height: var(--control-height-sm);
}

.ayu-collapsible__extra {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-top: var(--space-2);
}
</style>
