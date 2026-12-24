<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { hasSlotContent } from '~/composables/slotContent'
import { hasOpenModal, useModal } from '~/composables/useModal'

export type AyuSidebarWidth = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    sidebarCollapsed?: boolean
    sidebarWidth?: AyuSidebarWidth
    sidebarSide?: 'left' | 'right'
    stickyHeader?: boolean
    floating?: boolean
    minHeight?: string
    contained?: boolean
  }>(),
  {
    sidebarCollapsed: false,
    sidebarWidth: 'md',
    sidebarSide: 'left',
    stickyHeader: true,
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
  isMobile.value = width < 768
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
    class="ayu-sidebar-layout"
    :class="[
      `ayu-sidebar-layout--w-${sidebarWidth}`,
      `ayu-sidebar-layout--side-${sidebarSide}`,
      {
        'ayu-sidebar-layout--collapsed': sidebarCollapsed,
        'ayu-sidebar-layout--sticky-header': stickyHeader,
        'ayu-sidebar-layout--floating': floating,
        'ayu-sidebar-layout--drawer-open': sidebarOpen,
        'ayu-sidebar-layout--contained': contained,
      },
    ]"
    :style="{ minHeight }"
  >
    <div v-if="hasSlotContent($slots.header, { toggleSidebar, sidebarOpen, isMobile })" class="ayu-sidebar-layout__header">
      <slot name="header" :toggle-sidebar="toggleSidebar" :sidebar-open="sidebarOpen" :is-mobile="isMobile" />
    </div>

    <div class="ayu-sidebar-layout__body">
      <Transition name="ayu-backdrop">
        <div
          v-if="hasSlotContent($slots.sidebar, { closeSidebar, collapsed: sidebarCollapsed && !isMobile, isMobile }) && sidebarOpen && isMobile"
          class="ayu-sidebar-layout__backdrop"
          aria-hidden="true"
          @click="closeSidebar"
        />
      </Transition>

      <aside
        v-if="hasSlotContent($slots.sidebar, { closeSidebar, collapsed: sidebarCollapsed && !isMobile, isMobile })"
        ref="sidebarRef"
        class="ayu-sidebar-layout__sidebar"
        :class="{
          'ayu-sidebar-layout__sidebar--open': sidebarOpen,
          'ayu-sidebar-layout__sidebar--drawer': isMobile,
        }"
        :role="isModalDrawer ? 'dialog' : undefined"
        :aria-modal="isModalDrawer ? 'true' : undefined"
        :tabindex="isModalDrawer ? -1 : undefined"
        aria-label="Sidebar"
      >
        <slot name="sidebar" :close-sidebar="closeSidebar" :collapsed="sidebarCollapsed && !isMobile" :is-mobile="isMobile" />
      </aside>

      <main class="ayu-sidebar-layout__main">
        <slot />
      </main>

      <aside v-if="hasSlotContent($slots.aside)" class="ayu-sidebar-layout__aside" aria-label="Complementary content">
        <slot name="aside" />
      </aside>
    </div>

    <div v-if="hasSlotContent($slots.footer)" class="ayu-sidebar-layout__footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped>
.ayu-sidebar-layout {
  container-type: inline-size;
  container-name: ayu-sidebar;
  --ayu-sidebar-w: 248px;
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  background-color: var(--bg-canvas);
  color: var(--text-primary);
  overflow-x: clip;
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    color var(--duration-theme-switch) var(--ease-out-expo);
}

.ayu-sidebar-layout--w-sm {
  --ayu-sidebar-w: 220px;
}

.ayu-sidebar-layout--w-md {
  --ayu-sidebar-w: 248px;
}

.ayu-sidebar-layout--w-lg {
  --ayu-sidebar-w: 300px;
}

.ayu-sidebar-layout--collapsed {
  --ayu-sidebar-w: 60px;
}

.ayu-sidebar-layout > .ayu-sidebar-layout__header {
  flex-shrink: 0;
  z-index: var(--z-sticky);
}

.ayu-sidebar-layout--sticky-header > .ayu-sidebar-layout__header {
  position: sticky;
  top: 0;
}

.ayu-sidebar-layout > .ayu-sidebar-layout__body {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  align-items: stretch;
}

.ayu-sidebar-layout--side-right > .ayu-sidebar-layout__body {
  flex-direction: row-reverse;
}

.ayu-sidebar-layout > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar {
  flex: 0 0 var(--ayu-sidebar-w);
  width: var(--ayu-sidebar-w);
  padding: var(--space-3);
  background-color: var(--bg-panel);
  border-inline-end: var(--border-width-thin) solid var(--border-default);
  overflow-y: auto;
  min-width: 0;
  transition:
    width var(--duration-surface-enter) var(--ease-out-expo),
    flex-basis var(--duration-surface-enter) var(--ease-out-expo),
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    border-color var(--duration-theme-switch) var(--ease-out-expo);
}

.ayu-sidebar-layout--side-right > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar {
  border-inline-end: none;
  border-inline-start: var(--border-width-thin) solid var(--border-default);
}

.ayu-sidebar-layout--collapsed > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar {
  padding-inline: var(--space-2);
}

.ayu-sidebar-layout > .ayu-sidebar-layout__body > .ayu-sidebar-layout__main {
  flex: 1 1 auto;
  min-width: 0;
  padding: var(--space-5);
}

