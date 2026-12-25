import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import AyuBottomNav from '~/components/ayu/BottomNav.vue'
import AyuDesktopLayout from '~/components/ayu/DesktopLayout.vue'
import AyuHamburgerMenu from '~/components/ayu/HamburgerMenu.vue'
import AyuHeader from '~/components/ayu/Header.vue'
import AyuLayout from '~/components/ayu/Layout.vue'
import AyuSidebarNav from '~/components/ayu/SidebarNav.vue'
import AyuStatusBar from '~/components/ayu/StatusBar.vue'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('AyuHeader', () => {
  it('renders named slots and variant/density/sticky classes', () => {
    const wrapper = mount(AyuHeader, {
      props: { sticky: true, variant: 'elevated', density: 'compact', contained: true },
      slots: {
        leading: '<span class="slot-leading">Menu</span>',
        brand: '<span class="slot-brand">Acme</span>',
        default: '<span class="slot-center">Nav</span>',
        actions: '<span class="slot-actions">Sign in</span>',
      },
    })
    expect(wrapper.find('header.ayu-header').classes()).toEqual(
      expect.arrayContaining([
        'ayu-header--sticky',
        'ayu-header--elevated',
        'ayu-header--compact',
        'ayu-header--contained',
        'ayu-header--bordered',
      ])
    )
    expect(wrapper.find('.slot-leading').text()).toBe('Menu')
    expect(wrapper.find('.slot-brand').text()).toBe('Acme')
    expect(wrapper.find('.slot-center').text()).toBe('Nav')
    expect(wrapper.find('.slot-actions').text()).toBe('Sign in')
  })
})

describe('AyuHamburgerMenu', () => {
  it('toggles drawer via trigger, close button, backdrop, and Escape key', async () => {
    const wrapper = mount(AyuHamburgerMenu, {
      props: { side: 'right', title: 'Site Menu', contained: true },
      slots: {
        default: '<p class="drawer-body">Links</p>',
        footer: '<div class="drawer-footer">Footer</div>',
      },
      attachTo: document.body,
    })

    const trigger = wrapper.get('button.ayu-hmenu__trigger')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)

    await trigger.trigger('click')
    await nextTick()
    expect(trigger.attributes('aria-expanded')).toBe('true')
    const dialog = wrapper.get('[role="dialog"]')
    expect(dialog.attributes('id')).toBe(trigger.attributes('aria-controls'))
    expect(dialog.attributes('aria-modal')).toBeUndefined()
    expect(dialog.attributes('aria-labelledby')).toBeTruthy()
    expect(dialog.attributes('aria-label')).toBeUndefined()
    expect(dialog.classes()).toContain('ayu-hmenu__panel--right')
    expect(dialog.text()).toContain('Site Menu')
    expect(dialog.text()).toContain('Links')
    expect(dialog.text()).toContain('Footer')

    // Close with Escape
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await nextTick()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    expect(trigger.attributes('aria-expanded')).toBe('false')

    // Reopen and close via close button
    await trigger.trigger('click')
    await nextTick()
    await wrapper.get('.ayu-hmenu__close').trigger('click')
    await nextTick()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)

    // Reopen and close via backdrop click
    await trigger.trigger('click')
    await nextTick()
    await wrapper.get('.ayu-hmenu__backdrop').trigger('click')
    await nextTick()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
  })

  it('syncs v-model and uses modal Teleport when not contained', async () => {
    const wrapper = mount(AyuHamburgerMenu, {
      props: { modelValue: true, title: 'Global Nav', side: 'left' },
      slots: { default: '<span>Menu Content</span>' },
      attachTo: document.body,
    })
    await nextTick()
    const panel = document.body.querySelector('[role="dialog"]')
    expect(panel).toBeTruthy()
    expect(panel?.getAttribute('aria-modal')).toBe('true')
    expect(panel?.classList.contains('ayu-hmenu__panel--left')).toBe(true)

    const closeBtn = document.body.querySelector<HTMLButtonElement>('.ayu-hmenu__close')
    closeBtn?.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false])
  })

  it('falls back to aria-label when a custom header slot replaces the default heading', async () => {
    const wrapper = mount(AyuHamburgerMenu, {
      props: { modelValue: true, title: 'Custom Drawer', contained: true },
      slots: {
        header: '<div class="custom-head">Brand</div>',
        default: '<span>Links</span>',
      },
      attachTo: document.body,
    })
    await nextTick()
    const dialog = wrapper.get('[role="dialog"]')
    expect(dialog.find('.custom-head').text()).toBe('Brand')
    expect(dialog.attributes('aria-labelledby')).toBeUndefined()
    expect(dialog.attributes('aria-label')).toBe('Custom Drawer')
  })
})

