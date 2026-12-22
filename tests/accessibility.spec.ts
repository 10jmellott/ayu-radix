import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import AyuBadge from '~/components/ayu/Badge.vue'
import AyuButton from '~/components/ayu/Button.vue'
import AyuDataList from '~/components/ayu/DataList.vue'
import AyuDialog from '~/components/ayu/Dialog.vue'
import AyuInput from '~/components/ayu/Input.vue'
import AyuMenubar from '~/components/ayu/Menubar.vue'
import AyuRadioGroup from '~/components/ayu/RadioGroup.vue'
import AyuTabs from '~/components/ayu/Tabs.vue'
import AyuToastViewport from '~/components/ayu/ToastViewport.vue'
import AyuTooltip from '~/components/ayu/Tooltip.vue'
import { tabbableElements } from '~/composables/focusable'
import { useToast } from '~/composables/useToast'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.unstubAllGlobals()
  useToast().clear()
  document.body.innerHTML = ''
})

function press(key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
  ;(document.activeElement ?? document.body).dispatchEvent(event)
  return event
}

describe('AyuDialog', () => {
  const html = document.documentElement
  const open = (props = {}, slots = { default: '<button id="save">Save</button>' }) =>
    mount(AyuDialog, { props: { modelValue: true, title: 'Settings', ...props }, slots, attachTo: document.body })

  it('keeps Tab inside, in both directions', async () => {
    open()
    await nextTick()
    const close = document.querySelector<HTMLElement>('.ayu-dialog-close')!
    const save = document.querySelector<HTMLElement>('#save')!

    // Opens with focus on the panel itself
    press('Tab')
    expect(document.activeElement).toBe(close)
    press('Tab', { shiftKey: true })
    expect(document.activeElement).toBe(save)
    press('Tab')
    expect(document.activeElement).toBe(close)

    // Clicking the backdrop drops focus on <body>, which is outside
    close.blur()
    press('Tab')
    expect(document.activeElement).toBe(close)
  })

  it('moves between stops itself when a positive tabindex could lead to the page behind', async () => {
    open({}, { default: '<button id="save" tabindex="1">Save</button>' })
    await nextTick()
    const save = document.querySelector<HTMLElement>('#save')!
    save.focus()
    // The browser would go to any tabindex="2" on the page next
    expect(press('Tab').defaultPrevented).toBe(true)
    expect(document.activeElement?.className).toContain('ayu-dialog-close')
    press('Tab', { shiftKey: true })
    expect(document.activeElement).toBe(save)
  })

  it('keeps Tab inside from content that only a script can focus', async () => {
    open({ variant: 'alert' }, { default: '<h3 id="heading" tabindex="-1">Please wait</h3>' })
    await nextTick()
    document.querySelector<HTMLElement>('#heading')!.focus()
    expect(press('Tab').defaultPrevented).toBe(true)
    expect(document.activeElement?.getAttribute('role')).toBe('alertdialog')
  })

  it('keeps Tab inside from script-focused content after the last stop', async () => {
    open({}, { default: '<p id="note" tabindex="-1">Saved</p>' })
    await nextTick()
    const note = document.querySelector<HTMLElement>('#note')!
    note.focus()
    expect(press('Tab', { shiftKey: true }).defaultPrevented).toBe(false)
    press('Tab')
    expect(document.activeElement?.className).toContain('ayu-dialog-close')
  })

  it('holds focus on the panel when nothing inside can take it', async () => {
    open({ variant: 'alert' }, { default: 'Please wait' })
    await nextTick()
    expect(press('Tab').defaultPrevented).toBe(true)
    expect(document.activeElement?.getAttribute('role')).toBe('alertdialog')
  })

  it('locks page scroll until the last open dialog closes, including on unmount', async () => {
    html.style.overflow = 'clip'
    const first = open()
    const second = open()
    await nextTick()
    expect(html.style.overflow).toBe('hidden')
    await second.setProps({ modelValue: false })
    expect(html.style.overflow).toBe('hidden')
    first.unmount()
    expect(html.style.overflow).toBe('clip')
    html.style.overflow = ''
  })

  it('closes only the top dialog on Escape', async () => {
    const first = open()
    const second = open()
    await nextTick()
    press('Escape')
    expect(second.emitted('update:modelValue')).toEqual([[false]])
    expect(first.emitted('update:modelValue')).toBeUndefined()
  })

  it('leaves focus in the top dialog when one below it closes, then returns it to the page', async () => {
    const trigger = document.createElement('button')
    document.body.append(trigger)
    trigger.focus()
    const first = open()
    await nextTick()
    document.querySelector<HTMLElement>('#save')!.focus()
    const second = open({ title: 'On top' }, { default: '' })
    await nextTick()

    first.unmount()
    expect(document.activeElement?.textContent).toContain('On top')
    // The button that opened it left with the first dialog, so fall back to that one's opener
    await second.setProps({ modelValue: false })
    expect(document.activeElement).toBe(trigger)
  })
})

