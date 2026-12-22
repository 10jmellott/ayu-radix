<script setup lang="ts">
import { ref, useId } from 'vue'
import { arrowStep, useItemRefs, wrapIndex } from '~/composables/useRovingFocus'
import AyuIcon from './Icon.vue'

export interface AccordionItem {
  id: string
  title: string
  content: string
}

const props = withDefaults(
  defineProps<{
    items: AccordionItem[]
    type?: 'single' | 'multiple'
    defaultOpen?: string[]
  }>(),
  {
    type: 'single',
    defaultOpen: () => [],
  }
)

const uid = useId()
const openIds = ref<string[]>([...props.defaultOpen])
const { setItem, focusItem } = useItemRefs<HTMLButtonElement>()

function isOpen(id: string) {
  return openIds.value.includes(id)
}

function toggle(id: string) {
  if (props.type === 'multiple') {
    openIds.value = isOpen(id)
      ? openIds.value.filter((v) => v !== id)
      : [...openIds.value, id]
  } else {
    openIds.value = isOpen(id) ? [] : [id]
  }
}

function onKeydown(index: number, event: KeyboardEvent) {
  const step = arrowStep(event.key, 'vertical')
  if (!step) return
  event.preventDefault()
  focusItem(wrapIndex(index, step, props.items.length))
}
</script>

<template>
  <div class="ayu-accordion">
    <div v-for="(item, idx) in items" :key="item.id" class="ayu-accordion__item">
      <h3 class="ayu-accordion__heading">
        <button
          :id="`${uid}-trigger-${item.id}`"
          :ref="(el) => setItem(el, idx)"
          type="button"
          class="ayu-accordion__trigger"
          :aria-expanded="isOpen(item.id)"
          :aria-controls="`${uid}-panel-${item.id}`"
          @click="toggle(item.id)"
          @keydown="onKeydown(idx, $event)"
        >
          <span class="ayu-text-label-md ayu-strong">{{ item.title }}</span>
          <AyuIcon
            name="chevronDown"
            size="sm"
            class="ayu-accordion__chevron ayu-muted"
            :class="{ 'ayu-accordion__chevron--open': isOpen(item.id) }"
          />
        </button>
      </h3>
      <div
        :id="`${uid}-panel-${item.id}`"
        role="region"
        :aria-labelledby="`${uid}-trigger-${item.id}`"
        :aria-hidden="!isOpen(item.id)"
        :inert="!isOpen(item.id)"
        class="ayu-accordion__panel ayu-disclosure"
        :class="{ 'ayu-accordion__panel--open ayu-disclosure--open': isOpen(item.id) }"
      >
        <div class="ayu-disclosure__inner">
          <div class="ayu-accordion__content ayu-text-body-sm ayu-muted">
            {{ item.content }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ayu-accordion {
  border-radius: var(--radius-panel);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--surface-panel-bg);
  overflow: hidden;
}

.ayu-accordion__item + .ayu-accordion__item {
  border-top: var(--border-width-thin) solid var(--border-subtle);
}

.ayu-accordion__heading {
  margin: 0;
}

.ayu-accordion__trigger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: none;
  background: transparent;
  color: var(--text-strong);
  text-align: left;
  cursor: pointer;
  transition: background-color var(--duration-hover) var(--ease-out-expo);
}

@media (hover: hover) {
  .ayu-accordion__trigger:hover {
    background-color: var(--bg-hover);
  }
}

.ayu-accordion__chevron {
  transition: transform 220ms var(--ease-out-expo);
}

.ayu-accordion__chevron--open {
  transform: rotate(180deg);
}

.ayu-accordion__content {
  padding: var(--space-3) var(--space-4) var(--space-4);
  border-top: var(--border-width-thin) solid var(--border-subtle);
}
</style>
