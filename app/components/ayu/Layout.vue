<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { hasSlotContent } from '~/composables/slotContent'
import { hasOpenModal, useModal } from '~/composables/useModal'

export type AyuLayoutVariant = 'site' | 'sidebar' | 'split' | 'bento'
export type AyuLayoutWidth = 'narrow' | 'default' | 'wide' | 'full'
export type AyuSidebarWidth = 'sm' | 'md' | 'lg'
export type AyuSplitRatio = '1:2' | '1:3' | '1:1' | '2:1'
export type AyuBentoPreset = 'featured' | 'balanced' | 'asymmetric' | 'dashboard'
export type AyuBentoGap = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    variant?: AyuLayoutVariant
    maxWidth?: AyuLayoutWidth
    stickyHeader?: boolean
    padded?: boolean
    floating?: boolean
    showBottomNav?: 'mobile' | 'always' | 'never'
    minHeight?: string
    contained?: boolean
    // Sidebar variant options
    sidebarCollapsed?: boolean
    sidebarWidth?: AyuSidebarWidth
    sidebarSide?: 'left' | 'right'
    // Split variant options
    ratio?: AyuSplitRatio
    reverseOnMobile?: boolean
    divided?: boolean
    // Bento variant options
    preset?: AyuBentoPreset
    gap?: AyuBentoGap
  }>(),
  {
    variant: 'site',
    maxWidth: 'default',
    stickyHeader: true,
    padded: true,
    floating: false,
    showBottomNav: 'mobile',
    minHeight: 'auto',
    contained: false,
    sidebarCollapsed: false,
    sidebarWidth: 'md',
    sidebarSide: 'left',
    ratio: '1:2',
    reverseOnMobile: false,
    divided: true,
    preset: 'featured',
    gap: 'md',
  }
)

const sidebarOpen = defineModel<boolean>('sidebarOpen', { default: false })

const rootRef = ref<HTMLElement | null>(null)
const headerRef = ref<HTMLElement | null>(null)
const sidebarRef = ref<HTMLElement | null>(null)
const headerOffset = ref(0)
const isMobile = ref(false)
let observer: ResizeObserver | null = null
let containedReturnFocus: HTMLElement | null = null

const isSidebarVariant = computed(() => props.variant === 'sidebar')
const isDrawerMode = computed(() => isSidebarVariant.value && isMobile.value)
const isModalDrawer = computed(() =>
  Boolean(isDrawerMode.value && sidebarOpen.value && !props.contained && sidebarRef.value)
)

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
    !isDrawerMode.value ||
    !sidebarOpen.value ||
    !props.contained
  ) {
    return
  }
  event.preventDefault()
  closeSidebar()
}

watch(
  () => isDrawerMode.value && sidebarOpen.value && props.contained,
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

watch(
  () => props.variant,
  (next) => {
    if (next !== 'sidebar' && sidebarOpen.value) {
      sidebarOpen.value = false
    }
  }
)

function updateHeaderOffset() {
  headerOffset.value = headerRef.value?.offsetHeight ?? 0
}

onMounted(() => {
  const el = rootRef.value
  if (!el) return
  if (el.clientWidth > 0) updateWidth(el.clientWidth)
  updateHeaderOffset()
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (!entry.target || entry.target === el) {
          const w = entry.contentRect.width
          if (w > 0) updateWidth(w)
        } else if (entry.target === headerRef.value) {
          updateHeaderOffset()
        }
      }
    })
    observer.observe(el)
    if (headerRef.value) observer.observe(headerRef.value)
  }
})

watch(headerRef, (next, prev) => {
  if (observer && prev) observer.unobserve(prev)
  if (observer && next) observer.observe(next)
  updateHeaderOffset()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  if (typeof document !== 'undefined') {
    document.removeEventListener('keydown', onContainedKeydown)
  }
})

const showBottomNavRegion = computed(
  () => (props.variant === 'site' || props.variant === 'bento') && props.showBottomNav !== 'never'
)

