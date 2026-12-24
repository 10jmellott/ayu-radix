<script setup lang="ts">
import { onBeforeUnmount, ref, useId, watch } from 'vue'
import AyuIcon from './Icon.vue'
import { hasOpenModal, useModal } from '~/composables/useModal'
import { sizeAliasClasses, type AyuSizeAlias } from '~/composables/sizeAliases'

const props = withDefaults(
  defineProps<{
    side?: 'left' | 'right'
    title?: string
    label?: string
    variant?: 'ghost' | 'soft' | 'surface' | 'outline'
    size?: AyuSizeAlias
    floating?: boolean
    contained?: boolean
    teleportTo?: string | HTMLElement | null
  }>(),
  {
    side: 'left',
    title: 'Navigation',
    label: 'Toggle navigation menu',
    variant: 'ghost',
    size: 'md',
    floating: false,
    contained: false,
    teleportTo: undefined,
  }
)

const isOpen = defineModel<boolean>({ default: false })

const uid = useId()
const drawerId = `ayu-hmenu-${uid}`
const titleId = `ayu-hmenu-title-${uid}`
const panelRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)

function open() {
  isOpen.value = true
}

function close() {
  isOpen.value = false
}

function toggle() {
  isOpen.value = !isOpen.value
}

// Use full modal focus trap & scroll lock when teleported to body;
// in contained previews, handle Escape locally so the surrounding page stays interactive.
useModal(
  () => isOpen.value && !props.contained,
  panelRef,
  (event) => {
    event.preventDefault()
    close()
  }
)

function onContainedKeydown(event: KeyboardEvent) {
  if (
    event.key !== 'Escape' ||
    event.defaultPrevented ||
    hasOpenModal() ||
    !isOpen.value ||
    !props.contained
  ) {
    return
  }
  event.preventDefault()
  event.stopPropagation()
  close()
}

watch(
  () => isOpen.value && props.contained,
  (active, wasActive) => {
    if (typeof document === 'undefined') return
    if (active) {
      document.addEventListener('keydown', onContainedKeydown)
      return
    }
    document.removeEventListener('keydown', onContainedKeydown)
    if (wasActive && panelRef.value?.contains(document.activeElement)) {
      triggerRef.value?.focus()
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('keydown', onContainedKeydown)
  }
})
</script>

<template>
  <div class="ayu-hmenu" :class="{ 'ayu-hmenu--contained': contained }">
    <button
      ref="triggerRef"
      type="button"
      class="ayu-hmenu__trigger ayu-action"
      :class="[`ayu-action--${variant}`, ...sizeAliasClasses('ayu-hmenu__trigger', size)]"
      :aria-label="label"
      :aria-expanded="isOpen"
      :aria-controls="drawerId"
      @click="toggle"
    >
      <AyuIcon name="menu" :size="size === '1' || size === 'sm' ? 'sm' : size === '3' || size === 'lg' ? 'lg' : 'md'" />
    </button>

    <Teleport defer :to="teleportTo || 'body'" :disabled="contained && !teleportTo">
      <Transition name="ayu-hmenu">
        <div
          v-if="isOpen"
          class="ayu-hmenu__backdrop"
          :class="[
            `ayu-hmenu__backdrop--${side}`,
            { 'ayu-hmenu__backdrop--contained': contained },
          ]"
          @click.self="close"
        >
          <div
            :id="drawerId"
            ref="panelRef"
            role="dialog"
            :aria-modal="contained ? undefined : 'true'"
            :aria-labelledby="$slots.header ? undefined : titleId"
            :aria-label="$slots.header ? title : undefined"
            tabindex="-1"
            class="ayu-hmenu__panel"
            :class="[
              `ayu-hmenu__panel--${side}`,
              {
                'ayu-hmenu__panel--floating': floating,
                'ayu-hmenu__panel--contained': contained,
              },
            ]"
          >
            <header class="ayu-hmenu__head">
              <slot name="header" :close="close">
                <h2 :id="titleId" class="ayu-text-title-md ayu-hmenu__title">{{ title }}</h2>
              </slot>
              <button
                type="button"
                class="ayu-hmenu__close ayu-icon-action"
                aria-label="Close navigation menu"
                @click="close"
              >
                <AyuIcon name="close" size="md" />
              </button>
            </header>

            <div class="ayu-hmenu__body">
              <slot :close="close" />
            </div>

            <footer v-if="$slots.footer" class="ayu-hmenu__footer">
              <slot name="footer" :close="close" />
            </footer>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.ayu-hmenu {
  display: inline-flex;
  align-items: center;
}

