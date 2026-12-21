<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  watch,
  type ComponentPublicInstance,
} from 'vue'
import AyuIcon from './Icon.vue'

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
const tablistRef = ref<HTMLElement | null>(null)
const tabRefs = ref<(HTMLButtonElement | null)[]>([])

const indicatorLeft = ref(0)
const indicatorWidth = ref(0)
const indicatorVisible = ref(false)
const canScrollStart = ref(false)
const canScrollEnd = ref(false)

let resizeObserver: ResizeObserver | null = null
let isMounted = false

const indicatorStyle = computed(() => ({
  transform: `translateX(${indicatorLeft.value}px)`,
  width: `${indicatorWidth.value}px`,
  opacity: indicatorVisible.value ? '1' : '0',
}))

function setTabRef(el: Element | ComponentPublicInstance | null, idx: number) {
  tabRefs.value[idx] = el ? (el as HTMLButtonElement) : null
}

function updateIndicator() {
  const activeIdx = props.tabs.findIndex((tab) => tab.id === props.modelValue)
  const activeEl = activeIdx >= 0 ? tabRefs.value[activeIdx] : null

  if (!activeEl || activeEl.offsetWidth === 0) {
    indicatorVisible.value = false
    return
  }

  indicatorLeft.value = activeEl.offsetLeft
  indicatorWidth.value = activeEl.offsetWidth
  indicatorVisible.value = true
}

function updateScrollEdges() {
  const list = tablistRef.value
  if (!list) return
  const maxScroll = list.scrollWidth - list.clientWidth
  canScrollStart.value = list.scrollLeft > 1
  canScrollEnd.value = list.scrollLeft < maxScroll - 1
}

// Keep the active tab fully visible inside the horizontally scrolling tablist.
// Adjusts scrollLeft directly (not scrollIntoView) so the page never jumps vertically.
function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function revealActiveTab(behavior: ScrollBehavior = 'smooth') {
  const list = tablistRef.value
  const activeIdx = props.tabs.findIndex((tab) => tab.id === props.modelValue)
  const activeEl = activeIdx >= 0 ? tabRefs.value[activeIdx] : null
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

// Re-measure after any layout change (resize, tabs/labels changing, fonts loading)
// and keep the selection in view, since earlier tabs may have shifted it.
function refreshLayout() {
  updateIndicator()
  updateScrollEdges()
  revealActiveTab('auto')
}

function selectTab(id: string) {
  emit('update:modelValue', id)
}

function onKeydown(index: number, event: KeyboardEvent) {
  const total = props.tabs.length
  let nextIdx = -1
  if (event.key === 'ArrowRight') nextIdx = (index + 1) % total
  else if (event.key === 'ArrowLeft') nextIdx = (index - 1 + total) % total
  else if (event.key === 'Home') nextIdx = 0
  else if (event.key === 'End') nextIdx = total - 1

  if (nextIdx >= 0) {
    event.preventDefault()
    const target = props.tabs[nextIdx]
    if (target) {
      selectTab(target.id)
      tabRefs.value[nextIdx]?.focus()
    }
  }
}

watch(
  () => props.modelValue,
  (nextId) => {
    if (nextId && !visitedTabs.value.has(nextId)) {
      const next = new Set(visitedTabs.value)
      next.add(nextId)
      visitedTabs.value = next
    }
    void nextTick(() => {
      updateIndicator()
      revealActiveTab()
    })
  }
)

watch(
  () => props.tabs,
  (nextTabs) => {
    tabRefs.value.length = nextTabs.length
    void nextTick(refreshLayout)
  },
  { deep: true }
)

watch(
  () => props.compact,
  () => {
    void nextTick(refreshLayout)
  }
)

onMounted(() => {
  isMounted = true
  void nextTick(refreshLayout)

  if (typeof ResizeObserver !== 'undefined' && tablistRef.value) {
    resizeObserver = new ResizeObserver(() => {
      refreshLayout()
    })
    resizeObserver.observe(tablistRef.value)
  }

  if (typeof document !== 'undefined' && 'fonts' in document && document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (isMounted) refreshLayout()
    })
  }
})

onBeforeUnmount(() => {
  isMounted = false
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<template>
  <div class="ayu-tabs">
    <div class="ayu-tablist-track">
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
          :tabindex="tab.id === modelValue ? 0 : -1"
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
  -webkit-overflow-scrolling: touch;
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
  border-radius: var(--radius-tab, var(--radius-3)) var(--radius-tab, var(--radius-3)) 0 0;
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
