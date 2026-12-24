import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import AyuBentoLayout from '~/components/ayu/BentoLayout.vue'
import AyuBottomNav from '~/components/ayu/BottomNav.vue'
import AyuDesktopLayout from '~/components/ayu/DesktopLayout.vue'
import AyuHamburgerMenu from '~/components/ayu/HamburgerMenu.vue'
import AyuHeader from '~/components/ayu/Header.vue'
import AyuSidebarLayout from '~/components/ayu/SidebarLayout.vue'
import AyuSidebarNav from '~/components/ayu/SidebarNav.vue'
import AyuSiteLayout from '~/components/ayu/SiteLayout.vue'
import AyuSplitLayout from '~/components/ayu/SplitLayout.vue'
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
    const wrapper = mount(AyuStatusBar, {
      props: { variant: 'accent', live: true, density: 'default' },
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
  it('AyuSiteLayout renders all named slots and width classes', () => {
    const wrapper = mount(AyuSiteLayout, {
      props: { maxWidth: 'narrow', showBottomNav: 'always' },
      slots: {
        header: '<div class="s-head">Header</div>',
        hero: '<div class="s-hero">Hero</div>',
        default: '<div class="s-main">Main</div>',
        footer: '<div class="s-foot">Footer</div>',
        'bottom-nav': '<div class="s-bnav">Bottom</div>',
      },
    })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['ayu-site-layout--width-narrow', 'ayu-site-layout--bottom-always'])
    )
    expect(wrapper.find('.s-head').exists()).toBe(true)
    expect(wrapper.find('.s-hero').exists()).toBe(true)
    expect(wrapper.find('.s-main').exists()).toBe(true)
    expect(wrapper.find('.s-foot').exists()).toBe(true)
    expect(wrapper.find('.s-bnav').exists()).toBe(true)
  })

  it('AyuSidebarLayout exposes toggleSidebar and closeSidebar scoped props', async () => {
    const wrapper = mount(AyuSidebarLayout, {
      props: { sidebarWidth: 'lg', sidebarCollapsed: true, sidebarSide: 'right', contained: true },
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
        'ayu-sidebar-layout--w-lg',
        'ayu-sidebar-layout--collapsed',
        'ayu-sidebar-layout--side-right',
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
    const wrapper = mount(AyuSidebarLayout, {
      props: { contained: true },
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

  it('AyuSplitLayout renders primary/secondary panes, ratio class, and mobile reverse modifier', () => {
    const wrapper = mount(AyuSplitLayout, {
      props: { ratio: '2:1', reverseOnMobile: true, divided: true },
      slots: {
        header: '<div class="sp-head">Head</div>',
        primary: '<div class="sp-primary">Master</div>',
        secondary: '<div class="sp-secondary">Detail</div>',
        footer: '<div class="sp-foot">Foot</div>',
      },
    })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'ayu-split-layout--ratio-2-1',
        'ayu-split-layout--reverse-mobile',
        'ayu-split-layout--divided',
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

    // SidebarLayout mobile uncontained drawer
    const sidebar = mount(AyuSidebarLayout, {
      props: { sidebarOpen: false },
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

    const sidebarSrc = readFileSync(join(process.cwd(), 'app/components/ayu/SidebarLayout.vue'), 'utf8')
    expect(sidebarSrc).toContain('@container ayu-sidebar (width < 768px)')
    expect(sidebarSrc).not.toContain('@container ayu-sidebar (max-width: 767px)')
    expect(sidebarSrc).toMatch(
      /\.ayu-sidebar-layout--side-right\s*>\s*\.ayu-sidebar-layout__body\s*>\s*\.ayu-sidebar-layout__sidebar\.ayu-sidebar-layout__sidebar--open\s*\{[^}]*transform:\s*translateX\(0\)/
    )

    const siteSrc = readFileSync(join(process.cwd(), 'app/components/ayu/SiteLayout.vue'), 'utf8')
    expect(siteSrc).toContain('.ayu-site-layout--bottom-mobile > .ayu-site-layout__bottom-nav')
    expect(siteSrc).toContain('.ayu-site-layout--width-narrow > .ayu-site-layout__main > .ayu-site-layout__container')

    const splitSrc = readFileSync(join(process.cwd(), 'app/components/ayu/SplitLayout.vue'), 'utf8')
    expect(splitSrc).toContain('.ayu-split-layout--ratio-1-3 > .ayu-split-layout__grid')
    expect(splitSrc).toContain('.ayu-split-layout--divided > .ayu-split-layout__grid > .ayu-split-layout__primary')
    const splitHeaderRule = splitSrc.match(/\.ayu-split-layout\s*>\s*\.ayu-split-layout__header\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(splitHeaderRule).toContain('position: relative')
    expect(splitHeaderRule).toContain('z-index: var(--z-sticky)')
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

    // 2. SidebarLayout with empty sidebar slot must NOT activate modal/scroll lock
    const emptySidebar = mount(AyuSidebarLayout, {
      props: { sidebarOpen: true },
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

    // 4. Contained SidebarLayout restores opener focus when closed with focus inside
    const opener = document.createElement('button')
    opener.textContent = 'Open Sidebar'
    document.body.appendChild(opener)
    opener.focus()
    const sidebar = mount(AyuSidebarLayout, {
      props: { contained: true, sidebarOpen: false },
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
    expect(mount(AyuSiteLayout, { props: { floating: true } }).classes()).toContain('ayu-site-layout--floating')
    expect(mount(AyuSidebarLayout, { props: { floating: true } }).classes()).toContain('ayu-sidebar-layout--floating')
    expect(mount(AyuDesktopLayout, { props: { floating: true } }).classes()).toContain('ayu-desktop-layout--floating')
    expect(mount(AyuSplitLayout, { props: { floating: true } }).classes()).toContain('ayu-split-layout--floating')
    expect(mount(AyuBentoLayout, { props: { floating: true } }).classes()).toContain('ayu-bento-layout--floating')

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

    const sidebarSrc = readFileSync(join(process.cwd(), 'app/components/ayu/SidebarLayout.vue'), 'utf8')
    expect(sidebarSrc).toContain('<Transition name="ayu-backdrop">')
    expect(sidebarSrc).toContain('visibility 0s var(--duration-surface-exit)')

    const desktopSrc = readFileSync(join(process.cwd(), 'app/components/ayu/DesktopLayout.vue'), 'utf8')
    expect(desktopSrc).toContain('<Transition name="ayu-backdrop">')
    expect(desktopSrc).toContain('visibility 0s var(--duration-surface-exit)')
  })

  it('renders AyuBentoLayout with named tile slots, preset/gap/width modifiers, and bottom-nav gating', () => {
    const wrapper = mount(AyuBentoLayout, {
      props: {
        preset: 'dashboard',
        gap: 'lg',
        maxWidth: 'wide',
        stickyHeader: false,
        padded: false,
        showBottomNav: 'always',
      },
      slots: {
        header: '<div class="bento-h">Header</div>',
        side: '<div class="bento-side">Nav</div>',
        hero: '<div class="bento-hero">Hero</div>',
        secondary: '<div class="bento-sec">Secondary</div>',
        accent: '<div class="bento-acc">Accent</div>',
        wide: '<div class="bento-wide">Wide</div>',
        default: '<div class="bento-main">Main</div>',
        footer: '<div class="bento-f">Footer</div>',
        'bottom-nav': '<div class="bento-bn">BottomNav</div>',
      },
    })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'ayu-bento-layout--preset-dashboard',
        'ayu-bento-layout--gap-lg',
        'ayu-bento-layout--width-wide',
        'ayu-bento-layout--bottom-always',
      ])
    )
    expect(wrapper.classes()).not.toContain('ayu-bento-layout--sticky-header')
    expect(wrapper.classes()).not.toContain('ayu-bento-layout--padded')
    expect(wrapper.find('.bento-h').text()).toBe('Header')
    expect(wrapper.find('.bento-side').text()).toBe('Nav')
    expect(wrapper.find('.bento-hero').text()).toBe('Hero')
    expect(wrapper.find('.bento-sec').text()).toBe('Secondary')
    expect(wrapper.find('.bento-acc').text()).toBe('Accent')
    expect(wrapper.find('.bento-wide').text()).toBe('Wide')
    expect(wrapper.find('.bento-main').text()).toBe('Main')
    expect(wrapper.find('.bento-f').text()).toBe('Footer')
    expect(wrapper.find('.bento-bn').text()).toBe('BottomNav')

    const hiddenNav = mount(AyuBentoLayout, {
      props: { showBottomNav: 'never' },
      slots: { 'bottom-nav': '<div class="bento-bn">Hidden</div>' },
    })
    expect(hiddenNav.find('.bento-bn').exists()).toBe(false)
  })
})