.ayu-hmenu__trigger {
  padding: 0;
  flex-shrink: 0;
}

.ayu-hmenu__trigger--sm {
  width: var(--control-height-sm);
  height: var(--control-height-sm);
}

.ayu-hmenu__trigger--md {
  width: var(--control-height-md);
  height: var(--control-height-md);
}

.ayu-hmenu__trigger--lg {
  width: var(--control-height-lg);
  height: var(--control-height-lg);
}

.ayu-hmenu__backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  background-color: var(--bg-backdrop);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: stretch;
}

.ayu-hmenu__backdrop--left {
  justify-content: flex-start;
}

.ayu-hmenu__backdrop--right {
  justify-content: flex-end;
}

.ayu-hmenu__backdrop--contained {
  position: absolute;
  z-index: var(--z-popover);
  pointer-events: auto;
}

.ayu-hmenu__panel {
  width: min(300px, 84vw);
  height: 100dvh;
  max-height: 100dvh;
  background-color: var(--bg-elevated);
  border: var(--border-width-thin) solid var(--border-default);
  box-shadow: var(--shadow-4);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.ayu-hmenu__panel--contained {
  width: min(260px, 82%);
  height: 100%;
  max-height: 100%;
}

.ayu-hmenu__panel--left {
  border-inline-start: none;
  border-radius: 0 var(--radius-dialog) var(--radius-dialog) 0;
}

.ayu-hmenu__panel--right {
  border-inline-end: none;
  border-radius: var(--radius-dialog) 0 0 var(--radius-dialog);
}

.ayu-hmenu__panel--floating {
  margin: var(--space-3);
  height: calc(100dvh - 2 * var(--space-3));
  max-height: calc(100dvh - 2 * var(--space-3));
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-dialog);
}

.ayu-hmenu__panel--floating.ayu-hmenu__panel--contained {
  height: calc(100% - 2 * var(--space-3));
  max-height: calc(100% - 2 * var(--space-3));
}

.ayu-hmenu__panel:focus-visible {
  outline: none;
  box-shadow: var(--shadow-4);
}

.ayu-hmenu__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-bottom: var(--border-width-thin) solid var(--border-default);
  flex-shrink: 0;
}

.ayu-hmenu__title {
  margin: 0;
  color: var(--text-strong);
}

.ayu-hmenu__body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: var(--space-3);
}

.ayu-hmenu__footer {
  padding: var(--space-3) var(--space-4);
  border-top: var(--border-width-thin) solid var(--border-default);
  flex-shrink: 0;
}

/* Slide & fade enter / leave transitions for drawer and backdrop */
.ayu-hmenu-enter-active {
  transition: opacity var(--duration-surface-enter) var(--ease-out-expo);
}

.ayu-hmenu-leave-active {
  pointer-events: none;
  transition: opacity var(--duration-surface-exit) var(--ease-in-exit);
}

.ayu-hmenu-enter-active .ayu-hmenu__panel {
  transition: transform var(--duration-surface-enter) var(--ease-out-expo);
}

.ayu-hmenu-leave-active .ayu-hmenu__panel {
  transition: transform var(--duration-surface-exit) var(--ease-in-exit);
}

.ayu-hmenu-enter-from,
.ayu-hmenu-leave-to {
  opacity: 0;
}

.ayu-hmenu-enter-from .ayu-hmenu__panel--left,
.ayu-hmenu-leave-to .ayu-hmenu__panel--left {
  transform: translateX(calc(-100% - var(--space-3)));
}

.ayu-hmenu-enter-from .ayu-hmenu__panel--right,
.ayu-hmenu-leave-to .ayu-hmenu__panel--right {
  transform: translateX(calc(100% + var(--space-3)));
}
</style>
