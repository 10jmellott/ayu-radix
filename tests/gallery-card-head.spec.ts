import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import GalleryCardHead from '~/components/playground/GalleryCardHead.vue'
import AyuPopover from '~/components/ayu/Popover.vue'
import AyuText from '~/components/ayu/Text.vue'
import AyuToggleGroup from '~/components/ayu/ToggleGroup.vue'

const variant = {
  key: 'variant' as const,
  label: 'Variant',
  options: [
    { value: 'soft', label: 'Soft' },
    { value: 'surface', label: 'Surface' },
  ],
}
const size = {
  key: 'size' as const,
  label: 'Size',
  options: [
    { value: 'sm', label: 'Sm' },
    { value: 'md', label: 'Md' },
  ],
}
// Nuxt auto-imports these at build time; Vitest needs them registered
const global = { components: { AyuPopover, AyuText, AyuToggleGroup } }

describe('GalleryCardHead', () => {
  it('shows only the title when there is nothing to toggle', () => {
    const wrapper = mount(GalleryCardHead, { props: { title: 'Switch' }, global })
    expect(wrapper.text()).toBe('Switch')
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('renders a single variation as an inline toggle', async () => {
    const wrapper = mount(GalleryCardHead, {
      props: { title: 'Badge', modelValue: { variant: 'soft' }, variations: [variant] },
      global,
    })
    expect(wrapper.findComponent(AyuPopover).exists()).toBe(false)
    expect(wrapper.get('[role="group"]').attributes('aria-label')).toBe('Badge variant')

    await wrapper.findAll('.ayu-toggle-btn')[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([{ variant: 'surface' }])
  })

  it('collapses several variations into a popover and updates one without dropping the rest', async () => {
    const wrapper = mount(GalleryCardHead, {
      props: {
        title: 'Button',
        modelValue: { variant: 'soft', size: 'sm' },
        variations: [variant, size],
      },
      global,
    })
    expect(wrapper.find('[role="group"]').exists()).toBe(false)

    await wrapper.get('.ayu-popover__trigger').trigger('click')
    const groups = wrapper.findAll('[role="group"]')
    expect(groups.map((g) => g.attributes('aria-label'))).toEqual(['Button variant', 'Button size'])

    await groups[1]!.findAll('button')[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([{ variant: 'soft', size: 'md' }])
    expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
  })

  it.each(['Escape', 'close button'])('returns focus to the trigger when closed with %s', async (how) => {
    const wrapper = mount(GalleryCardHead, {
      props: {
        title: 'Button',
        modelValue: { variant: 'soft', size: 'sm' },
        variations: [variant, size],
      },
      global,
      attachTo: document.body,
    })
    const trigger = wrapper.get('.ayu-popover__trigger')
    await trigger.trigger('click')
    const inside = wrapper.get<HTMLButtonElement>(how === 'Escape' ? '.ayu-toggle-btn' : '.ayu-popover__close')
    inside.element.focus()
    await inside.trigger(how === 'Escape' ? 'keydown' : 'click', { key: 'Escape' })

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    expect(document.activeElement).toBe(trigger.element)
    wrapper.unmount()
  })
})