describe('AyuSidebarNav', () => {
  const sections = [
    {
      id: 'main',
      label: 'Main',
      items: [
        { id: 'home', label: 'Home', icon: 'home' },
        { id: 'projects', label: 'Projects', icon: 'folder', badge: 5, href: '#projects' },
        { id: 'locked', label: 'Locked', icon: 'settings', disabled: true },
      ],
    },
  ]

  it('marks the active item with aria-current="page" and emits select on click', async () => {
    const wrapper = mount(AyuSidebarNav, {
      props: { sections, modelValue: 'home' },
      slots: {
        header: '<div class="nav-head">Brand</div>',
        footer: '<div class="nav-foot">v2</div>',
      },
    })

    expect(wrapper.find('.nav-head').text()).toBe('Brand')
    expect(wrapper.find('.nav-foot').text()).toBe('v2')

    const items = wrapper.findAll('.ayu-sidenav__item')
    expect(items[0]!.attributes('aria-current')).toBe('page')
    expect(items[1]!.attributes('aria-current')).toBeUndefined()
    expect(items[1]!.text()).toContain('5')

    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true })
    items[1]!.element.dispatchEvent(clickEvent)
    await nextTick()
    expect(clickEvent.defaultPrevented).toBe(false)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['projects'])
    expect(wrapper.emitted('select')?.[0]).toEqual([sections[0]!.items[1]])

    await items[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })

  it('hides labels and badges when collapsed to icon rail mode', () => {
    const wrapper = mount(AyuSidebarNav, {
      props: { sections, modelValue: 'home', collapsed: true },
    })
    expect(wrapper.classes()).toContain('ayu-sidenav--collapsed')
    expect(wrapper.find('.ayu-sidenav__label').exists()).toBe(false)
    expect(wrapper.find('.ayu-sidenav__badge').exists()).toBe(false)
    expect(wrapper.find('.ayu-sidenav__item').attributes('title')).toBe('Home')
  })
})

describe('AyuStatusBar', () => {
  it('renders left, default, and right slots with semantic variant and live role', () => {
    const plain = mount(AyuStatusBar)
    expect(plain.classes()).not.toContain('ayu-status-bar--bordered')

    const wrapper = mount(AyuStatusBar, {
      props: { variant: 'accent', live: true, density: 'default', bordered: true },
      slots: {
        left: '<span class="sb-left">main</span>',
        default: '<span class="sb-center">Building...</span>',
        right: '<span class="sb-right">UTF-8</span>',
      },
    })
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.attributes('aria-live')).toBe('polite')
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['ayu-status-bar--accent', 'ayu-status-bar--default', 'ayu-status-bar--bordered'])
    )
    expect(wrapper.find('.sb-left').text()).toBe('main')
    expect(wrapper.find('.sb-center').text()).toBe('Building...')
    expect(wrapper.find('.sb-right').text()).toBe('UTF-8')
  })
})

describe('AyuBottomNav', () => {
  const items = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 2, href: '#inbox' },
    { id: 'disabled', label: 'Soon', icon: 'settings', disabled: true },
  ]

  it('handles selection, native href clicks, badges, disabled items, and aria-current', async () => {
    const wrapper = mount(AyuBottomNav, {
      props: { items, modelValue: 'home', sticky: false },
    })
    expect(wrapper.classes()).not.toContain('ayu-bottom-nav--sticky')
    const btns = wrapper.findAll('.ayu-bottom-nav__item')
    expect(btns[0]!.attributes('aria-current')).toBe('page')
    expect(btns[1]!.text()).toContain('2')

    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true })
    btns[1]!.element.dispatchEvent(clickEvent)
    await nextTick()
    expect(clickEvent.defaultPrevented).toBe(false)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['inbox'])
    expect(wrapper.emitted('select')?.[0]).toEqual([items[1]])

    await btns[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })
})

