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
    void nextTick(updateIndicator)
  }
)

watch(
  () => props.tabs,
  (nextTabs) => {
    tabRefs.value.length = nextTabs.length
    void nextTick(updateIndicator)
  },
  { deep: true }
)

watch(
  () => props.compact,
  () => {
    void nextTick(updateIndicator)
  }
)

onMounted(() => {
  isMounted = true
  void nextTick(updateIndicator)

  if (typeof ResizeObserver !== 'undefined' && tablistRef.value) {
    resizeObserver = new ResizeObserver(() => {
      updateIndicator()
    })
    resizeObserver.observe(tablistRef.value)
  }

  if (typeof document !== 'undefined' && 'fonts' in document && document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (isMounted) updateIndicator()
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
    <div
      ref="tablistRef"
      role="tablist"
      :aria-label="ariaLabel"
      class="ayu-tablist"
      :class="{ 'ayu-tablist--compact': compact }"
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
