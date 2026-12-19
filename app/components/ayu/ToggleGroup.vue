<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type ComponentPublicInstance,
} from 'vue'
import AyuIcon from './Icon.vue'

export interface ToggleOption {
  value: string
  label: string
  icon?: string
  iconOnly?: boolean
}

export type AyuToggleVariant = 'solid' | 'soft' | 'surface' | 'ghost'

const props = withDefaults(
  defineProps<{
    modelValue: string | string[]
    options: ToggleOption[]
    type?: 'single' | 'multiple'
    ariaLabel?: string
    size?: 'sm' | 'md'
    variant?: AyuToggleVariant
  }>(),
  {
    type: 'single',
    ariaLabel: 'Toggle options',
    size: 'md',
    variant: 'solid',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string | string[]]
}>()

const groupRef = ref<HTMLElement | null>(null)
const btnRefs = ref<(HTMLButtonElement | null)[]>([])

const indicatorLeft = ref(0)
const indicatorTop = ref(0)
const indicatorWidth = ref(0)
const indicatorHeight = ref(0)
const indicatorReady = ref(false)

let resizeObserver: ResizeObserver | null = null
let isMounted = false

const indicatorStyle = computed(() => ({
  transform: `translate(${indicatorLeft.value}px, ${indicatorTop.value}px)`,
  width: `${indicatorWidth.value}px`,
  height: `${indicatorHeight.value}px`,
  opacity: indicatorReady.value ? '1' : '0',
}))

function setBtnRef(el: Element | ComponentPublicInstance | null, idx: number) {
  btnRefs.value[idx] = el ? (el as HTMLButtonElement) : null
}

function isPressed(val: string): boolean {
  return Array.isArray(props.modelValue)
    ? props.modelValue.includes(val)
    : props.modelValue === val
}

function updateIndicator() {
  if (props.type !== 'single') {
    indicatorReady.value = false
    return
  }

  const activeIdx = props.options.findIndex((opt) => isPressed(opt.value))
  const activeEl = activeIdx >= 0 ? btnRefs.value[activeIdx] : null

  if (!activeEl || activeEl.offsetWidth === 0) {
    indicatorReady.value = false
    return
  }

  indicatorLeft.value = activeEl.offsetLeft
  indicatorTop.value = activeEl.offsetTop
  indicatorWidth.value = activeEl.offsetWidth
  indicatorHeight.value = activeEl.offsetHeight
  indicatorReady.value = true
}

function toggle(val: string) {
  if (props.type === 'multiple') {
    const current = Array.isArray(props.modelValue) ? props.modelValue : []
    const next = current.includes(val)
      ? current.filter((v) => v !== val)
      : [...current, val]
    emit('update:modelValue', next)
  } else {
    emit('update:modelValue', val)
  }
}

function onKeydown(index: number, event: KeyboardEvent) {
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    event.preventDefault()
    const nextIdx = (index + 1) % props.options.length
    btnRefs.value[nextIdx]?.focus()
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    event.preventDefault()
    const prevIdx = (index - 1 + props.options.length) % props.options.length
    btnRefs.value[prevIdx]?.focus()
  }
}

watch(
  () => props.modelValue,
  () => {
    void nextTick(updateIndicator)
  },
  { deep: true }
)

watch(
  () => props.options,
  (nextOptions) => {
    btnRefs.value.length = nextOptions.length
    void nextTick(updateIndicator)
  },
  { deep: true }
)

watch(
  () => [props.type, props.size, props.variant],
  () => {
    void nextTick(updateIndicator)
  }
)

