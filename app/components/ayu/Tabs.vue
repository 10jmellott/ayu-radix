<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import AyuIcon from './Icon.vue'
import { rovingFocus } from '~/composables/rovingFocus'
import { useIndicator } from '~/composables/useIndicator'

export interface TabItem {
  id: string
  label: string
  icon?: string
  badge?: string | number
}

const props = withDefaults(
  defineProps<{
    modelValue: string
    tabs: TabItem[]
    ariaLabel?: string
    compact?: boolean
    lazy?: boolean
  }>(),
  {
    ariaLabel: 'Tabs',
    compact: false,
    lazy: false,
  }
)

const visitedTabs = ref<Set<string>>(new Set([props.modelValue]))

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const uid = useId()
const { root: tablistRef, style: indicatorStyle } = useIndicator('[aria-selected="true"]', [
  () => props.modelValue,
  () => props.tabs,
  () => props.compact,
])

function selectTab(id: string) {
  emit('update:modelValue', id)
}

function onKeydown(event: KeyboardEvent) {
  const next = rovingFocus(event, tablistRef.value, '[role="tab"]', 'x', true)
  const target = props.tabs[next]
  if (target) selectTab(target.id)
}

watch(
  () => props.modelValue,
  (nextId) => {
    if (nextId && !visitedTabs.value.has(nextId)) {
      visitedTabs.value = new Set(visitedTabs.value).add(nextId)
    }
  }
)
</script>

<template>
  <div class="ayu-tabs">
    <div
      ref="tablistRef"
      role="tablist"
      :aria-label="ariaLabel"
      class="ayu-tablist"
      :class="{ 'ayu-tablist--compact': compact }"
    >
      <button
        v-for="tab in tabs"
        :id="`${uid}-tab-${tab.id}`"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="tab.id === modelValue ? 'true' : 'false'"
        :aria-controls="`${uid}-panel-${tab.id}`"
        :tabindex="tab.id === modelValue ? 0 : -1"
        class="ayu-tab"
        :class="{ 'ayu-tab--compact': compact }"
        @click="selectTab(tab.id)"
        @keydown="onKeydown"
      >
        <AyuIcon v-if="tab.icon" :name="tab.icon" size="md" />
        <span>{{ tab.label }}</span>
        <span v-if="tab.badge !== undefined" class="ayu-tab__badge ayu-text-code-sm tabular-nums">
          {{ tab.badge }}
        </span>
      </button>
      <span
        class="ayu-tablist__indicator"
        aria-hidden="true"
        :style="indicatorStyle"
      />
    </div>

    <div
      v-for="tab in tabs"
      v-show="tab.id === modelValue"
      :id="`${uid}-panel-${tab.id}`"
      :key="`panel-${tab.id}`"
      role="tabpanel"
      :aria-labelledby="`${uid}-tab-${tab.id}`"
      :tabindex="0"
      class="ayu-tabpanel"
    >
      <slot v-if="!lazy || visitedTabs.has(tab.id)" :name="tab.id" />
    </div>
  </div>
</template>

<style scoped>
.ayu-tabs {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  width: 100%;
}

.ayu-tablist {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  border-bottom: var(--border-width-thin) solid var(--border-subtle);
}

.ayu-tablist--compact {
  gap: var(--space-1);
}

.ayu-tablist__indicator {
  position: absolute;
  bottom: -1px;
  left: 0;
  height: var(--border-width-strong);
  background-color: var(--accent-primary);
  border-radius: var(--radius-full);
  pointer-events: none;
  transition:
    transform 220ms var(--ease-out-expo),
    width 220ms var(--ease-out-expo),
    opacity 160ms var(--ease-out-expo);
}

.ayu-tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border: none;
  border-radius: var(--radius-tab, var(--radius-3)) var(--radius-tab, var(--radius-3)) 0 0;
  background-color: transparent;
  color: var(--text-primary);
  font-family: var(--font-label);
  font-size: var(--text-label-lg);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    color 200ms var(--ease-out-expo);
}

.ayu-tab--compact {
  padding: var(--space-1) var(--space-3);
  font-size: var(--text-label-md);
}

.ayu-tab:hover:not([aria-selected='true']) {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}

.ayu-tab[aria-selected='true'] {
  color: var(--accent-text, var(--accent-primary));
}

.ayu-tab__badge {
  padding: 0 var(--space-1);
  border-radius: var(--radius-badge);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
  color: var(--text-muted);
}

.ayu-tabpanel:focus-visible {
  outline: none;
  box-shadow: none;
}
</style>