describe('tabbableElements', () => {
  const stops = (html: string) => {
    document.body.innerHTML = `<div>${html}</div>`
    return () => tabbableElements(document.body.firstElementChild as HTMLElement).map((el) => el.id)
  }

  it('skips disabled controls, even with a tabindex', () => {
    expect(stops('<button id="a"></button><button id="b" disabled tabindex="0"></button>')()).toEqual(['a'])
  })

  it('follows Tab order, where a positive tabindex comes first', () => {
    const order = stops('<a id="a" href="#"></a><i id="b" tabindex="2"></i><i id="c" tabindex="1"></i><button id="d"></button>')
    expect(order()).toEqual(['c', 'b', 'a', 'd'])
  })

  it('counts a named radio group once: the checked radio, else the focused or first one', () => {
    const radios = (checked = '') =>
      ['x', 'y', 'z'].map((id) => `<input type="radio" name="g" id="${id}" ${id === checked ? 'checked' : ''}>`).join('')
    expect(stops(radios('y'))()).toEqual(['y'])
    const unchecked = stops(`${radios()}<input type="radio" name="other" id="o">`)
    expect(unchecked()).toEqual(['x', 'o'])
    document.getElementById('z')!.focus()
    expect(unchecked()).toEqual(['z', 'o'])
  })
})

describe('AyuMenubar', () => {
  const create = () =>
    mount(AyuMenubar, {
      props: {
        menus: [
          { id: 'file', label: 'File', items: [{ id: 'new', label: 'New' }] },
          { id: 'edit', label: 'Edit', items: [{ id: 'undo', label: 'Undo' }] },
        ],
      },
      attachTo: document.body,
    })

  it('closes on Escape from inside a menu and returns focus to its trigger', async () => {
    const wrapper = create()
    const edit = wrapper.findAll<HTMLElement>('.ayu-menubar__trigger')[1]!
    await edit.trigger('click')
    wrapper.get<HTMLElement>('.ayu-menubar__item').element.focus()
    press('Escape')
    await nextTick()
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    expect(document.activeElement).toBe(edit.element)
  })

  it('still returns focus on Escape after switching back to an earlier menu', async () => {
    const wrapper = create()
    const [file, edit] = wrapper.findAll<HTMLElement>('.ayu-menubar__trigger')
    await edit!.trigger('click')
    await file!.trigger('click')
    wrapper.get<HTMLElement>('.ayu-menubar__item').element.focus()
    press('Escape')
    await nextTick()
    expect(document.activeElement).toBe(file!.element)
  })

  it('switches menus when a second one is tapped', async () => {
    const wrapper = create()
    const [file, edit] = wrapper.findAll('.ayu-menubar__trigger')
    await file!.trigger('click')
    await edit!.trigger('pointerenter', { pointerType: 'touch' })
    await edit!.trigger('click')
    expect(wrapper.get('[role="menu"]').text()).toContain('Undo')
  })
})

