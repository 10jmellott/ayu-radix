<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import AyuIcon from './Icon.vue'
import { arrowStep, useItemRefs, wrapIndex } from '~/composables/useRovingFocus'
import { useSlidingIndicator } from '~/composables/useSlidingIndicator'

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
    hideTabs?: boolean
  }>(),
  {
    ariaLabel: 'Tabs',
    compact: false,
    lazy: false,
    hideTabs: false,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const uid = useId()
const tablistRef = ref<HTMLElement | null>(null)
const { items, setItem: setTabRef, focusItem } = useItemRefs<HTMLButtonElement>()

// Panels a lazy Tabs has shown so far; they stay mounted
const visitedTabs = ref(new Set([props.modelValue]))
const canScrollStart = ref(false)
const canScrollEnd = ref(false)

function activeTab() {
  return items[props.tabs.findIndex((tab) => tab.id === props.modelValue)]
}

// The one tab that Tab stops at: the selected one, or the first when none matches
const tabStop = computed(() => (props.tabs.find((tab) => tab.id === props.modelValue) ?? props.tabs[0])?.id)

const { box, measure, refresh } = useSlidingIndicator(tablistRef, activeTab, () => {
  updateScrollEdges()
  // Earlier tabs may have shifted the selected one out of view
  revealActiveTab('auto')
})

const indicatorStyle = computed(() => ({
  transform: `translateX(${box.left}px)`,
  width: `${box.width}px`,
  opacity: box.visible ? '1' : '0',
}))

function updateScrollEdges() {
  const list = tablistRef.value
  if (!list) return
  const maxScroll = list.scrollWidth - list.clientWidth
  canScrollStart.value = list.scrollLeft > 1
  canScrollEnd.value = list.scrollLeft < maxScroll - 1
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

// Keep the active tab fully visible inside the horizontally scrolling tablist.
// Adjusts scrollLeft directly (not scrollIntoView) so the page never jumps vertically.
function revealActiveTab(behavior: ScrollBehavior = 'smooth') {
  const list = tablistRef.value
  const activeEl = activeTab()
  if (!list || !activeEl || list.scrollWidth <= list.clientWidth) return

  const start = activeEl.offsetLeft
  const end = start + activeEl.offsetWidth
  // Breathing room around the revealed tab, clamped so a tab that fits is never clipped.
  const pad = Math.min(24, Math.max(0, (list.clientWidth - activeEl.offsetWidth) / 2))
  let target = list.scrollLeft
  if (start - pad < list.scrollLeft) target = start - pad
  else if (end + pad > list.scrollLeft + list.clientWidth) target = end + pad - list.clientWidth

  if (target !== list.scrollLeft) {
    const resolved: ScrollBehavior = prefersReducedMotion() ? 'auto' : behavior
    if (typeof list.scrollTo === 'function') list.scrollTo({ left: target, behavior: resolved })
    else list.scrollLeft = target
  }
}

function selectTab(id: string) {
  emit('update:modelValue', id)
}

function onKeydown(index: number, event: KeyboardEvent) {
  const total = props.tabs.length
  const step = arrowStep(event.key, 'horizontal')
  let next: number
  if (step) next = wrapIndex(index, step, total)
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = total - 1
  else return

  event.preventDefault()
  selectTab(props.tabs[next]!.id)
  focusItem(next)
}

watch(() => props.modelValue, (id) => visitedTabs.value.add(id))

watch(
  () => props.modelValue,
  () => {
    measure()
    revealActiveTab()
  },
  { flush: 'post' }
)

watch(() => [props.tabs, props.compact, props.hideTabs], refresh, { deep: true, flush: 'post' })
</script>

<template>
  <div class="ayu-tabs">
    <div v-show="!hideTabs" class="ayu-tablist-track">
      <div
        ref="tablistRef"
        role="tablist"
        :aria-label="ariaLabel"
        class="ayu-tablist"
        :class="{
          'ayu-tablist--compact': compact,
          'ayu-tablist--fade-start': canScrollStart,
          'ayu-tablist--fade-end': canScrollEnd,
        }"
        @scroll.passive="updateScrollEdges"
      >
        <button
          v-for="(tab, idx) in tabs"
          :id="`${uid}-tab-${tab.id}`"
          :key="tab.id"
          :ref="(el) => setTabRef(el, idx)"
          type="button"
          role="tab"
          :aria-selected="tab.id === modelValue ? 'true' : 'false'"
          :aria-controls="`${uid}-panel-${tab.id}`"
          :tabindex="tab.id === tabStop ? 0 : -1"
          class="ayu-tab"
          :class="{ 'ayu-tab--compact': compact }"
          @click="selectTab(tab.id)"
          @keydown="onKeydown(idx, $event)"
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
    </div>

    <div
      v-for="tab in tabs"
      v-show="tab.id === modelValue"
      :id="`${uid}-panel-${tab.id}`"
      :key="`panel-${tab.id}`"
      :role="hideTabs ? 'region' : 'tabpanel'"
      :aria-labelledby="!hideTabs ? `${uid}-tab-${tab.id}` : undefined"
      :aria-label="hideTabs ? tab.label : undefined"
      :tabindex="hideTabs ? undefined : 0"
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
  min-width: 0;
}

/*
 * Full-width underline that the selected tab's indicator slides along. It lives
 * outside the scrolling tablist, which would otherwise clip the overlap and fade
 * the line with its edge mask.
 */
.ayu-tablist-track {
  min-width: 0;
  border-bottom: var(--border-width-strong) solid var(--border-control);
}

/*
 * Single-row, horizontally scrolling tablist (Radix Themes behavior).
 * The bottom padding reserves the indicator's row and the matching negative
 * margin pulls that row onto the track, so both lines share the same pixels.
 */
.ayu-tablist {
  --tablist-fade: var(--space-6);
  position: relative;
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
  padding-bottom: var(--border-width-strong);
  margin-bottom: calc(-1 * var(--border-width-strong));
}

.ayu-tablist::-webkit-scrollbar {
  display: none;
}

.ayu-tablist--fade-start {
  mask-image: linear-gradient(to right, transparent, black var(--tablist-fade));
}

.ayu-tablist--fade-end {
  mask-image: linear-gradient(to left, transparent, black var(--tablist-fade));
}

.ayu-tablist--fade-start.ayu-tablist--fade-end {
  mask-image: linear-gradient(
    to right,
    transparent,
    black var(--tablist-fade),
    black calc(100% - var(--tablist-fade)),
    transparent
  );
}

.ayu-tablist--compact {
  gap: var(--space-1);
}

.ayu-tablist__indicator {
  position: absolute;
  bottom: 0;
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
  flex-shrink: 0;
  align-items: center;
  gap: var(--space-2);
  white-space: nowrap;
  padding: var(--space-2) var(--space-4);
  border: none;
  border-radius: var(--radius-tab) var(--radius-tab) 0 0;
  background-color: transparent;
  color: var(--text-tab-inactive);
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

/* Inset ring: the default outer focus ring would be clipped by the scroll container. */
.ayu-tab:focus-visible {
  box-shadow: inset 0 0 0 var(--border-width-strong) var(--focus-ring);
}

@media (hover: hover) {
  .ayu-tab:hover:not([aria-selected='true']) {
    background-color: var(--bg-hover);
    color: var(--text-strong);
  }
}

.ayu-tab[aria-selected='true'] {
  color: var(--accent-text);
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
