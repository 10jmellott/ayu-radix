import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import AyuTabs from '~/components/ayu/Tabs.vue'
import AyuAccordion from '~/components/ayu/Accordion.vue'
import AyuCollapsible from '~/components/ayu/Collapsible.vue'
import AyuDropdownMenu from '~/components/ayu/DropdownMenu.vue'
import AyuContextMenu from '~/components/ayu/ContextMenu.vue'
import AyuMenubar from '~/components/ayu/Menubar.vue'
import AyuNavigationMenu from '~/components/ayu/NavigationMenu.vue'
import AyuPopover from '~/components/ayu/Popover.vue'
import AyuTooltip from '~/components/ayu/Tooltip.vue'
import AyuHoverCard from '~/components/ayu/HoverCard.vue'
import AyuDialog from '~/components/ayu/Dialog.vue'
import AyuTable from '~/components/ayu/Table.vue'
import AyuCard from '~/components/ayu/Card.vue'
import AyuToolbar from '~/components/ayu/Toolbar.vue'
import AyuToggleGroup from '~/components/ayu/ToggleGroup.vue'
import AyuToastViewport from '~/components/ayu/ToastViewport.vue'
import { useToast } from '~/composables/useToast'

describe('Ayu Overlays, Navigation & Data Primitives', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    useToast().clear()
  })

  it('AyuTabs switches tabs via click and ArrowRight keyboard navigation', async () => {
    const wrapper = mount(AyuTabs, {
      props: {
        modelValue: 'one',
        tabs: [
          { id: 'one', label: 'Workspace' },
          { id: 'two', label: 'Gallery' },
        ],
      },
    })
    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs[0]!.attributes('aria-selected')).toBe('true')

    await tabs[0]!.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['two'])
  })

  it('AyuTabs lazy mode defers mounting inactive tab panels until visited', async () => {
    const wrapper = mount(AyuTabs, {
      props: {
        modelValue: 'one',
        lazy: true,
        tabs: [
          { id: 'one', label: 'Workspace' },
          { id: 'two', label: 'Bundle' },
        ],
      },
      slots: {
        one: '<div class="slot-one">First</div>',
        two: '<div class="slot-two">Second</div>',
      },
    })
    expect(wrapper.find('.slot-one').exists()).toBe(true)
    expect(wrapper.find('.slot-two').exists()).toBe(false)

    await wrapper.setProps({ modelValue: 'two' })
    expect(wrapper.find('.slot-two').exists()).toBe(true)

    await wrapper.setProps({ modelValue: 'one' })
    expect(wrapper.find('.slot-two').exists()).toBe(true)
  })

  it('AyuTabs renders sliding tablist indicator and maintains consistent classes/attributes on selection', async () => {
    const wrapper = mount(AyuTabs, {
      props: {
        modelValue: 'overview',
        tabs: [
          { id: 'overview', label: 'Overview' },
          { id: 'tokens', label: 'Tokens' },
          { id: 'api', label: 'API' },
        ],
      },
    })

    const indicator = wrapper.find('.ayu-tablist__indicator')
    expect(indicator.exists()).toBe(true)
    expect(indicator.attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.ayu-tablist-track > [role="tablist"]').exists()).toBe(true)

    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs).toHaveLength(3)
    expect(tabs[0]!.classes()).toContain('ayu-tab')
    expect(tabs[0]!.attributes('aria-selected')).toBe('true')
    expect(tabs[0]!.attributes('tabindex')).toBe('0')
    expect(tabs[1]!.attributes('aria-selected')).toBe('false')
    expect(tabs[1]!.attributes('tabindex')).toBe('-1')

    await wrapper.setProps({ modelValue: 'tokens' })
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.ayu-tablist__indicator').exists()).toBe(true)
    expect(tabs[0]!.classes()).toContain('ayu-tab')
    expect(tabs[1]!.classes()).toContain('ayu-tab')
    expect(tabs[0]!.attributes('aria-selected')).toBe('false')
    expect(tabs[0]!.attributes('tabindex')).toBe('-1')
    expect(tabs[1]!.attributes('aria-selected')).toBe('true')
    expect(tabs[1]!.attributes('tabindex')).toBe('0')
  })

  it('AyuAccordion expands and collapses smoothly with classes and aria attributes', async () => {
    const wrapper = mount(AyuAccordion, {
      props: {
        type: 'single',
        defaultOpen: ['a'],
        items: [
          { id: 'a', title: 'First', content: 'Body A' },
          { id: 'b', title: 'Second', content: 'Body B' },
        ],
      },
    })
    const triggers = wrapper.findAll('button.ayu-accordion__trigger')
    const panels = wrapper.findAll('.ayu-accordion__panel')
    const chevrons = wrapper.findAll('.ayu-accordion__chevron')

    // Initial state: first open, second closed
    expect(triggers[0]!.attributes('aria-expanded')).toBe('true')
    expect(triggers[1]!.attributes('aria-expanded')).toBe('false')
    expect(panels[0]!.attributes('aria-hidden')).toBe('false')
    expect(panels[0]!.attributes('inert')).toBeUndefined()
    expect(panels[0]!.classes()).toContain('ayu-accordion__panel--open')
    expect(chevrons[0]!.classes()).toContain('ayu-accordion__chevron--open')

    expect(panels[1]!.attributes('aria-hidden')).toBe('true')
    expect(panels[1]!.attributes('inert')).toBeDefined()
    expect(panels[1]!.classes()).not.toContain('ayu-accordion__panel--open')
    expect(chevrons[1]!.classes()).not.toContain('ayu-accordion__chevron--open')

    // Switch to second item
    await triggers[1]!.trigger('click')
    expect(triggers[0]!.attributes('aria-expanded')).toBe('false')
    expect(panels[0]!.attributes('aria-hidden')).toBe('true')
    expect(panels[0]!.attributes('inert')).toBeDefined()
    expect(panels[0]!.classes()).not.toContain('ayu-accordion__panel--open')
    expect(chevrons[0]!.classes()).not.toContain('ayu-accordion__chevron--open')

    expect(triggers[1]!.attributes('aria-expanded')).toBe('true')
    expect(panels[1]!.attributes('aria-hidden')).toBe('false')
    expect(panels[1]!.attributes('inert')).toBeUndefined()
    expect(panels[1]!.classes()).toContain('ayu-accordion__panel--open')
    expect(chevrons[1]!.classes()).toContain('ayu-accordion__chevron--open')

    // Clicking active item collapses it cleanly
    await triggers[1]!.trigger('click')
    expect(triggers[1]!.attributes('aria-expanded')).toBe('false')
    expect(panels[1]!.attributes('aria-hidden')).toBe('true')
    expect(panels[1]!.classes()).not.toContain('ayu-accordion__panel--open')
  })

  it('AyuCollapsible collapses and hides all default-slot content cleanly', async () => {
    const wrapper = mount(AyuCollapsible, {
      props: { title: 'Starred', defaultOpen: true },
      slots: {
        default: '<div class="item-1">Repo 1</div><div class="item-2">Repo 2</div>',
      },
    })
    const btn = wrapper.find('button.ayu-collapsible__trigger')
    const panel = wrapper.find('.ayu-collapsible__panel')

    // Without #pinned slot, pinned wrapper is not rendered
    expect(wrapper.find('.ayu-collapsible__pinned').exists()).toBe(false)

    // Initially open
    expect(btn.attributes('aria-expanded')).toBe('true')
    expect(panel.classes()).toContain('ayu-collapsible__panel--open')
    expect(panel.attributes('aria-hidden')).toBe('false')
    expect(panel.attributes('inert')).toBeUndefined()
    expect(panel.find('.item-1').exists()).toBe(true)
    expect(panel.find('.item-2').exists()).toBe(true)

    // Collapse hides all default-slot content inside the panel
    await btn.trigger('click')
    expect(btn.attributes('aria-expanded')).toBe('false')
    expect(panel.classes()).not.toContain('ayu-collapsible__panel--open')
    expect(panel.attributes('aria-hidden')).toBe('true')
    expect(panel.attributes('inert')).toBeDefined()

    // Re-open restores expanded state
    await btn.trigger('click')
    expect(btn.attributes('aria-expanded')).toBe('true')
    expect(panel.classes()).toContain('ayu-collapsible__panel--open')
    expect(panel.attributes('aria-hidden')).toBe('false')
    expect(panel.attributes('inert')).toBeUndefined()
  })

  it('AyuDropdownMenu opens on click, emits select, and closes', async () => {
    const wrapper = mount(AyuDropdownMenu, {
      props: {
        label: 'Actions',
        items: [
          { id: 'dup', label: 'Duplicate' },
          { id: 'del', label: 'Delete', danger: true },
        ],
      },
    })
    await wrapper.find('button').trigger('click')
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)

    const items = wrapper.findAll('[role="menuitem"]')
    await items[0]!.trigger('click')
    expect(wrapper.emitted('select')?.[0]).toEqual(['dup'])
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('AyuContextMenu opens on right-click (contextmenu) and emits selection', async () => {
    const wrapper = mount(AyuContextMenu, {
      props: {
        items: [{ id: 'inspect', label: 'Inspect' }],
      },
    })
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    await wrapper.find('.ayu-context-zone').trigger('contextmenu')
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)

    await wrapper.find('[role="menuitem"]').trigger('click')
    expect(wrapper.emitted('select')?.[0]).toEqual(['inspect'])
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('AyuMenubar opens on click and switches on hover while open', async () => {
    const wrapper = mount(AyuMenubar, {
      props: {
        menus: [
          { id: 'file', label: 'File', items: [{ id: 'new', label: 'New' }] },
          { id: 'edit', label: 'Edit', items: [{ id: 'undo', label: 'Undo' }] },
        ],
      },
    })
    const triggers = wrapper.findAll('.ayu-menubar__trigger')
    await triggers[0]!.trigger('click')
    expect(triggers[0]!.attributes('aria-expanded')).toBe('true')

    await triggers[1]!.trigger('pointerenter', { pointerType: 'mouse' })
    expect(triggers[1]!.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('[role="menu"]').text()).toContain('Undo')
  })

  it('AyuNavigationMenu toggles panel on click', async () => {
    const wrapper = mount(AyuNavigationMenu, {
      props: {
        items: [{ id: 'learn', label: 'Learn', panelTitle: 'Primitives', panelDescription: 'Accessible UI' }],
      },
    })
    await wrapper.find('button').trigger('click')
    expect(wrapper.find('.ayu-navmenu__panel').exists()).toBe(true)
    expect(wrapper.text()).toContain('Primitives')
  })

  it('AyuPopover opens and closes cleanly', async () => {
    const wrapper = mount(AyuPopover, {
      props: { label: 'Dimensions', title: 'Size' },
      slots: { default: '<p>Width: 1280px</p>' },
    })
    await wrapper.find('.ayu-popover__trigger').trigger('click')
    expect(wrapper.find('[role="dialog"]').exists()).toBe(true)

    await wrapper.find('.ayu-popover__close').trigger('click')
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
  })

  it.each([
    { name: 'keeps the requested edge when it fits', align: 'right', left: 600, viewport: 1000, side: 'right', style: '' },
    { name: 'flips right to left near the left edge', align: 'right', left: 16, viewport: 1000, side: 'left', style: '' },
    { name: 'flips left to right near the right edge', align: 'left', left: 880, viewport: 1000, side: 'right', style: '' },
    { name: 'clamps when neither edge fits', align: 'right', left: 100, viewport: 320, side: 'right', style: 'left: -92px' },
  ] as const)('AyuPopover $name', async ({ align, left, viewport, side, style }) => {
    const spies = [
      vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(viewport),
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(280),
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(left, 0, 112, 40)),
    ]
    const wrapper = mount(AyuPopover, { props: { label: 'Customize', align } })
    try {
      await wrapper.find('.ayu-popover__trigger').trigger('click')
      await nextTick()
      const panel = wrapper.get('[role="dialog"]')
      expect(panel.classes()).toContain(`ayu-popover__panel--${side}`)
      const inline = panel.attributes('style') ?? ''
      if (style) expect(inline).toContain(style)
      else expect(inline).not.toContain('left')
    } finally {
      wrapper.unmount()
      spies.forEach((spy) => spy.mockRestore())
    }
  })

  it.each([
    { name: 'opens to the right when it fits', viewport: 1000, left: 40, cls: 'ayu-menu--sub-right', style: '' },
    { name: 'flips to the left near the right edge', viewport: 1000, left: 700, cls: 'ayu-menu--sub-left', style: '' },
    { name: 'drops below and shifts when neither side fits', viewport: 393, left: 40, cls: 'ayu-menu--sub-below', style: 'left: 149px' },
  ])('AyuDropdownMenu submenu $name', async ({ viewport, left, cls, style }) => {
    const spies = [
      vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(viewport),
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(196),
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(left, 0, 196, 40)),
    ]
    const wrapper = mount(AyuDropdownMenu, {
      props: {
        label: 'Actions',
        items: [{ id: 'export', label: 'Export', children: [{ id: 'css', label: 'CSS' }] }],
      },
    })
    try {
      await wrapper.find('.ayu-dropdown__trigger').trigger('click')
      // A tap fires a touch pointerenter and then a click; the submenu must end up open
      await wrapper.find('.ayu-menu__entry').trigger('pointerenter', { pointerType: 'touch' })
      await wrapper.find('.ayu-menu__item').trigger('click')
      await nextTick()
      const sub = wrapper.get('.ayu-menu--sub')
      expect(sub.classes()).toContain(cls)
      const inline = sub.attributes('style') ?? ''
      if (style) expect(inline).toContain(style)
      else expect(inline).not.toContain('left')
    } finally {
      wrapper.unmount()
      spies.forEach((spy) => spy.mockRestore())
    }
  })

  it('AyuTooltip shows when a mouse enters, not on a tap, and hides on leave', async () => {
    const wrapper = mount(AyuTooltip, {
      props: { content: 'Semantic hint' },
      slots: { default: '<button>Hover me</button>' },
    })
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)

    await wrapper.trigger('pointerenter', { pointerType: 'touch' })
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)

    await wrapper.trigger('pointerenter', { pointerType: 'mouse' })
    expect(wrapper.find('[role="tooltip"]').text()).toBe('Semantic hint')

    await wrapper.trigger('pointerleave')
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
  })

  it('AyuHoverCard opens on hover after delay and closes after leave delay', async () => {
    const wrapper = mount(AyuHoverCard, {
      props: { openDelay: 50, closeDelay: 100 },
      slots: {
        trigger: '<a href="#">@ayu_radix</a>',
        default: '<div>Profile preview</div>',
      },
    })
    await wrapper.trigger('mouseenter')
    vi.advanceTimersByTime(60)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[role="dialog"]').text()).toContain('Profile preview')

    await wrapper.trigger('mouseleave')
    vi.advanceTimersByTime(120)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
  })

  it('AyuDialog modal closes on backdrop click while alert variant stays open', async () => {
    const modal = mount(AyuDialog, {
      props: { modelValue: true, title: 'Settings', variant: 'modal' },
      global: { stubs: { teleport: true } },
    })
    expect(modal.find('[role="dialog"]').exists()).toBe(true)
    await modal.find('.ayu-dialog-backdrop').trigger('click')
    expect(modal.emitted('update:modelValue')?.[0]).toEqual([false])

    const alert = mount(AyuDialog, {
      props: { modelValue: true, title: 'Confirm Delete', variant: 'alert' },
      global: { stubs: { teleport: true } },
    })
    expect(alert.find('[role="alertdialog"]').exists()).toBe(true)
    await alert.find('.ayu-dialog-backdrop').trigger('click')
    expect(alert.emitted('update:modelValue')).toBeUndefined()
  })

  it('AyuTable supports select-all indeterminate and clicking anywhere on a selectable row', async () => {
    const wrapper = mount(AyuTable, {
      props: {
        selectable: true,
        selectedIds: ['1'],
        columns: [
          { key: 'env', label: 'Env' },
          { key: 'region', label: 'Region' },
        ],
        rows: [
          { id: '1', env: 'Prod', region: 'us-east' },
          { id: '2', env: 'Stage', region: 'eu-west' },
        ],
      },
    })
    const checkboxes = wrapper.findAll('[role="checkbox"]')
    const bodyRows = wrapper.findAll('tbody tr.ayu-table__row')

    // Header select-all should be indeterminate ("mixed")
    expect(checkboxes[0]!.attributes('aria-checked')).toBe('mixed')
    expect(bodyRows[0]!.attributes('aria-selected')).toBe('true')
    expect(bodyRows[1]!.attributes('aria-selected')).toBe('false')
    expect(wrapper.find('table').classes()).toContain('ayu-table--interactive')

    // Clicking the checkbox toggles without double-firing via row click
    await checkboxes[1]!.trigger('click')
    expect(wrapper.emitted('update:selectedIds')).toHaveLength(1)
    expect(wrapper.emitted('update:selectedIds')?.[0]).toEqual([[]])

    // Clicking anywhere on a selectable row (data cell or <tr>) toggles selection
    const secondRowDataCell = bodyRows[1]!.findAll('td.ayu-table__td')[0]!
    await secondRowDataCell.trigger('click')
    expect(wrapper.emitted('update:selectedIds')).toHaveLength(2)
    expect(wrapper.emitted('update:selectedIds')?.[1]).toEqual([['1', '2']])
    expect(wrapper.emitted('rowClick')?.[0]).toEqual([{ id: '2', env: 'Stage', region: 'eu-west' }])

    // Clicking directly on an already-selected <tr> deselects it
    await bodyRows[0]!.trigger('click')
    expect(wrapper.emitted('update:selectedIds')).toHaveLength(3)
    expect(wrapper.emitted('update:selectedIds')?.[2]).toEqual([[]])
  })

  it('AyuTable non-selectable rows emit rowClick without selection, and striped/ghost variants render cleanly', async () => {
    const wrapper = mount(AyuTable, {
      props: {
        selectable: false,
        striped: true,
        variant: 'ghost',
        columns: [{ key: 'env', label: 'Env' }],
        rows: [
          { id: '1', env: 'Prod' },
          { id: '2', env: 'Stage' },
        ],
      },
    })

    expect(wrapper.find('.ayu-table-wrap').classes()).toContain('ayu-table-wrap--ghost')
    const table = wrapper.find('table')
    expect(table.classes()).toContain('ayu-table--ghost')
    expect(table.classes()).toContain('ayu-table--striped')
    expect(table.classes()).not.toContain('ayu-table--interactive')
    expect(wrapper.findAll('[role="checkbox"]')).toHaveLength(0)

    const bodyRows = wrapper.findAll('tbody tr.ayu-table__row')
    expect(bodyRows[0]!.attributes('aria-selected')).toBeUndefined()

    await bodyRows[1]!.trigger('click')
    expect(wrapper.emitted('rowClick')?.[0]).toEqual([{ id: '2', env: 'Stage' }])
    expect(wrapper.emitted('update:selectedIds')).toBeUndefined()
  })

  it('AyuCard interactive mode activates on click and Enter key', async () => {
    const wrapper = mount(AyuCard, {
      props: { variant: 'interactive' },
      slots: { default: 'Company Card' },
    })
    await wrapper.trigger('click')
    await wrapper.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('activate')).toHaveLength(2)
  })

  it('useToast and AyuToastViewport render and dismiss live toasts', async () => {
    const { push } = useToast()
    const wrapper = mount(AyuToastViewport)
    push({ title: 'Saved', description: 'Tokens synced', variant: 'success', durationMs: 0 })
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('Saved')
    await wrapper.find('button[aria-label="Dismiss notification"]').trigger('click')
    expect(wrapper.text()).not.toContain('Saved')
  })

  it('AyuToolbar moves focus one item per arrow press, through and past a nested AyuToggleGroup', async () => {
    const wrapper = mount(AyuToolbar, {
      attachTo: document.body,
      slots: {
        default: () => [
          h(AyuToggleGroup, {
            modelValue: 'all',
            options: [
              { value: 'all', label: 'All' },
              { value: 'healthy', label: 'Healthy' },
            ],
          }),
          h('button', { type: 'button' }, 'Refresh'),
        ],
      },
    })
    const focused = () => document.activeElement?.textContent?.trim()

    wrapper.find('button').element.focus()
    const seen: (string | undefined)[] = []
    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft']) {
      document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
      seen.push(focused())
    }

    expect(seen).toEqual(['Healthy', 'Refresh', 'Healthy'])
    wrapper.unmount()
  })
})
