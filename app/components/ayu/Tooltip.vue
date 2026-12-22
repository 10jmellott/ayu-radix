<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import { tabbableElements } from '~/composables/focusable'

withDefaults(
  defineProps<{
    content: string
    placement?: 'top' | 'bottom'
  }>(),
  {
    placement: 'top',
  }
)

const visible = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const tooltipId = `ayu-tt-${useId()}`

/** Ids describing `el`, other than this tooltip's */
function descriptionIds(el: HTMLElement) {
  return (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((id) => id && id !== tooltipId)
}

function setDescription(el: HTMLElement, ids: string[]) {
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' '))
  else el.removeAttribute('aria-describedby')
}

// Screen readers read a description only from the element that has focus, so it goes on the
// control inside the slot rather than on the wrapper around it
watch(
  visible,
  (isVisible, _was, onCleanup) => {
    const wrapper = triggerRef.value
    if (!isVisible || !wrapper) return
    const control = tabbableElements(wrapper)[0] ?? wrapper
    const describe = () => setDescription(control, [...descriptionIds(control), tooltipId])
    describe()
    // The control may set its own description meanwhile, such as an input that gains an error
    const observer = new MutationObserver(() => {
      if (!control.getAttribute('aria-describedby')?.split(/\s+/).includes(tooltipId)) describe()
    })
    observer.observe(control, { attributeFilter: ['aria-describedby'] })
    onCleanup(() => {
      observer.disconnect()
      setDescription(control, descriptionIds(control))
    })
  },
  { flush: 'post' }
)

// A tap also fires enter events and can focus the control, which would leave the tooltip open
// until the next tap elsewhere
function onPointerEnter(event: PointerEvent) {
  if (event.pointerType !== 'touch') visible.value = true
}

function onFocusIn(event: FocusEvent) {
  if ((event.target as HTMLElement).matches(':focus-visible')) visible.value = true
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') visible.value = false
}
</script>

<template>
  <span
    class="ayu-tooltip-wrap"
    @pointerenter="onPointerEnter"
    @pointerleave="visible = false"
    @focusin="onFocusIn"
    @focusout="visible = false"
    @keydown="onKeydown"
  >
    <span ref="triggerRef" class="ayu-tooltip-trigger">
      <slot />
    </span>
    <span
      v-if="visible"
      :id="tooltipId"
      role="tooltip"
      class="ayu-tooltip ayu-anim-tooltip ayu-text-body-sm"
      :class="`ayu-tooltip--${placement}`"
    >
      {{ content }}
    </span>
  </span>
</template>

<style scoped>
.ayu-tooltip-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.ayu-tooltip-trigger {
  display: inline-flex;
}

.ayu-tooltip {
  position: absolute;
  left: 50%;
  /* `translate` composes with the enter animation's `transform: scale()`;
     a `transform: translateX(-50%)` here would be overridden by the keyframes. */
  translate: -50% 0;
  z-index: var(--z-tooltip);
  white-space: nowrap;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-badge);
  background-color: var(--tooltip-bg);
  color: var(--tooltip-text);
  box-shadow: var(--shadow-2);
  pointer-events: none;
}

.ayu-tooltip--top {
  bottom: calc(100% + var(--space-2));
}

.ayu-tooltip--bottom {
  top: calc(100% + var(--space-2));
}
</style>