describe('Responsive Layout Components', () => {
  it('AyuLayout variant="site" renders all named slots and width classes', () => {
    const wrapper = mount(AyuLayout, {
      props: { variant: 'site', maxWidth: 'narrow', showBottomNav: 'always' },
      slots: {
        header: '<div class="s-head">Header</div>',
        hero: '<div class="s-hero">Hero</div>',
        default: '<div class="s-main">Main</div>',
        footer: '<div class="s-foot">Footer</div>',
        'bottom-nav': '<div class="s-bnav">Bottom</div>',
      },
    })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['ayu-layout--site', 'ayu-layout--width-narrow', 'ayu-layout--bottom-always'])
    )
    expect(wrapper.find('.s-head').exists()).toBe(true)
    expect(wrapper.find('.s-hero').exists()).toBe(true)
    expect(wrapper.find('.s-main').exists()).toBe(true)
    expect(wrapper.find('.s-foot').exists()).toBe(true)
    expect(wrapper.find('.s-bnav').exists()).toBe(true)
  })

  it('AyuLayout variant="sidebar" exposes toggleSidebar and closeSidebar scoped props', async () => {
    const wrapper = mount(AyuLayout, {
      props: { variant: 'sidebar', sidebarWidth: 'lg', sidebarCollapsed: true, sidebarSide: 'right', contained: true },
      slots: {
        header: `<template #header="{ toggleSidebar }"><button class="toggle" @click="toggleSidebar">Toggle</button></template>`,
        sidebar: `<template #sidebar="{ closeSidebar }"><button class="close" @click="closeSidebar">Close</button></template>`,
        default: '<div class="sb-main">Content</div>',
        aside: '<div class="sb-aside">Aside</div>',
        footer: '<div class="sb-footer">Footer</div>',
      },
    })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'ayu-layout--sidebar',
        'ayu-layout--w-lg',
        'ayu-layout--collapsed',
        'ayu-layout--side-right',
      ])
    )
    expect(wrapper.find('.sb-main').exists()).toBe(true)
    expect(wrapper.find('.sb-aside').exists()).toBe(true)
    expect(wrapper.find('.sb-footer').exists()).toBe(true)

    await wrapper.get('.toggle').trigger('click')
    expect(wrapper.emitted('update:sidebarOpen')?.[0]).toEqual([true])
    await wrapper.get('.close').trigger('click')
    expect(wrapper.emitted('update:sidebarOpen')?.[1]).toEqual([false])
  })

  it('AyuDesktopLayout renders all desktop shell slots and framed modifier', async () => {
    const wrapper = mount(AyuDesktopLayout, {
      props: { framed: true, showPanel: true, contained: true },
      slots: {
        menubar: `<template #menubar="{ toggleSidebar }"><button class="mb-toggle" @click="toggleSidebar">Menu</button></template>`,
        toolbar: '<div class="d-tool">Tools</div>',
        'activity-bar': '<div class="d-act">Act</div>',
        sidebar: `<template #sidebar="{ closeSidebar }"><button class="d-close" @click="closeSidebar">Explorer</button></template>`,
        default: '<div class="d-work">Workspace</div>',
        panel: '<div class="d-panel">Terminal</div>',
        inspector: '<div class="d-insp">Inspector</div>',
        'status-bar': '<div class="d-stat">Ready</div>',
      },
    })
    expect(wrapper.classes()).toContain('ayu-desktop-layout--framed')
    expect(wrapper.find('.d-tool').exists()).toBe(true)
    expect(wrapper.find('.d-act').exists()).toBe(true)
    expect(wrapper.find('.d-work').exists()).toBe(true)
    expect(wrapper.find('.d-panel').exists()).toBe(true)
    expect(wrapper.find('.d-insp').exists()).toBe(true)
    expect(wrapper.find('.d-stat').exists()).toBe(true)

    await wrapper.get('.mb-toggle').trigger('click')
    expect(wrapper.emitted('update:sidebarOpen')?.[0]).toEqual([true])
    await wrapper.get('.d-close').trigger('click')
    expect(wrapper.emitted('update:sidebarOpen')?.[1]).toEqual([false])
  })

  it('supports destructured scoped slots without throwing in hasSlotContent', () => {
    const wrapper = mount(AyuLayout, {
      props: { variant: 'sidebar', contained: true },
      slots: {
        header: ({ toggleSidebar, isMobile }: { toggleSidebar: () => void; isMobile: boolean }) =>
          h('button', { class: 'sc-toggle', 'data-mobile': String(isMobile) }, typeof toggleSidebar),
        sidebar: ({ closeSidebar, collapsed }: { closeSidebar: () => void; collapsed: boolean }) =>
          h('button', { class: 'sc-close', 'data-collapsed': String(collapsed) }, typeof closeSidebar),
        default: '<div>Body</div>',
      },
    })
    expect(wrapper.find('.sc-toggle').text()).toBe('function')
    expect(wrapper.find('.sc-close').text()).toBe('function')

    const desktop = mount(AyuDesktopLayout, {
      props: { contained: true },
      slots: {
        menubar: ({ toggleSidebar, isMobile }: { toggleSidebar: () => void; isMobile: boolean }) =>
          h('button', { class: 'dm-toggle', 'data-mobile': String(isMobile) }, typeof toggleSidebar),
        sidebar: ({ closeSidebar }: { closeSidebar: () => void }) =>
          h('button', { class: 'dm-close' }, typeof closeSidebar),
        default: '<div>Editor</div>',
      },
    })
    expect(desktop.find('.dm-toggle').text()).toBe('function')
    expect(desktop.find('.dm-close').text()).toBe('function')
  })

  it('AyuLayout variant="split" renders sidebar/default panes, ratio class, and mobile reverse modifier', () => {
    const wrapper = mount(AyuLayout, {
      props: { variant: 'split', ratio: '2:1', reverseOnMobile: true, divided: true },
      slots: {
        header: '<div class="sp-head">Head</div>',
        sidebar: '<div class="sp-primary">Master</div>',
        default: '<div class="sp-secondary">Detail</div>',
        footer: '<div class="sp-foot">Foot</div>',
      },
    })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'ayu-layout--split',
        'ayu-layout--ratio-2-1',
        'ayu-layout--reverse-mobile',
        'ayu-layout--divided',
      ])
    )
    expect(wrapper.find('.sp-head').exists()).toBe(true)
    expect(wrapper.find('.sp-primary').exists()).toBe(true)
    expect(wrapper.find('.sp-secondary').exists()).toBe(true)
    expect(wrapper.find('.sp-foot').exists()).toBe(true)
  })

  it('gives uncontained mobile drawers modal dialog semantics, focus management, and Escape close', async () => {
    function stubWidth(width: number) {
      let cb: ResizeObserverCallback | null = null
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(callback: ResizeObserverCallback) {
            cb = callback
          }
          observe(target: Element) {
            cb?.([{ contentRect: { width } } as ResizeObserverEntry], this as unknown as ResizeObserver)
            void target
          }
          disconnect() {}
        }
      )
    }

    stubWidth(390)
    const outsideTrigger = document.createElement('button')
    outsideTrigger.textContent = 'Open sidebar'
    document.body.appendChild(outsideTrigger)
    outsideTrigger.focus()

    // AyuLayout variant="sidebar" mobile uncontained drawer
    const sidebar = mount(AyuLayout, {
      props: { variant: 'sidebar', sidebarOpen: false },
      slots: {
        sidebar: '<button class="sb-link">Home</button>',
        default: '<main>Content</main>',
      },
      attachTo: document.body,
    })
    const sbAside = sidebar.get('aside')
    expect(sbAside.attributes('role')).toBeUndefined()
    expect(sbAside.attributes('aria-modal')).toBeUndefined()

    await sidebar.setProps({ sidebarOpen: true })
    await nextTick()
    expect(sbAside.attributes('role')).toBe('dialog')
    expect(sbAside.attributes('aria-modal')).toBe('true')
    expect(sbAside.attributes('tabindex')).toBe('-1')
    expect(document.activeElement).toBe(sbAside.element)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await nextTick()
    expect(sidebar.emitted('update:sidebarOpen')?.[0]).toEqual([false])
    await sidebar.setProps({ sidebarOpen: false })
    await nextTick()
    expect(document.activeElement).toBe(outsideTrigger)
    sidebar.unmount()

    // DesktopLayout mobile uncontained drawer
    outsideTrigger.focus()
    const desktop = mount(AyuDesktopLayout, {
      props: { sidebarOpen: false },
      slots: {
        sidebar: '<button class="dk-link">Explorer</button>',
        default: '<main>Editor</main>',
      },
      attachTo: document.body,
    })
    const dkAside = desktop.get('aside')
    expect(dkAside.attributes('role')).toBeUndefined()
    expect(dkAside.attributes('aria-modal')).toBeUndefined()

    await desktop.setProps({ sidebarOpen: true })
    await nextTick()
    expect(dkAside.attributes('role')).toBe('dialog')
    expect(dkAside.attributes('aria-modal')).toBe('true')
    expect(dkAside.attributes('tabindex')).toBe('-1')
    expect(document.activeElement).toBe(dkAside.element)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await nextTick()
    expect(desktop.emitted('update:sidebarOpen')?.[0]).toEqual([false])
    await desktop.setProps({ sidebarOpen: false })
    await nextTick()
    expect(document.activeElement).toBe(outsideTrigger)
    desktop.unmount()
  })

  it('keeps DesktopLayout menubar/toolbar/framed unclipped, matches fractional width boundaries, and scopes nested layout selectors', () => {
    const desktopSrc = readFileSync(join(process.cwd(), 'app/components/ayu/DesktopLayout.vue'), 'utf8')
    const framedRule = desktopSrc.match(/\.ayu-desktop-layout--framed\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(framedRule).not.toMatch(/overflow(-[xy])?:\s*(auto|scroll|hidden|clip)/)
    const menubarRule = desktopSrc.match(/\.ayu-desktop-layout\s*>\s*\.ayu-desktop-layout__menubar\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(menubarRule).not.toMatch(/overflow(-[xy])?:\s*(auto|scroll|hidden|clip)/)
    expect(menubarRule).toContain('z-index: var(--z-dropdown)')
    const toolbarRule = desktopSrc.match(/\.ayu-desktop-layout\s*>\s*\.ayu-desktop-layout__toolbar\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(toolbarRule).not.toMatch(/overflow(-[xy])?:\s*(auto|scroll|hidden|clip)/)
    expect(toolbarRule).toContain('flex-wrap: wrap')
    expect(desktopSrc).toContain('@container ayu-desktop (width < 720px)')
    expect(desktopSrc).not.toContain('@container ayu-desktop (max-width: 719px)')

    const layoutSrc = readFileSync(join(process.cwd(), 'app/components/ayu/Layout.vue'), 'utf8')
    expect(layoutSrc).toContain('@container ayu-layout (width < 768px)')
    expect(layoutSrc).not.toContain('@container ayu-layout (max-width: 767px)')
    expect(layoutSrc).toMatch(
      /\.ayu-layout--side-right\s*>\s*\.ayu-layout__body\s*>\s*\.ayu-layout__sidebar\.ayu-layout__sidebar--open\s*\{[^}]*transform:\s*translateX\(0\)/
    )
    expect(layoutSrc).toContain('.ayu-layout--bottom-mobile > .ayu-layout__bottom-nav')
    expect(layoutSrc).toContain('.ayu-layout--width-narrow > .ayu-layout__main > .ayu-layout__container')
    expect(layoutSrc).toContain('.ayu-layout--ratio-1-3 > .ayu-layout__split-grid')
    expect(layoutSrc).toContain('.ayu-layout--divided > .ayu-layout__split-grid > .ayu-layout__split-primary')
    const headerRule = layoutSrc.match(/\.ayu-layout\s*>\s*\.ayu-layout__header\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(headerRule).toContain('position: relative')
    expect(headerRule).toContain('z-index: var(--z-sticky)')
    expect(layoutSrc).toMatch(
      /@container ayu-layout \(width >= 768px\)\s*\{\s*\.ayu-layout:not\(\.ayu-layout--contained\)\s*>\s*\.ayu-layout__body\s*>\s*\.ayu-layout__sidebar\s*\{[^}]*position:\s*sticky/
    )
    expect(layoutSrc).toMatch(
      /@container ayu-layout \(width >= 1024px\)\s*\{\s*\.ayu-layout:not\(\.ayu-layout--contained\)\s*>\s*\.ayu-layout__body\s*>\s*\.ayu-layout__aside\s*\{[^}]*position:\s*sticky/
    )
    expect(layoutSrc).not.toMatch(
      /\.ayu-layout:not\(\.ayu-layout--contained\)\s*>\s*\.ayu-layout__body\s*>\s*\.ayu-layout__sidebar,\s*\.ayu-layout:not\(\.ayu-layout--contained\)\s*>\s*\.ayu-layout__body\s*>\s*\.ayu-layout__aside/
    )
  })

  it('gates modal scroll lock on mounted sidebar and coordinates contained focus restoration & Escape stack', async () => {
    vi.stubGlobal('ResizeObserver', class {
      cb: ResizeObserverCallback
      constructor(cb: ResizeObserverCallback) {
        this.cb = cb
      }
      observe(target: Element) {
        this.cb([{ contentRect: { width: 500 } } as ResizeObserverEntry], this as unknown as ResizeObserver)
        void target
      }
      disconnect() {}
      unobserve() {}
    })

    // 1. DesktopLayout with showSidebar=false must NOT activate modal/scroll lock
    document.documentElement.style.overflow = ''
    const emptyDesktop = mount(AyuDesktopLayout, {
      props: { showSidebar: false, sidebarOpen: true },
      slots: { default: '<main>Editor</main>' },
      attachTo: document.body,
    })
    await nextTick()
    expect(document.documentElement.style.overflow).toBe('')
    emptyDesktop.unmount()

    // 2. AyuLayout variant="sidebar" with empty sidebar slot must NOT activate modal/scroll lock
    const emptySidebar = mount(AyuLayout, {
      props: { variant: 'sidebar', sidebarOpen: true },
      slots: { default: '<main>Content</main>' },
      attachTo: document.body,
    })
    await nextTick()
    expect(document.documentElement.style.overflow).toBe('')
    emptySidebar.unmount()

    // 3. Contained HamburgerMenu restores focus on close button AND skips Escape while a modal is open
    const hmenu = mount(AyuHamburgerMenu, {
      props: { modelValue: false, title: 'Menu', contained: true },
      slots: { default: '<button class="hm-item">Item</button>' },
      attachTo: document.body,
    })
    const trigger = hmenu.get('button.ayu-hmenu__trigger').element as HTMLButtonElement
    trigger.focus()
    await hmenu.setProps({ modelValue: true })
    await nextTick()
    const itemBtn = hmenu.get('button.hm-item').element as HTMLButtonElement
    itemBtn.focus()

    // Open a modal drawer on top and press Escape: contained menu must stay open
    const modal = mount(AyuHamburgerMenu, {
      props: { modelValue: true, title: 'Modal', contained: false },
      slots: { default: '<button class="md-item">Modal Item</button>' },
      attachTo: document.body,
    })
    await nextTick()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await nextTick()
    expect(hmenu.emitted('update:modelValue')).toBeUndefined()
    expect(modal.emitted('update:modelValue')?.[0]).toEqual([false])
    modal.unmount()
    await nextTick()

    // Closing contained drawer via model update with focus inside restores trigger focus
    itemBtn.focus()
    await hmenu.setProps({ modelValue: false })
    await nextTick()
    expect(document.activeElement).toBe(trigger)
    hmenu.unmount()

    // 4. Contained AyuLayout variant="sidebar" restores opener focus when closed with focus inside
    const opener = document.createElement('button')
    opener.textContent = 'Open Sidebar'
    document.body.appendChild(opener)
    opener.focus()
    const sidebar = mount(AyuLayout, {
      props: { variant: 'sidebar', contained: true, sidebarOpen: false },
      slots: { sidebar: '<button class="sb-item">Link</button>', default: '<main>Main</main>' },
      attachTo: document.body,
    })
    await sidebar.setProps({ sidebarOpen: true })
    await nextTick()
    const sbItem = sidebar.get('button.sb-item').element as HTMLButtonElement
    sbItem.focus()
    await sidebar.setProps({ sidebarOpen: false })
    await nextTick()
    expect(document.activeElement).toBe(opener)
    sidebar.unmount()

    // 5. Contained DesktopLayout restores opener focus when closed with focus inside
    opener.focus()
    const desktop = mount(AyuDesktopLayout, {
      props: { contained: true, sidebarOpen: false },
      slots: { sidebar: '<button class="dk-item">File</button>', default: '<main>Editor</main>' },
      attachTo: document.body,
    })
    await desktop.setProps({ sidebarOpen: true })
    await nextTick()
    const dkItem = desktop.get('button.dk-item').element as HTMLButtonElement
    dkItem.focus()
    await desktop.setProps({ sidebarOpen: false })
    await nextTick()
    expect(document.activeElement).toBe(opener)
    desktop.unmount()
  })

  it('supports floating card mode across chrome, navigation, and layout components', async () => {
    expect(mount(AyuHeader, { props: { floating: true } }).classes()).toContain('ayu-header--floating')
    expect(mount(AyuBottomNav, { props: { items: [], floating: true } }).classes()).toContain('ayu-bottom-nav--floating')
    expect(mount(AyuStatusBar, { props: { floating: true } }).classes()).toContain('ayu-status-bar--floating')
    expect(mount(AyuSidebarNav, { props: { sections: [], floating: true } }).classes()).toContain('ayu-sidenav--floating')
    expect(mount(AyuLayout, { props: { variant: 'site', floating: true } }).classes()).toEqual(
      expect.arrayContaining(['ayu-layout--site', 'ayu-layout--floating'])
    )
    expect(mount(AyuLayout, { props: { variant: 'sidebar', floating: true } }).classes()).toEqual(
      expect.arrayContaining(['ayu-layout--sidebar', 'ayu-layout--floating'])
    )
    expect(mount(AyuDesktopLayout, { props: { floating: true } }).classes()).toContain('ayu-desktop-layout--floating')
    expect(mount(AyuLayout, { props: { variant: 'split', floating: true } }).classes()).toEqual(
      expect.arrayContaining(['ayu-layout--split', 'ayu-layout--floating'])
    )
    expect(mount(AyuLayout, { props: { variant: 'bento', floating: true } }).classes()).toEqual(
      expect.arrayContaining(['ayu-layout--bento', 'ayu-layout--floating'])
    )

    const hmenu = mount(AyuHamburgerMenu, {
      props: { modelValue: true, floating: true, contained: true },
      slots: { default: '<span>Links</span>' },
      attachTo: document.body,
    })
    await nextTick()
    expect(hmenu.get('[role="dialog"]').classes()).toContain('ayu-hmenu__panel--floating')
  })

  it('animates sidenav drawers and backdrops off on close', () => {
    const motionSrc = readFileSync(join(process.cwd(), 'app/assets/css/motion.css'), 'utf8')
    expect(motionSrc).toContain('.ayu-backdrop-leave-active')
    expect(motionSrc).toContain('var(--duration-surface-exit)')

    const hmenuSrc = readFileSync(join(process.cwd(), 'app/components/ayu/HamburgerMenu.vue'), 'utf8')
    expect(hmenuSrc).toContain('<Transition name="ayu-hmenu">')
    expect(hmenuSrc).toContain('.ayu-hmenu-leave-active')
    expect(hmenuSrc).toContain('.ayu-hmenu-leave-to .ayu-hmenu__panel--left')
    expect(hmenuSrc).toContain('.ayu-hmenu-leave-to .ayu-hmenu__panel--right')

    const layoutSrc = readFileSync(join(process.cwd(), 'app/components/ayu/Layout.vue'), 'utf8')
    expect(layoutSrc).toContain('<Transition name="ayu-backdrop">')
    expect(layoutSrc).toContain('visibility 0s var(--duration-surface-exit)')

    const desktopSrc = readFileSync(join(process.cwd(), 'app/components/ayu/DesktopLayout.vue'), 'utf8')
    expect(desktopSrc).toContain('<Transition name="ayu-backdrop">')
    expect(desktopSrc).toContain('visibility 0s var(--duration-surface-exit)')
  })

  it('renders AyuLayout variant="bento" with named tile slots, preset/gap/width modifiers, and bottom-nav gating', () => {
    const wrapper = mount(AyuLayout, {
      props: {
        variant: 'bento',
        preset: 'dashboard',
        gap: 'lg',
        maxWidth: 'wide',
        stickyHeader: false,
        padded: false,
        showBottomNav: 'always',
      },
      slots: {
        header: '<div class="bento-h">Header</div>',
        sidebar: '<div class="bento-side">Nav</div>',
        hero: '<div class="bento-hero">Hero</div>',
        aside: '<div class="bento-sec">Secondary</div>',
        accent: '<div class="bento-acc">Accent</div>',
        wide: '<div class="bento-wide">Wide</div>',
        default: '<div class="bento-main">Main</div>',
        footer: '<div class="bento-f">Footer</div>',
        'bottom-nav': '<div class="bento-bn">BottomNav</div>',
      },
    })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'ayu-layout--bento',
        'ayu-layout--preset-dashboard',
        'ayu-layout--gap-lg',
        'ayu-layout--width-wide',
        'ayu-layout--bottom-always',
      ])
    )
    expect(wrapper.classes()).not.toContain('ayu-layout--sticky-header')
    expect(wrapper.classes()).not.toContain('ayu-layout--padded')
    expect(wrapper.find('.bento-h').text()).toBe('Header')
    expect(wrapper.find('.bento-side').text()).toBe('Nav')
    expect(wrapper.find('.bento-hero').text()).toBe('Hero')
    expect(wrapper.find('.bento-sec').text()).toBe('Secondary')
    expect(wrapper.find('.bento-acc').text()).toBe('Accent')
    expect(wrapper.find('.bento-wide').text()).toBe('Wide')
    expect(wrapper.find('.bento-main').text()).toBe('Main')
    expect(wrapper.find('.bento-f').text()).toBe('Footer')
    expect(wrapper.find('.bento-bn').text()).toBe('BottomNav')

    const hiddenNav = mount(AyuLayout, {
      props: { variant: 'bento', showBottomNav: 'never' },
      slots: { 'bottom-nav': '<div class="bento-bn">Hidden</div>' },
    })
    expect(hiddenNav.find('.bento-bn').exists()).toBe(false)
  })

  it('uses contrast-safe Light mode tokens in BottomNav/SidebarNav and closes preview drawers on layout tab change', () => {
    const bottomNavSrc = readFileSync(join(process.cwd(), 'app/components/ayu/BottomNav.vue'), 'utf8')
    expect(bottomNavSrc).toMatch(/\.ayu-bottom-nav__item--active\s+\.ayu-bottom-nav__indicator\s*\{[^}]*var\(--accent-text\)/)

    const sidebarNavSrc = readFileSync(join(process.cwd(), 'app/components/ayu/SidebarNav.vue'), 'utf8')
    expect(sidebarNavSrc).toMatch(/\.ayu-sidenav__item--active\s+\.ayu-sidenav__indicator\s*\{[^}]*var\(--accent-text\)/)
    expect(sidebarNavSrc).not.toMatch(/ayu-sidenav__heading[^"]*ayu-muted/)
    expect(sidebarNavSrc).toMatch(/\.ayu-sidenav__badge\s*\{[^}]*color:\s*var\(--text-primary\)/)

    const layoutsPanelSrc = readFileSync(join(process.cwd(), 'app/components/playground/LayoutsPanel.vue'), 'utf8')
    expect(layoutsPanelSrc).toMatch(/function closePreviewDrawers\(\)\s*\{[\s\S]*?siteMenuOpen\.value\s*=\s*false[\s\S]*?sidebarOpen\.value\s*=\s*false[\s\S]*?desktopSidebarOpen\.value\s*=\s*false/)
    expect(layoutsPanelSrc).toContain('watch(activeLayoutTab, closePreviewDrawers)')
    expect(layoutsPanelSrc).toMatch(/watch\(\s*\(\)\s*=>\s*props\.active,[\s\S]*?if\s*\(!isActive\)\s*closePreviewDrawers\(\)/)
    expect(layoutsPanelSrc).toMatch(/\.preview-frame\s*\{[^}]*isolation:\s*isolate[^}]*z-index:\s*0/)
  })

  it('isolates nested layout stacking contexts and elevates outer header above content when a popover is open', () => {
    const layoutSrc = readFileSync(join(process.cwd(), 'app/components/ayu/Layout.vue'), 'utf8')
    expect(layoutSrc).toMatch(/\.ayu-layout\s*\{[^}]*isolation:\s*isolate[^}]*z-index:\s*0/)
    expect(layoutSrc).toMatch(/\.ayu-layout\s*>\s*\.ayu-layout__header:has\(\[aria-expanded='true'\]\)\s*\{[^}]*z-index:\s*var\(--z-popover\)/)
    expect(layoutSrc).toMatch(/\.ayu-layout\s*>\s*\.ayu-layout__split-grid\s*>\s*\.ayu-layout__split-secondary:only-child\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/)

    const desktopSrc = readFileSync(join(process.cwd(), 'app/components/ayu/DesktopLayout.vue'), 'utf8')
    expect(desktopSrc).toMatch(/\.ayu-desktop-layout\s*\{[^}]*isolation:\s*isolate[^}]*z-index:\s*0/)

    const tabsSrc = readFileSync(join(process.cwd(), 'app/components/ayu/Tabs.vue'), 'utf8')
    expect(tabsSrc).toContain('<div v-show="!hideTabs" class="ayu-tablist-track">')

    const indexSrc = readFileSync(join(process.cwd(), 'app/pages/index.vue'), 'utf8')
    expect(indexSrc.match(/<LazyLayoutsPanel :active="activeTab === 'layouts'" \/>/g)).toHaveLength(2)
    expect(indexSrc).toMatch(/\.desktop-shell\s*\{[^}]*height:\s*100dvh/)
  })

  it('toggles DesktopLayout toolbar with showToolbar prop', () => {
    const shown = mount(AyuDesktopLayout, {
      slots: { toolbar: '<div class="dt-tool">Toolbar</div>', default: '<main>Editor</main>' },
    })
    expect(shown.find('.dt-tool').exists()).toBe(true)

    const hidden = mount(AyuDesktopLayout, {
      props: { showToolbar: false },
      slots: { toolbar: '<div class="dt-tool">Toolbar</div>', default: '<main>Editor</main>' },
    })
    expect(hidden.find('.dt-tool').exists()).toBe(false)
  })
})