const rootClasses = computed(() => [
  `ayu-layout--${props.variant}`,
  `ayu-layout--width-${props.maxWidth}`,
  `ayu-layout--bottom-${props.showBottomNav}`,
  `ayu-layout--w-${props.sidebarWidth}`,
  `ayu-layout--side-${props.sidebarSide}`,
  `ayu-layout--ratio-${props.ratio.replace(':', '-')}`,
  `ayu-layout--preset-${props.preset}`,
  `ayu-layout--gap-${props.gap}`,
  {
    'ayu-layout--sticky-header': props.stickyHeader,
    'ayu-layout--padded': props.padded,
    'ayu-layout--floating': props.floating,
    'ayu-layout--contained': props.contained,
    'ayu-layout--collapsed': props.sidebarCollapsed,
    'ayu-layout--drawer-open': sidebarOpen.value,
    'ayu-layout--reverse-mobile': props.reverseOnMobile,
    'ayu-layout--divided': props.divided,
  },
])
</script>

<template>
  <div
    ref="rootRef"
    class="ayu-layout"
    :class="rootClasses"
    :style="{ minHeight, '--ayu-header-offset': `${headerOffset}px` }"
  >
    <div
      v-if="hasSlotContent($slots.header, { toggleSidebar, sidebarOpen, isMobile })"
      ref="headerRef"
      class="ayu-layout__header"
    >
      <slot name="header" :toggle-sidebar="toggleSidebar" :sidebar-open="sidebarOpen" :is-mobile="isMobile" />
    </div>

    <!-- Variant: site -->
    <template v-if="variant === 'site'">
      <div v-if="hasSlotContent($slots.hero)" class="ayu-layout__hero">
        <div class="ayu-layout__container">
          <slot name="hero" />
        </div>
      </div>

      <main class="ayu-layout__main">
        <div class="ayu-layout__container">
          <slot />
        </div>
      </main>
    </template>

    <!-- Variant: sidebar -->
    <div v-else-if="variant === 'sidebar'" class="ayu-layout__body">
      <Transition name="ayu-backdrop">
        <div
          v-if="hasSlotContent($slots.sidebar, { closeSidebar, collapsed: sidebarCollapsed && !isMobile, isMobile }) && sidebarOpen && isMobile"
          class="ayu-layout__backdrop"
          aria-hidden="true"
          @click="closeSidebar"
        />
      </Transition>

      <aside
        v-if="hasSlotContent($slots.sidebar, { closeSidebar, collapsed: sidebarCollapsed && !isMobile, isMobile })"
        ref="sidebarRef"
        class="ayu-layout__sidebar"
        :class="{
          'ayu-layout__sidebar--open': sidebarOpen,
          'ayu-layout__sidebar--drawer': isMobile,
        }"
        :role="isModalDrawer ? 'dialog' : undefined"
        :aria-modal="isModalDrawer ? 'true' : undefined"
        :tabindex="isModalDrawer ? -1 : undefined"
        aria-label="Sidebar"
      >
        <slot name="sidebar" :close-sidebar="closeSidebar" :collapsed="sidebarCollapsed && !isMobile" :is-mobile="isMobile" />
      </aside>

      <main class="ayu-layout__main">
        <slot />
      </main>

      <aside v-if="hasSlotContent($slots.aside)" class="ayu-layout__aside" aria-label="Complementary content">
        <slot name="aside" />
      </aside>
    </div>

    <!-- Variant: split -->
    <div v-else-if="variant === 'split'" class="ayu-layout__split-grid">
      <aside v-if="hasSlotContent($slots.sidebar, { closeSidebar, collapsed: false, isMobile })" class="ayu-layout__split-primary" aria-label="Primary pane">
        <slot name="sidebar" :close-sidebar="closeSidebar" :collapsed="false" :is-mobile="isMobile" />
      </aside>

      <main class="ayu-layout__split-secondary">
        <slot />
      </main>
    </div>

    <!-- Variant: bento -->
    <div v-else-if="variant === 'bento'" class="ayu-layout__bento-body">
      <div class="ayu-layout__bento-grid">
        <aside
          v-if="hasSlotContent($slots.sidebar, { closeSidebar, collapsed: false, isMobile })"
          class="ayu-layout__tile ayu-layout__tile--sidebar"
          aria-label="Sidebar rail"
        >
          <slot name="sidebar" :close-sidebar="closeSidebar" :collapsed="false" :is-mobile="isMobile" />
        </aside>

        <section v-if="hasSlotContent($slots.hero)" class="ayu-layout__tile ayu-layout__tile--hero">
          <slot name="hero" />
        </section>

        <section v-if="hasSlotContent($slots.aside)" class="ayu-layout__tile ayu-layout__tile--aside">
          <slot name="aside" />
        </section>

        <section v-if="hasSlotContent($slots.accent)" class="ayu-layout__tile ayu-layout__tile--accent">
          <slot name="accent" />
        </section>

        <section v-if="hasSlotContent($slots.wide)" class="ayu-layout__tile ayu-layout__tile--wide">
          <slot name="wide" />
        </section>

        <main v-if="hasSlotContent($slots.default)" class="ayu-layout__tile ayu-layout__tile--main">
          <slot />
        </main>
      </div>
    </div>

    <!-- Shared footer (all variants) -->
    <div v-if="hasSlotContent($slots.footer)" class="ayu-layout__footer">
      <div v-if="variant === 'site' || variant === 'bento'" class="ayu-layout__footer-inner">
        <slot name="footer" />
      </div>
      <slot v-else name="footer" />
    </div>

    <!-- Shared mobile bottom navigation (site & bento) -->
    <div v-if="showBottomNavRegion && hasSlotContent($slots['bottom-nav'])" class="ayu-layout__bottom-nav">
      <slot name="bottom-nav" />
    </div>
  </div>
