<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { hasSlotContent } from '~/composables/slotContent'
import { hasOpenModal, useModal } from '~/composables/useModal'

const props = withDefaults(
  defineProps<{
    showSidebar?: boolean
    showToolbar?: boolean
    showInspector?: boolean
    showPanel?: boolean
    framed?: boolean
    floating?: boolean
    minHeight?: string
    contained?: boolean
  }>(),
  {
    showSidebar: true,
    showToolbar: true,
    showInspector: true,
    showPanel: false,
    framed: false,
    floating: false,
    minHeight: '100dvh',
    contained: false,
  }
)

const sidebarOpen = defineModel<boolean>('sidebarOpen', { default: false })

const rootRef = ref<HTMLElement | null>(null)
const sidebarRef = ref<HTMLElement | null>(null)
const isMobile = ref(false)
const isModalDrawer = computed(() =>
  Boolean(sidebarOpen.value && isMobile.value && !props.contained && sidebarRef.value)
)
let observer: ResizeObserver | null = null
let containedReturnFocus: HTMLElement | null = null

function updateWidth(width: number) {
  isMobile.value = width < 720
  if (!isMobile.value && sidebarOpen.value) {
    sidebarOpen.value = false
  }
}

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value
}

function closeSidebar() {
  sidebarOpen.value = false
}

useModal(
  () => isModalDrawer.value,
  sidebarRef,
  (event) => {
    event.preventDefault()
    closeSidebar()
  }
)

function onContainedKeydown(event: KeyboardEvent) {
  if (
    event.key !== 'Escape' ||
    event.defaultPrevented ||
    hasOpenModal() ||
    !sidebarOpen.value ||
    !isMobile.value ||
    !props.contained
  ) {
    return
  }
  event.preventDefault()
  closeSidebar()
}

watch(
  () => sidebarOpen.value && isMobile.value && props.contained,
  (active, wasActive) => {
    if (typeof document === 'undefined') return
    if (active) {
      const current = document.activeElement
      containedReturnFocus =
        current instanceof HTMLElement && !sidebarRef.value?.contains(current) ? current : null
      document.addEventListener('keydown', onContainedKeydown)
      return
    }
    document.removeEventListener('keydown', onContainedKeydown)
    if (wasActive && sidebarRef.value?.contains(document.activeElement)) {
      containedReturnFocus?.focus()
    }
    containedReturnFocus = null
  },
  { immediate: true }
)

onMounted(() => {
  const el = rootRef.value
  if (!el) return
  if (el.clientWidth > 0) updateWidth(el.clientWidth)
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width
      if (w !== undefined && w > 0) updateWidth(w)
    })
    observer.observe(el)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  if (typeof document !== 'undefined') {
    document.removeEventListener('keydown', onContainedKeydown)
  }
})
</script>

