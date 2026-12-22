import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick } from 'vue'
import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils'
import AyuPopover from '~/components/ayu/Popover.vue'
import AyuRadioGroup from '~/components/ayu/RadioGroup.vue'
import AyuSkeleton from '~/components/ayu/Skeleton.vue'
import AyuSlider from '~/components/ayu/Slider.vue'
import AyuSpinner from '~/components/ayu/Spinner.vue'
import AyuTabs from '~/components/ayu/Tabs.vue'
import AyuToggleGroup from '~/components/ayu/ToggleGroup.vue'
import { arrowStep, wrapIndex } from '~/composables/useRovingFocus'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('useRovingFocus', () => {
  it('maps arrow keys on the chosen axis and wraps at both ends', () => {
    expect(arrowStep('ArrowRight', 'horizontal')).toBe(1)
    expect(arrowStep('ArrowDown', 'horizontal')).toBe(0)
    expect(arrowStep('ArrowUp', 'both')).toBe(-1)
    expect(arrowStep('Enter', 'both')).toBe(0)
    expect(wrapIndex(2, 1, 3)).toBe(0)
    expect(wrapIndex(0, -1, 3)).toBe(2)
  })
})

describe('useDismiss', () => {
  it('listens on the document only while the overlay is open', async () => {
    const add = vi.spyOn(document, 'addEventListener')
    const remove = vi.spyOn(document, 'removeEventListener')
    const dismissEvents = (spy: typeof add | typeof remove) =>
      spy.mock.calls.map(([type]) => type).filter((type) => type === 'click' || type === 'keydown')

    const wrapper = mount(AyuPopover, { props: { label: 'Open' }, attachTo: document.body })
    expect(dismissEvents(add)).toEqual([])

    await wrapper.get('.ayu-popover__trigger').trigger('click')
    expect(dismissEvents(add)).toEqual(['click', 'keydown'])

    remove.mockClear()
    document.body.click()
    await nextTick()
    expect(wrapper.find('.ayu-popover__panel').exists()).toBe(false)
    expect(dismissEvents(remove)).toEqual(['click', 'keydown'])
  })
})

describe('useSlidingIndicator', () => {
  const items = ['a', 'b', 'c']

  // happy-dom has no layout, so give every element a size
  function stubLayout() {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(40)
  }

  const cases: [string, () => VueWrapper, string, (ids: string[]) => Record<string, unknown>][] = [
    [
      'AyuTabs',
      () => mount(AyuTabs, { props: { modelValue: 'c', tabs: items.map((id) => ({ id, label: id })) } }) as VueWrapper,
      '.ayu-tablist__indicator',
      (ids) => ({ tabs: ids.map((id) => ({ id, label: id })) }),
    ],
    [
      'AyuToggleGroup',
      () => mount(AyuToggleGroup, { props: { modelValue: 'c', options: items.map((value) => ({ value, label: value })) } }) as VueWrapper,
      '.ayu-toggle-group__indicator',
      (ids) => ({ options: ids.map((value) => ({ value, label: value })) }),
    ],
  ]

  it.each(cases)('%s keeps its indicator when an earlier item is removed', async (_name, create, selector, withItems) => {
    stubLayout()
    const wrapper = create()
    await nextTick()
    await nextTick()
    expect(wrapper.get<HTMLElement>(selector).element.style.opacity).toBe('1')

    await wrapper.setProps(withItems(['b', 'c']))
    await nextTick()
    await nextTick()
    expect(wrapper.get<HTMLElement>(selector).element.style.opacity).toBe('1')
  })
})

describe('Slot detection', () => {
  it.each([
    ['AyuSpinner', AyuSpinner, '.ayu-spinner-wrapper'],
    ['AyuSkeleton', AyuSkeleton, '.ayu-skeleton--wrapped'],
  ])('%s wraps content that only appears after mount', async (_name, component, wrapped) => {
    const wrapper = mount(
      { components: { Subject: component }, props: ['show'], template: '<Subject><b v-if="show">Saved</b></Subject>' },
      { props: { show: false } }
    )
    expect(wrapper.find(wrapped).exists()).toBe(false)
    await wrapper.setProps({ show: true })
    expect(wrapper.find(wrapped).text()).toContain('Saved')
  })
})

describe('Loading placeholders in a consuming app', () => {
  it('AyuSpinner shows its own indicator even when the app registers another Spinner', () => {
    const wrapper = mount(AyuSpinner, {
      slots: { default: 'Save' },
      global: { components: { Spinner: { template: '<i class="other" />' } } },
    })
    expect(wrapper.find('.other').exists()).toBe(false)
    expect(wrapper.findAll('.ayu-spinner__arc')).toHaveLength(1)
  })

  it('AyuSkeleton keeps a consumer style unless the size props are set', () => {
    const options = { attrs: { style: 'width: 120px; height: 24px' }, slots: { default: 'Name' } }
    const { style } = mount(AyuSkeleton, options).get<HTMLElement>('.ayu-skeleton').element
    expect([style.width, style.height]).toEqual(['120px', '24px'])

    const sized = mount(AyuSkeleton, { ...options, props: { width: '80px' } }).get<HTMLElement>('.ayu-skeleton').element
    expect([sized.style.width, sized.style.height]).toEqual(['80px', '24px'])
  })
})

describe('Form control fixes', () => {
  it('AyuRadioGroup labels each radio, and clicking the label selects it', async () => {
    const wrapper = mount(AyuRadioGroup, {
      props: {
        modelValue: 'a',
        options: [
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta' },
          { value: 'c', label: 'Gamma', disabled: true },
        ],
      },
      attachTo: document.body,
    })
    const labels = wrapper.findAll<HTMLLabelElement>('label')
    expect(labels.map((l) => l.text())).toEqual(['Alpha', 'Beta', 'Gamma'])
    expect(labels[1]!.element.querySelector('[role="radio"]')).not.toBeNull()

    labels[1]!.element.click()
    labels[2]!.element.click()
    expect(wrapper.emitted('update:modelValue')).toEqual([['b']])
  })

  it('AyuSlider moves a range thumb back when it would cross the other one', async () => {
    const wrapper = mount(AyuSlider, { props: { modelValue: [20, 40] as [number, number], step: 5 } })
    const [low, high] = wrapper.findAll<HTMLInputElement>('input')

    await low!.setValue('90')
    expect(low!.element.value).toBe('35')
    await high!.setValue('5')
    expect(high!.element.value).toBe('25')
    expect(wrapper.emitted('update:modelValue')).toEqual([[[35, 40]], [[20, 25]]])
  })

  it('AyuSlider fills in proportion when the whole range is smaller than 1', () => {
    const wrapper = mount(AyuSlider, { props: { modelValue: 0.25, max: 0.5, step: 0.05 } })
    expect(wrapper.get<HTMLElement>('.ayu-slider-range').element.style.width).toBe('50%')
  })
})

describe('useAyuTheme', () => {
  it('writes each change once and keeps syncing after its first caller is gone', async () => {
    vi.resetModules()
    const { useAyuTheme } = await import('~/composables/useAyuTheme')
    const [first, second, third] = [effectScope(), effectScope(), effectScope()]
    first.run(useAyuTheme)
    second.run(useAyuTheme)
    const { accentColor } = third.run(useAyuTheme)!
    first.stop()

    const write = vi.spyOn(Storage.prototype, 'setItem')
    accentColor.value = 'green'
    await nextTick()
    expect(document.documentElement.getAttribute('data-accent')).toBe('green')
    expect(write).toHaveBeenCalledTimes(1)
    second.stop()
    third.stop()
  })
})