describe('Tab stops without a matching value', () => {
  it('AyuRadioGroup falls back to the first enabled radio', () => {
    const options = [
      { value: 'a', label: 'A', disabled: true },
      { value: 'b', label: 'B' },
      { value: 'c', label: 'C' },
    ]
    const stops = (modelValue: string) =>
      mount(AyuRadioGroup, { props: { modelValue, options } })
        .findAll('[role="radio"]')
        .map((radio) => radio.attributes('tabindex'))
    expect(stops('')).toEqual(['-1', '0', '-1'])
    expect(stops('a')).toEqual(['-1', '0', '-1'])
    expect(stops('c')).toEqual(['-1', '-1', '0'])
  })

  it('AyuTabs falls back to the first tab', () => {
    const wrapper = mount(AyuTabs, {
      props: { modelValue: 'gone', tabs: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }] },
    })
    expect(wrapper.findAll('[role="tab"]').map((tab) => tab.attributes('tabindex'))).toEqual(['0', '-1'])
  })
})

describe('Screen reader output', () => {
  it('AyuBadge is plain text, not a live region', () => {
    expect(mount(AyuBadge, { slots: { default: 'New' } }).attributes('role')).toBeUndefined()
  })

  it('AyuToastViewport is the only live region around a toast', async () => {
    const wrapper = mount(AyuToastViewport)
    useToast().push({ title: 'Saved', durationMs: 0 })
    await nextTick()
    expect(wrapper.attributes('aria-live')).toBe('polite')
    expect(wrapper.text()).toContain('Saved')
    const nested = wrapper.element.querySelectorAll('[role="status"], [role="alert"], [aria-live]')
    expect(nested).toHaveLength(0)
  })

  it('AyuTooltip describes the control inside it, keeping any existing description', async () => {
    const wrapper = mount(
      {
        components: { AyuTooltip, AyuButton },
        template: '<AyuTooltip content="Saves now"><AyuButton aria-describedby="hint">Save</AyuButton></AyuTooltip>',
      },
      { attachTo: document.body }
    )
    const button = wrapper.get('button')
    button.element.focus()
    await nextTick()
    expect(button.attributes('aria-describedby')).toBe(`hint ${wrapper.get('[role="tooltip"]').attributes('id')}`)
    button.element.blur()
    await nextTick()
    expect(button.attributes('aria-describedby')).toBe('hint')
  })

  it('AyuTooltip stays closed when focus comes from a tap or click', async () => {
    const wrapper = mount(AyuTooltip, {
      props: { content: 'Saves now' },
      slots: { default: '<button>Save</button>' },
      attachTo: document.body,
    })
    const button = wrapper.get('button').element
    // happy-dom treats all focus as :focus-visible; browsers don't after a tap
    vi.spyOn(button, 'matches').mockReturnValue(false)
    button.focus()
    await nextTick()
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
  })

  it('AyuTooltip keeps a description the control gains while the tooltip is showing', async () => {
    const wrapper = mount(
      {
        components: { AyuTooltip, AyuInput },
        props: { error: String },
        template: '<AyuTooltip content="Work email"><AyuInput id="mail" :error="error" /></AyuTooltip>',
      },
      { attachTo: document.body }
    )
    wrapper.get('input').element.focus()
    await nextTick()
    await wrapper.setProps({ error: 'Required' })
    await vi.waitFor(() => {
      const ids = wrapper.get('input').attributes('aria-describedby')!.split(' ')
      expect(ids).toEqual(['mail-desc', wrapper.get('[role="tooltip"]').attributes('id')])
    })
    wrapper.get('input').element.blur()
    await nextTick()
    expect(wrapper.get('input').attributes('aria-describedby')).toBe('mail-desc')
  })
})

describe('AyuDataList copy', () => {
  it('says so when the clipboard is unavailable, and emits nothing', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: () => Promise.reject(new Error('denied')) } })
    const wrapper = mount(AyuDataList, { props: { items: [{ label: 'ID', value: 'x1', copyable: true }] } })
    const button = wrapper.get('.ayu-datalist__copy')
    await button.trigger('click')
    await nextTick()
    expect(button.attributes('aria-label')).toBe("Couldn't copy ID")
    expect(button.classes()).toContain('ayu-datalist__copy--failed')
    expect(wrapper.emitted('copy')).toBeUndefined()
  })
})