</template>

<style scoped>
/* ==========================================================================
   Shared container & shell
   All modifier selectors use direct-child combinators (>) so outer layout
   settings never leak into nested <AyuLayout> instances.
   ========================================================================== */
.ayu-layout {
  container-type: inline-size;
  container-name: ayu-layout;
  --ayu-sidebar-w: 248px;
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

.ayu-layout--sidebar {
  overflow-x: clip;
}

.ayu-layout {
  --ayu-sticky-top: 0px;
  --ayu-sticky-bottom-gap: 0px;
}

.ayu-layout--sticky-header {
  --ayu-sticky-top: var(--ayu-header-offset, 0px);
}

.ayu-layout--floating {
  --ayu-sticky-top: var(--space-3);
  --ayu-sticky-bottom-gap: var(--space-3);
}

.ayu-layout--sticky-header.ayu-layout--floating {
  --ayu-sticky-top: calc(var(--ayu-header-offset, 0px) + var(--space-3) + var(--space-3));
}

.ayu-layout > .ayu-layout__header {
  position: relative;
  z-index: var(--z-sticky);
  flex-shrink: 0;
}

.ayu-layout > .ayu-layout__header:focus-within,
.ayu-layout > .ayu-layout__header:has([aria-expanded='true']) {
  z-index: var(--z-popover);
}

.ayu-layout--sticky-header > .ayu-layout__header {
  position: sticky;
  top: 0;
}

.ayu-layout > .ayu-layout__footer {
  flex-shrink: 0;
  border-top: var(--border-width-thin) solid var(--border-default);
  background-color: var(--bg-panel);
}

.ayu-layout--split > .ayu-layout__header {
  border-bottom: var(--border-width-thin) solid var(--border-default);
}

.ayu-layout--split > .ayu-layout__footer {
  background-color: transparent;
  border-top: none;
}

/* Max-width containers (site & bento) */
.ayu-layout > .ayu-layout__hero > .ayu-layout__container,
.ayu-layout > .ayu-layout__main > .ayu-layout__container,
.ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid,
.ayu-layout > .ayu-layout__footer > .ayu-layout__footer-inner {
  width: 100%;
  margin-inline: auto;
  min-width: 0;
}

.ayu-layout--width-narrow > .ayu-layout__hero > .ayu-layout__container,
.ayu-layout--width-narrow > .ayu-layout__main > .ayu-layout__container,
.ayu-layout--width-narrow > .ayu-layout__bento-body > .ayu-layout__bento-grid,
.ayu-layout--width-narrow > .ayu-layout__footer > .ayu-layout__footer-inner {
  max-width: 760px;
}

.ayu-layout--width-default > .ayu-layout__hero > .ayu-layout__container,
.ayu-layout--width-default > .ayu-layout__main > .ayu-layout__container,
.ayu-layout--width-default > .ayu-layout__bento-body > .ayu-layout__bento-grid,
.ayu-layout--width-default > .ayu-layout__footer > .ayu-layout__footer-inner {
  max-width: var(--container-max);
}

.ayu-layout--width-wide > .ayu-layout__hero > .ayu-layout__container,
.ayu-layout--width-wide > .ayu-layout__main > .ayu-layout__container,
.ayu-layout--width-wide > .ayu-layout__bento-body > .ayu-layout__bento-grid,
.ayu-layout--width-wide > .ayu-layout__footer > .ayu-layout__footer-inner {
  max-width: 1520px;
}

.ayu-layout--width-full > .ayu-layout__hero > .ayu-layout__container,
.ayu-layout--width-full > .ayu-layout__main > .ayu-layout__container,
.ayu-layout--width-full > .ayu-layout__bento-body > .ayu-layout__bento-grid,
.ayu-layout--width-full > .ayu-layout__footer > .ayu-layout__footer-inner {
  max-width: none;
}

/* Shared mobile bottom navigation */
.ayu-layout > .ayu-layout__bottom-nav {
  position: sticky;
  bottom: 0;
  z-index: var(--z-sticky);
  flex-shrink: 0;
}

.ayu-layout--bottom-mobile > .ayu-layout__bottom-nav {
  display: none;
}

@container ayu-layout (width < 768px) {
  .ayu-layout--bottom-mobile > .ayu-layout__bottom-nav {
    display: block;
  }
}

/* ==========================================================================
   Variant: site
   ========================================================================== */
.ayu-layout > .ayu-layout__hero {
  flex-shrink: 0;
  border-bottom: var(--border-width-thin) solid var(--border-default);
  background-color: var(--bg-panel);
}

.ayu-layout--site > .ayu-layout__main {
  flex: 1 1 auto;
  min-width: 0;
}

.ayu-layout--padded > .ayu-layout__hero {
  padding: var(--space-6) var(--page-margin);
}

.ayu-layout--site.ayu-layout--padded > .ayu-layout__main {
  padding: var(--space-5) var(--page-margin);
}

.ayu-layout--site.ayu-layout--padded > .ayu-layout__footer,
.ayu-layout--bento.ayu-layout--padded > .ayu-layout__footer {
  padding: var(--space-4) var(--page-margin);
}

@container ayu-layout (width < 768px) {
  .ayu-layout--padded > .ayu-layout__hero,
  .ayu-layout--site.ayu-layout--padded > .ayu-layout__main {
    padding: var(--space-4);
  }

  .ayu-layout--site.ayu-layout--padded > .ayu-layout__footer,
  .ayu-layout--bento.ayu-layout--padded > .ayu-layout__footer {
    padding: var(--space-3) var(--space-4);
  }
}

/* ==========================================================================
   Variant: sidebar
   ========================================================================== */
.ayu-layout--w-sm {
  --ayu-sidebar-w: 220px;
}

.ayu-layout--w-md {
  --ayu-sidebar-w: 248px;
}

.ayu-layout--w-lg {
  --ayu-sidebar-w: 300px;
}

.ayu-layout--collapsed {
  --ayu-sidebar-w: 60px;
}

.ayu-layout > .ayu-layout__body {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  align-items: stretch;
}

.ayu-layout--side-right > .ayu-layout__body {
  flex-direction: row-reverse;
}

.ayu-layout > .ayu-layout__body > .ayu-layout__sidebar {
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

.ayu-layout--side-right > .ayu-layout__body > .ayu-layout__sidebar {
  border-inline-end: none;
  border-inline-start: var(--border-width-thin) solid var(--border-default);
}

.ayu-layout--collapsed > .ayu-layout__body > .ayu-layout__sidebar {
  padding-inline: var(--space-2);
}

.ayu-layout > .ayu-layout__body > .ayu-layout__main {
  flex: 1 1 auto;
  min-width: 0;
  padding: var(--space-5);
}

.ayu-layout > .ayu-layout__body > .ayu-layout__aside {
  flex: 0 0 260px;
  width: 260px;
  min-width: 0;
  padding: var(--space-4);
  background-color: var(--bg-panel);
  border-inline-start: var(--border-width-thin) solid var(--border-default);
  overflow-y: auto;
}

@container ayu-layout (width >= 768px) {
  .ayu-layout:not(.ayu-layout--contained) > .ayu-layout__body > .ayu-layout__sidebar {
    position: sticky;
    top: var(--ayu-sticky-top);
    max-height: calc(100dvh - var(--ayu-sticky-top) - var(--ayu-sticky-bottom-gap));
    align-self: flex-start;
    overscroll-behavior: contain;
  }
}

@container ayu-layout (width >= 1024px) {
  .ayu-layout:not(.ayu-layout--contained) > .ayu-layout__body > .ayu-layout__aside {
    position: sticky;
    top: var(--ayu-sticky-top);
    max-height: calc(100dvh - var(--ayu-sticky-top) - var(--ayu-sticky-bottom-gap));
    align-self: flex-start;
    overscroll-behavior: contain;
  }
}

.ayu-layout--side-right > .ayu-layout__body > .ayu-layout__aside {
  border-inline-start: none;
  border-inline-end: var(--border-width-thin) solid var(--border-default);
}

.ayu-layout > .ayu-layout__body > .ayu-layout__backdrop {
  position: fixed;
  inset: 0;
  z-index: calc(var(--z-popover) - 1);
  background-color: var(--bg-backdrop);
  backdrop-filter: blur(2px);
}

.ayu-layout--contained > .ayu-layout__body > .ayu-layout__backdrop {
  position: absolute;
}

@container ayu-layout (width < 1024px) {
  .ayu-layout > .ayu-layout__body {
    flex-wrap: wrap;
  }

  .ayu-layout > .ayu-layout__body > .ayu-layout__main {
    flex: 1 1 0;
    padding: var(--space-4);
  }

  .ayu-layout > .ayu-layout__body > .ayu-layout__aside {
    overflow-y: visible;
    flex: 1 1 100%;
    width: 100%;
    border-inline: none;
    border-top: var(--border-width-thin) solid var(--border-default);
  }
}

@container ayu-layout (width < 768px) {
  .ayu-layout > .ayu-layout__body > .ayu-layout__sidebar {
    position: fixed;
    inset-block: 0;
    inset-inline-start: 0;
    z-index: var(--z-popover);
    width: min(280px, 84vw);
    flex-basis: auto;
    overscroll-behavior: contain;
    box-shadow: var(--shadow-4);
    transform: translateX(-100%);
    visibility: hidden;
    transition:
      transform var(--duration-surface-exit) var(--ease-in-exit),
      visibility 0s var(--duration-surface-exit);
  }

  .ayu-layout--side-right > .ayu-layout__body > .ayu-layout__sidebar {
    inset-inline-start: auto;
    inset-inline-end: 0;
    transform: translateX(100%);
  }

  .ayu-layout--contained > .ayu-layout__body > .ayu-layout__sidebar {
    position: absolute;
    width: min(248px, 82%);
  }

  .ayu-layout > .ayu-layout__body > .ayu-layout__sidebar.ayu-layout__sidebar--open,
  .ayu-layout--side-right > .ayu-layout__body > .ayu-layout__sidebar.ayu-layout__sidebar--open {
    transform: translateX(0);
    visibility: visible;
    transition:
      transform var(--duration-surface-enter) var(--ease-out-expo),
      visibility 0s;
  }

  .ayu-layout > .ayu-layout__body > .ayu-layout__main {
    flex: 1 1 100%;
    padding: var(--space-3);
  }
}

/* ==========================================================================
   Variant: split
   ========================================================================== */
.ayu-layout > .ayu-layout__split-grid {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
}

.ayu-layout--ratio-1-2 > .ayu-layout__split-grid {
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
}

.ayu-layout--ratio-1-3 > .ayu-layout__split-grid {
  grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
}

.ayu-layout--ratio-1-1 > .ayu-layout__split-grid {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.ayu-layout--ratio-2-1 > .ayu-layout__split-grid {
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
}

.ayu-layout > .ayu-layout__split-grid > .ayu-layout__split-primary,
.ayu-layout > .ayu-layout__split-grid > .ayu-layout__split-secondary {
  min-width: 0;
  min-height: 0;
  padding: var(--space-4);
}

.ayu-layout > .ayu-layout__split-grid > .ayu-layout__split-secondary:only-child {
  grid-column: 1 / -1;
}

.ayu-layout > .ayu-layout__split-grid > .ayu-layout__split-primary {
  background-color: var(--bg-panel);
}

.ayu-layout:not(.ayu-layout--contained) > .ayu-layout__split-grid > .ayu-layout__split-primary {
  position: sticky;
  top: var(--ayu-sticky-top);
  max-height: calc(100dvh - var(--ayu-sticky-top) - var(--ayu-sticky-bottom-gap));
  align-self: start;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.ayu-layout--divided > .ayu-layout__split-grid > .ayu-layout__split-primary {
  border-inline-end: var(--border-width-thin) solid var(--border-default);
}

@container ayu-layout (width < 768px) {
  .ayu-layout > .ayu-layout__split-grid {
    grid-template-columns: 1fr !important;
  }

  .ayu-layout:not(.ayu-layout--contained) > .ayu-layout__split-grid > .ayu-layout__split-primary {
    position: static;
    top: auto;
    max-height: none;
    align-self: auto;
    overflow-y: visible;
    overscroll-behavior: auto;
  }

  .ayu-layout--divided > .ayu-layout__split-grid > .ayu-layout__split-primary {
    border-inline-end: none;
    border-bottom: var(--border-width-thin) solid var(--border-default);
  }

  .ayu-layout--reverse-mobile > .ayu-layout__split-grid > .ayu-layout__split-primary {
    order: 2;
  }

  .ayu-layout--reverse-mobile > .ayu-layout__split-grid > .ayu-layout__split-secondary {
    order: 1;
  }

  .ayu-layout--divided.ayu-layout--reverse-mobile > .ayu-layout__split-grid > .ayu-layout__split-primary {
    border-bottom: none;
    border-top: var(--border-width-thin) solid var(--border-default);
  }
}

/* ==========================================================================
   Variant: bento
   ========================================================================== */
.ayu-layout > .ayu-layout__bento-body {
  flex: 1 1 auto;
}

.ayu-layout--bento.ayu-layout--padded > .ayu-layout__bento-body {
  padding: var(--space-5) var(--page-margin);
}

.ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-flow: dense;
  align-items: stretch;
  min-width: 0;
}

.ayu-layout--gap-sm > .ayu-layout__bento-body > .ayu-layout__bento-grid {
  gap: var(--space-2);
}

.ayu-layout--gap-md > .ayu-layout__bento-body > .ayu-layout__bento-grid {
  gap: var(--space-3);
}

.ayu-layout--gap-lg > .ayu-layout__bento-body > .ayu-layout__bento-grid {
  gap: var(--space-5);
}

.ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: var(--space-4);
  background-color: var(--bg-panel);
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

.ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--hero {
  background-color: var(--surface-card-bg);
}

.ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--accent {
  background-color: color-mix(in srgb, var(--accent-primary) 8%, var(--bg-panel));
  border-color: color-mix(in srgb, var(--accent-primary) 28%, var(--border-default));
}

.ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--main {
  grid-column: 1 / -1;
}

@container ayu-layout (width >= 960px) {
  /* Preset: featured */
  .ayu-layout--preset-featured > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--hero {
    grid-column: 1 / span 2;
    grid-row: 1 / span 2;
  }

  .ayu-layout--preset-featured > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--aside {
    grid-column: 3 / span 2;
    grid-row: 1;
  }

  .ayu-layout--preset-featured > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--accent {
    grid-column: 3 / span 1;
    grid-row: 2;
  }

  .ayu-layout--preset-featured > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--sidebar {
    grid-column: 4 / span 1;
    grid-row: 2;
  }

  .ayu-layout--preset-featured > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--wide {
    grid-column: 1 / -1;
  }

  /* Preset: balanced */
  .ayu-layout--preset-balanced > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--hero,
  .ayu-layout--preset-balanced > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--aside,
  .ayu-layout--preset-balanced > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--accent,
  .ayu-layout--preset-balanced > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--sidebar {
    grid-column: span 2;
  }

  .ayu-layout--preset-balanced > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--wide {
    grid-column: 1 / -1;
  }

  /* Preset: asymmetric */
  .ayu-layout--preset-asymmetric > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--hero {
    grid-column: span 3;
  }

  .ayu-layout--preset-asymmetric > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--accent {
    grid-column: span 1;
  }

  .ayu-layout--preset-asymmetric > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--sidebar {
    grid-column: span 1;
    grid-row: span 2;
  }

  .ayu-layout--preset-asymmetric > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--aside,
  .ayu-layout--preset-asymmetric > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--wide {
    grid-column: span 3;
  }

  /* Preset: dashboard */
  .ayu-layout--preset-dashboard > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--sidebar {
    grid-column: span 1;
    grid-row: span 2;
  }

  .ayu-layout--preset-dashboard > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--hero {
    grid-column: span 2;
  }

  .ayu-layout--preset-dashboard > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--aside,
  .ayu-layout--preset-dashboard > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--accent {
    grid-column: span 1;
  }

  .ayu-layout--preset-dashboard > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--wide {
    grid-column: span 2;
  }
}

@container ayu-layout (width < 960px) {
  .ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile {
    grid-column: span 1;
    grid-row: span 1;
  }

  .ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--hero,
  .ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--wide,
  .ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--main {
    grid-column: 1 / -1;
    grid-row: span 1;
  }
}

@container ayu-layout (width < 640px) {
  .ayu-layout--bento.ayu-layout--padded > .ayu-layout__bento-body {
    padding: var(--space-3);
  }

  .ayu-layout--bento.ayu-layout--padded > .ayu-layout__footer > .ayu-layout__footer-inner {
    padding: var(--space-3);
  }

  .ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid {
    grid-template-columns: 1fr;
  }

  .ayu-layout > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile {
    grid-column: 1 / -1;
    grid-row: span 1;
    padding: var(--space-3);
  }
}

/* ==========================================================================
   Floating card mode (all variants)
   ========================================================================== */
.ayu-layout--floating > .ayu-layout__header :deep(.ayu-header--floating) {
  margin: 0;
  width: 100%;
  max-width: none;
}

.ayu-layout--floating > .ayu-layout__bottom-nav {
  padding: 0 var(--space-3) max(var(--space-3), env(safe-area-inset-bottom));
}

.ayu-layout--floating > .ayu-layout__bottom-nav :deep(.ayu-bottom-nav--floating) {
  margin: 0 auto;
  width: 100%;
}

/* Floating: site & bento */
.ayu-layout--site.ayu-layout--floating > .ayu-layout__header,
.ayu-layout--bento.ayu-layout--floating > .ayu-layout__header {
  padding: var(--space-3) var(--page-margin) 0;
}

.ayu-layout--site.ayu-layout--floating > .ayu-layout__header :deep(.ayu-header--floating),
.ayu-layout--bento.ayu-layout--floating > .ayu-layout__header :deep(.ayu-header--floating) {
  width: 100%;
  margin: 0 auto;
}

.ayu-layout--site.ayu-layout--floating.ayu-layout--width-default > .ayu-layout__header :deep(.ayu-header--floating),
.ayu-layout--bento.ayu-layout--floating.ayu-layout--width-default > .ayu-layout__header :deep(.ayu-header--floating) {
  max-width: var(--container-max);
  margin-inline: auto;
}

.ayu-layout--site.ayu-layout--floating.ayu-layout--width-narrow > .ayu-layout__header :deep(.ayu-header--floating),
.ayu-layout--bento.ayu-layout--floating.ayu-layout--width-narrow > .ayu-layout__header :deep(.ayu-header--floating) {
  max-width: 760px;
  margin-inline: auto;
}

.ayu-layout--site.ayu-layout--floating.ayu-layout--width-wide > .ayu-layout__header :deep(.ayu-header--floating),
.ayu-layout--bento.ayu-layout--floating.ayu-layout--width-wide > .ayu-layout__header :deep(.ayu-header--floating) {
  max-width: 1520px;
  margin-inline: auto;
}

.ayu-layout--site.ayu-layout--floating > .ayu-layout__footer,
.ayu-layout--bento.ayu-layout--floating > .ayu-layout__footer {
  background: transparent;
  border-top: none;
  padding: 0 var(--page-margin) var(--space-4);
}

.ayu-layout--site.ayu-layout--floating.ayu-layout--padded > .ayu-layout__footer > .ayu-layout__footer-inner,
.ayu-layout--bento.ayu-layout--floating.ayu-layout--padded > .ayu-layout__footer > .ayu-layout__footer-inner {
  padding: var(--space-4);
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-1);
}

.ayu-layout--bento.ayu-layout--floating > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile {
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  box-shadow: var(--shadow-1);
}

.ayu-layout--bento.ayu-layout--floating > .ayu-layout__bento-body > .ayu-layout__bento-grid > .ayu-layout__tile--accent {
  background-color: color-mix(in srgb, var(--accent-primary) 10%, var(--surface-card-bg));
}

@container ayu-layout (width < 768px) {
  .ayu-layout--site.ayu-layout--floating > .ayu-layout__header,
  .ayu-layout--bento.ayu-layout--floating > .ayu-layout__header {
    padding: var(--space-2) var(--space-3) 0;
  }

  .ayu-layout--site.ayu-layout--floating.ayu-layout--padded > .ayu-layout__hero,
  .ayu-layout--site.ayu-layout--floating.ayu-layout--padded > .ayu-layout__main {
    padding-inline: var(--space-3);
  }

  .ayu-layout--site.ayu-layout--floating > .ayu-layout__footer,
  .ayu-layout--bento.ayu-layout--floating > .ayu-layout__footer {
    padding: 0 var(--space-3) var(--space-3);
  }
}

/* Floating: sidebar */
.ayu-layout--sidebar.ayu-layout--floating {
  padding: var(--space-3);
  gap: var(--space-3);
}

.ayu-layout--sidebar.ayu-layout--floating.ayu-layout--sticky-header > .ayu-layout__header {
  top: var(--space-3);
}

.ayu-layout--sidebar.ayu-layout--floating > .ayu-layout__body {
  gap: var(--space-3);
}

.ayu-layout--sidebar.ayu-layout--floating > .ayu-layout__body > .ayu-layout__sidebar,
.ayu-layout--sidebar.ayu-layout--floating > .ayu-layout__body > .ayu-layout__aside,
.ayu-layout--sidebar.ayu-layout--floating > .ayu-layout__footer {
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-2);
}

.ayu-layout--sidebar.ayu-layout--floating > .ayu-layout__body > .ayu-layout__main {
  padding: var(--space-3);
}

@container ayu-layout (width < 768px) {
  .ayu-layout--sidebar.ayu-layout--floating > .ayu-layout__body > .ayu-layout__sidebar {
    inset-block: var(--space-3);
    inset-inline-start: var(--space-3);
    transform: translateX(calc(-100% - var(--space-4)));
  }

  .ayu-layout--sidebar.ayu-layout--floating.ayu-layout--side-right > .ayu-layout__body > .ayu-layout__sidebar {
    inset-inline-start: auto;
    inset-inline-end: var(--space-3);
    transform: translateX(calc(100% + var(--space-4)));
  }

  .ayu-layout--sidebar.ayu-layout--floating > .ayu-layout__body > .ayu-layout__sidebar.ayu-layout__sidebar--open,
  .ayu-layout--sidebar.ayu-layout--floating.ayu-layout--side-right > .ayu-layout__body > .ayu-layout__sidebar.ayu-layout__sidebar--open {
    transform: translateX(0);
  }
}

/* Floating: split */
.ayu-layout--split.ayu-layout--floating {
  padding: var(--space-3);
  gap: var(--space-3);
}

.ayu-layout--split.ayu-layout--floating > .ayu-layout__header {
  border-bottom: none;
}

.ayu-layout--split.ayu-layout--floating > .ayu-layout__footer {
  border-top: none;
}

.ayu-layout--split.ayu-layout--floating > .ayu-layout__footer :deep(.ayu-status-bar--floating) {
  margin: 0;
  width: 100%;
}

.ayu-layout--split.ayu-layout--floating > .ayu-layout__split-grid {
  gap: var(--space-3);
}

.ayu-layout--split.ayu-layout--floating > .ayu-layout__split-grid > .ayu-layout__split-primary,
.ayu-layout--split.ayu-layout--floating > .ayu-layout__split-grid > .ayu-layout__split-secondary {
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-1);
}

.ayu-layout--split.ayu-layout--floating.ayu-layout--divided > .ayu-layout__split-grid > .ayu-layout__split-primary {
  border: var(--border-width-thin) solid var(--border-default);
}
</style>