.ayu-sidebar-layout > .ayu-sidebar-layout__body > .ayu-sidebar-layout__aside {
  flex: 0 0 260px;
  width: 260px;
  min-width: 0;
  padding: var(--space-4);
  background-color: var(--bg-panel);
  border-inline-start: var(--border-width-thin) solid var(--border-default);
  overflow-y: auto;
}

.ayu-sidebar-layout--side-right > .ayu-sidebar-layout__body > .ayu-sidebar-layout__aside {
  border-inline-start: none;
  border-inline-end: var(--border-width-thin) solid var(--border-default);
}

.ayu-sidebar-layout > .ayu-sidebar-layout__footer {
  flex-shrink: 0;
  border-top: var(--border-width-thin) solid var(--border-default);
  background-color: var(--bg-panel);
}

.ayu-sidebar-layout > .ayu-sidebar-layout__body > .ayu-sidebar-layout__backdrop {
  position: fixed;
  inset: 0;
  z-index: calc(var(--z-popover) - 1);
  background-color: var(--bg-backdrop);
  backdrop-filter: blur(2px);
}

.ayu-sidebar-layout--contained > .ayu-sidebar-layout__body > .ayu-sidebar-layout__backdrop {
  position: absolute;
}

/* Tablet: keep sidebar persistent, stack right aside below main */
@container ayu-sidebar (width < 1024px) {
  .ayu-sidebar-layout > .ayu-sidebar-layout__body {
    flex-wrap: wrap;
  }

  .ayu-sidebar-layout > .ayu-sidebar-layout__body > .ayu-sidebar-layout__main {
    flex: 1 1 0;
    padding: var(--space-4);
  }

  .ayu-sidebar-layout > .ayu-sidebar-layout__body > .ayu-sidebar-layout__aside {
    flex: 1 1 100%;
    width: 100%;
    border-inline: none;
    border-top: var(--border-width-thin) solid var(--border-default);
  }
}

/* Mobile: sidebar becomes an off-canvas drawer */
@container ayu-sidebar (width < 768px) {
  .ayu-sidebar-layout > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar {
    position: fixed;
    inset-block: 0;
    inset-inline-start: 0;
    z-index: var(--z-popover);
    width: min(280px, 84vw);
    flex-basis: auto;
    box-shadow: var(--shadow-4);
    transform: translateX(-100%);
    visibility: hidden;
    transition:
      transform var(--duration-surface-exit) var(--ease-in-exit),
      visibility 0s var(--duration-surface-exit);
  }

  .ayu-sidebar-layout--side-right > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar {
    inset-inline-start: auto;
    inset-inline-end: 0;
    transform: translateX(100%);
  }

  .ayu-sidebar-layout--contained > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar {
    position: absolute;
    width: min(248px, 82%);
  }

  .ayu-sidebar-layout > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar.ayu-sidebar-layout__sidebar--open,
  .ayu-sidebar-layout--side-right > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar.ayu-sidebar-layout__sidebar--open {
    transform: translateX(0);
    visibility: visible;
    transition:
      transform var(--duration-surface-enter) var(--ease-out-expo),
      visibility 0s;
  }

  .ayu-sidebar-layout > .ayu-sidebar-layout__body > .ayu-sidebar-layout__main {
    flex: 1 1 100%;
    padding: var(--space-3);
  }
}

/* Floating mode: header, sidebar, aside, and footer float as rounded cards */
.ayu-sidebar-layout--floating {
  padding: var(--space-3);
  gap: var(--space-3);
}

.ayu-sidebar-layout--floating > .ayu-sidebar-layout__header :deep(.ayu-header--floating) {
  margin: 0;
  width: 100%;
}

.ayu-sidebar-layout--floating.ayu-sidebar-layout--sticky-header > .ayu-sidebar-layout__header {
  top: var(--space-3);
}

.ayu-sidebar-layout--floating > .ayu-sidebar-layout__body {
  gap: var(--space-3);
}

.ayu-sidebar-layout--floating > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar,
.ayu-sidebar-layout--floating > .ayu-sidebar-layout__body > .ayu-sidebar-layout__aside,
.ayu-sidebar-layout--floating > .ayu-sidebar-layout__footer {
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-2);
}

.ayu-sidebar-layout--floating > .ayu-sidebar-layout__body > .ayu-sidebar-layout__main {
  padding: var(--space-3);
}

@container ayu-sidebar (width < 768px) {
  .ayu-sidebar-layout--floating > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar {
    inset-block: var(--space-3);
    inset-inline-start: var(--space-3);
    transform: translateX(calc(-100% - var(--space-4)));
  }

  .ayu-sidebar-layout--floating.ayu-sidebar-layout--side-right > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar {
    inset-inline-start: auto;
    inset-inline-end: var(--space-3);
    transform: translateX(calc(100% + var(--space-4)));
  }

  .ayu-sidebar-layout--floating > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar.ayu-sidebar-layout__sidebar--open,
  .ayu-sidebar-layout--floating.ayu-sidebar-layout--side-right > .ayu-sidebar-layout__body > .ayu-sidebar-layout__sidebar.ayu-sidebar-layout__sidebar--open {
    transform: translateX(0);
  }
}
</style>