onMounted(() => {
  isMounted = true
  void nextTick(updateIndicator)

  if (typeof ResizeObserver !== 'undefined' && groupRef.value) {
    resizeObserver = new ResizeObserver(() => {
      updateIndicator()
    })
    resizeObserver.observe(groupRef.value)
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
  <div
    ref="groupRef"
    role="group"
    :aria-label="ariaLabel"
    class="ayu-toggle-group"
    :class="[
      `ayu-toggle-group--${variant}`,
      { 'ayu-toggle-group--has-indicator': type === 'single' && indicatorReady },
    ]"
  >
    <span
      v-if="type === 'single'"
      class="ayu-toggle-group__indicator"
      :class="`ayu-toggle-group__indicator--${variant}`"
      :style="indicatorStyle"
      aria-hidden="true"
    />
    <button
      v-for="(opt, idx) in options"
      :key="opt.value"
      :ref="(el) => setBtnRef(el, idx)"
      type="button"
      :aria-pressed="isPressed(opt.value) ? 'true' : 'false'"
      :aria-label="opt.iconOnly ? opt.label : undefined"
      class="ayu-toggle-btn"
      :class="`ayu-toggle-btn--${size}`"
      @click="toggle(opt.value)"
      @keydown="onKeydown(idx, $event)"
    >
      <AyuIcon v-if="opt.icon" :name="opt.icon" size="sm" />
      <span v-if="!opt.iconOnly">{{ opt.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.ayu-toggle-group {
  position: relative;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  align-self: flex-start;
  width: fit-content;
  max-width: 100%;
  gap: var(--space-1);
  padding: calc(3px * var(--ayu-scaling));
  border-radius: var(--radius-toggle-group, var(--radius-control));
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
  transition:
    background-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

/* Track variants */
.ayu-toggle-group--solid {
  background-color: var(--surface-panel-bg);
  border-color: var(--border-default);
}

.ayu-toggle-group--soft {
  background-color: var(--surface-panel-bg);
  border-color: var(--border-subtle);
}

.ayu-toggle-group--surface {
  background-color: var(--surface-panel-bg);
  border-color: var(--border-default);
}

.ayu-toggle-group--ghost {
  background-color: transparent;
  border-color: transparent;
}

/* Sliding highlight pill (single mode) */
.ayu-toggle-group__indicator {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
  box-sizing: border-box;
  border: var(--border-width-thin) solid transparent;
  border-radius: var(--radius-toggle-item, var(--radius-control));
  pointer-events: none;
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    width 240ms cubic-bezier(0.22, 1, 0.36, 1),
    height 240ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ayu-toggle-group__indicator--solid {
  background-color: var(--accent-primary);
  border-color: transparent;
}

.ayu-toggle-group__indicator--soft {
  background-color: var(--accent-primary-soft);
  border-color: transparent;
}

.ayu-toggle-group__indicator--surface {
  background-color: var(--bg-elevated);
  border-color: var(--accent-primary);
  box-shadow: var(--shadow-1);
}

.ayu-toggle-group__indicator--ghost {
  background-color: var(--accent-primary-soft);
  border-color: transparent;
}

.ayu-toggle-btn {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  border: var(--border-width-thin) solid transparent;
  border-radius: var(--radius-toggle-item, var(--radius-control));
  background-color: transparent;
  color: var(--text-primary);
  font-family: var(--font-label);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  white-space: nowrap;
  transition:
    background-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ayu-toggle-btn--sm {
  padding: var(--space-1) var(--space-2);
  font-size: var(--text-label-sm);
  line-height: var(--text-label-sm-lh);
}

.ayu-toggle-btn--md {
  padding: var(--space-1) var(--space-3);
  font-size: var(--text-label-md);
  line-height: var(--text-label-md-lh);
}

.ayu-toggle-btn:hover:not([aria-pressed='true']) {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}

/* Active button variant styles (used in multiple mode and before indicator measurement) */
.ayu-toggle-group--solid .ayu-toggle-btn[aria-pressed='true'] {
  background-color: var(--accent-primary);
  border-color: transparent;
  color: var(--text-on-primary);
}

.ayu-toggle-group--solid .ayu-toggle-btn[aria-pressed='true']:hover {
  background-color: var(--accent-primary-hover);
}

.ayu-toggle-group--soft .ayu-toggle-btn[aria-pressed='true'] {
  background-color: var(--accent-primary-soft);
  border-color: transparent;
  color: var(--accent-text, var(--accent-primary));
}

.ayu-toggle-group--surface .ayu-toggle-btn[aria-pressed='true'] {
  background-color: var(--bg-elevated);
  border-color: var(--accent-primary);
  color: var(--accent-text, var(--accent-primary));
  box-shadow: var(--shadow-1);
}

.ayu-toggle-group--ghost .ayu-toggle-btn[aria-pressed='true'] {
  background-color: var(--accent-primary-soft);
  border-color: transparent;
  color: var(--accent-text, var(--accent-primary));
}

/* When the sliding indicator is active in single mode, let the indicator own the active chrome */
.ayu-toggle-group.ayu-toggle-group--has-indicator .ayu-toggle-btn[aria-pressed='true'],
.ayu-toggle-group.ayu-toggle-group--has-indicator .ayu-toggle-btn[aria-pressed='true']:hover {
  background-color: transparent;
  border-color: transparent;
  box-shadow: none;
}
</style>