<template>
  <div
    ref="rootRef"
    class="ayu-desktop-layout"
    :class="{
      'ayu-desktop-layout--framed': framed,
      'ayu-desktop-layout--floating': floating,
      'ayu-desktop-layout--contained': contained,
      'ayu-desktop-layout--drawer-open': sidebarOpen,
    }"
    :style="{ minHeight }"
  >
    <div v-if="hasSlotContent($slots.menubar, { toggleSidebar, sidebarOpen, isMobile })" class="ayu-desktop-layout__menubar">
      <slot name="menubar" :toggle-sidebar="toggleSidebar" :sidebar-open="sidebarOpen" :is-mobile="isMobile" />
    </div>

    <div v-if="showToolbar && hasSlotContent($slots.toolbar)" class="ayu-desktop-layout__toolbar">
      <slot name="toolbar" />
    </div>

    <div class="ayu-desktop-layout__workbench">
      <div
        v-if="hasSlotContent($slots['activity-bar'])"
        class="ayu-desktop-layout__activity"
      >
        <slot name="activity-bar" />
      </div>

      <Transition name="ayu-backdrop">
        <div
          v-if="showSidebar && hasSlotContent($slots.sidebar, { closeSidebar }) && sidebarOpen && isMobile"
          class="ayu-desktop-layout__backdrop"
          aria-hidden="true"
          @click="closeSidebar"
        />
      </Transition>

      <aside
        v-if="showSidebar && hasSlotContent($slots.sidebar, { closeSidebar })"
        ref="sidebarRef"
        class="ayu-desktop-layout__sidebar"
        :class="{ 'ayu-desktop-layout__sidebar--open': sidebarOpen }"
        :role="isModalDrawer ? 'dialog' : undefined"
        :aria-modal="isModalDrawer ? 'true' : undefined"
        :tabindex="isModalDrawer ? -1 : undefined"
        aria-label="Explorer sidebar"
      >
        <slot name="sidebar" :close-sidebar="closeSidebar" />
      </aside>

      <div class="ayu-desktop-layout__center">
        <main class="ayu-desktop-layout__workspace">
          <slot />
        </main>

        <section
          v-if="showPanel && hasSlotContent($slots.panel)"
          class="ayu-desktop-layout__panel"
          aria-label="Output panel"
        >
          <slot name="panel" />
        </section>
      </div>

      <aside
        v-if="showInspector && hasSlotContent($slots.inspector)"
        class="ayu-desktop-layout__inspector"
        aria-label="Inspector"
      >
        <slot name="inspector" />
      </aside>
    </div>

    <div v-if="hasSlotContent($slots['status-bar'])" class="ayu-desktop-layout__status">
      <slot name="status-bar" />
    </div>
  </div>
</template>

<style scoped>
.ayu-desktop-layout {
  container-type: inline-size;
  container-name: ayu-desktop;
  position: relative;
  isolation: isolate;
  z-index: 0;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  background-color: var(--bg-canvas);
  color: var(--text-primary);
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    color var(--duration-theme-switch) var(--ease-out-expo);
}

.ayu-desktop-layout--framed {
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-2);
}

.ayu-desktop-layout--framed > :first-child {
  border-start-start-radius: calc(var(--radius-card) - 1px);
  border-start-end-radius: calc(var(--radius-card) - 1px);
}

.ayu-desktop-layout--framed > :last-child {
  border-end-start-radius: calc(var(--radius-card) - 1px);
  border-end-end-radius: calc(var(--radius-card) - 1px);
  overflow: hidden;
}

.ayu-desktop-layout > .ayu-desktop-layout__menubar {
  position: relative;
  z-index: var(--z-dropdown);
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-2);
  background-color: var(--bg-panel);
  border-bottom: var(--border-width-thin) solid var(--border-default);
  min-width: 0;
}

.ayu-desktop-layout > .ayu-desktop-layout__toolbar {
  position: relative;
  z-index: calc(var(--z-dropdown) - 1);
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  background-color: var(--bg-elevated);
  border-bottom: var(--border-width-thin) solid var(--border-default);
  min-width: 0;
}

.ayu-desktop-layout > .ayu-desktop-layout__workbench {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  align-items: stretch;
}

.ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__activity {
  flex: 0 0 calc(46px * var(--ayu-scaling));
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding-block: var(--space-2);
  background-color: var(--bg-panel);
  border-inline-end: var(--border-width-thin) solid var(--border-default);
}

.ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__sidebar {
  flex: 0 0 228px;
  width: 228px;
  min-width: 0;
  padding: var(--space-2);
  background-color: var(--bg-elevated);
  border-inline-end: var(--border-width-thin) solid var(--border-default);
  overflow-y: auto;
}

.ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__center {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__center > .ayu-desktop-layout__workspace {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  padding: var(--space-4);
  overflow: auto;
}

.ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__center > .ayu-desktop-layout__panel {
  flex: 0 0 132px;
  min-width: 0;
  padding: var(--space-3);
  background-color: var(--bg-panel);
  border-top: var(--border-width-thin) solid var(--border-default);
  overflow: auto;
}

.ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__inspector {
  flex: 0 0 240px;
  width: 240px;
  min-width: 0;
  padding: var(--space-3);
  background-color: var(--bg-elevated);
  border-inline-start: var(--border-width-thin) solid var(--border-default);
  overflow-y: auto;
}

.ayu-desktop-layout > .ayu-desktop-layout__status {
  flex-shrink: 0;
  z-index: var(--z-sticky);
}

.ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__backdrop {
  position: fixed;
  inset: 0;
  z-index: calc(var(--z-popover) - 1);
  background-color: var(--bg-backdrop);
  backdrop-filter: blur(2px);
}

.ayu-desktop-layout--contained > .ayu-desktop-layout__workbench > .ayu-desktop-layout__backdrop {
  position: absolute;
}

/* Tablet: hide inspector sidebar to preserve workspace width */
@container ayu-desktop (width < 1024px) {
  .ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__inspector {
    display: none;
  }

  .ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__sidebar {
    flex-basis: 196px;
    width: 196px;
  }
}

/* Mobile / narrow: sidebar becomes a slide-over drawer, activity bar stays compact */
@container ayu-desktop (width < 720px) {
  .ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__activity {
    flex: 0 0 calc(40px * var(--ayu-scaling));
    padding-block: var(--space-1);
  }

  .ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__sidebar {
    position: fixed;
    inset-block: 0;
    inset-inline-start: 0;
    z-index: var(--z-popover);
    width: min(260px, 82vw);
    flex-basis: auto;
    box-shadow: var(--shadow-4);
    transform: translateX(-100%);
    visibility: hidden;
    transition:
      transform var(--duration-surface-exit) var(--ease-in-exit),
      visibility 0s var(--duration-surface-exit);
  }

  .ayu-desktop-layout--contained > .ayu-desktop-layout__workbench > .ayu-desktop-layout__sidebar {
    position: absolute;
    width: min(230px, 78%);
  }

  .ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__sidebar.ayu-desktop-layout__sidebar--open {
    transform: translateX(0);
    visibility: visible;
    transition:
      transform var(--duration-surface-enter) var(--ease-out-expo),
      visibility 0s;
  }

  .ayu-desktop-layout > .ayu-desktop-layout__workbench > .ayu-desktop-layout__center > .ayu-desktop-layout__workspace {
    padding: var(--space-3);
  }
}

/* Floating mode: workbench chrome panes float as detached rounded cards */
.ayu-desktop-layout--floating {
  padding: var(--space-3);
  gap: var(--space-3);
}

.ayu-desktop-layout--floating > .ayu-desktop-layout__menubar,
.ayu-desktop-layout--floating > .ayu-desktop-layout__toolbar,
.ayu-desktop-layout--floating > .ayu-desktop-layout__workbench > .ayu-desktop-layout__activity,
.ayu-desktop-layout--floating > .ayu-desktop-layout__workbench > .ayu-desktop-layout__sidebar,
.ayu-desktop-layout--floating > .ayu-desktop-layout__workbench > .ayu-desktop-layout__center > .ayu-desktop-layout__panel,
.ayu-desktop-layout--floating > .ayu-desktop-layout__workbench > .ayu-desktop-layout__inspector {
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-2);
}

.ayu-desktop-layout--floating > .ayu-desktop-layout__workbench,
.ayu-desktop-layout--floating > .ayu-desktop-layout__workbench > .ayu-desktop-layout__center {
  gap: var(--space-3);
}

.ayu-desktop-layout--floating > .ayu-desktop-layout__workbench > .ayu-desktop-layout__center > .ayu-desktop-layout__workspace {
  padding: var(--space-2);
}

.ayu-desktop-layout--floating > .ayu-desktop-layout__status :deep(.ayu-status-bar--floating) {
  margin: 0;
  width: 100%;
}

@container ayu-desktop (width < 720px) {
  .ayu-desktop-layout--floating > .ayu-desktop-layout__workbench > .ayu-desktop-layout__sidebar {
    inset-block: var(--space-3);
    inset-inline-start: var(--space-3);
    transform: translateX(calc(-100% - var(--space-4)));
  }

  .ayu-desktop-layout--floating > .ayu-desktop-layout__workbench > .ayu-desktop-layout__sidebar.ayu-desktop-layout__sidebar--open {
    transform: translateX(0);
  }
}
</style>
