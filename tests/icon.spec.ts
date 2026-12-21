import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import AyuIcon from '~/components/ayu/Icon.vue'
import AyuInput from '~/components/ayu/Input.vue'
import { ayuIconRenderer } from '~/composables/ayuIconRenderer'

const stubIcon = (id: string) =>
  defineComponent({
    props: { name: { type: String, required: true } },
    setup: (props) => () => h('i', { 'data-renderer': id, 'data-name': props.name }),
  })

describe('AyuIcon', () => {
  let warnSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    warnSpy.mockRestore()
  })

  it('renders built-in names itself even when a renderer is provided', () => {
    const wrapper = mount(AyuIcon, {
      props: { name: 'check' },
      global: { provide: { [ayuIconRenderer as symbol]: stubIcon('provided') } },
    })
    expect(wrapper.find('[data-renderer]').exists()).toBe(false)
    expect(wrapper.find('svg').html()).toContain('M20 6 9 17l-5-5')
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('hands other names to the provided renderer, ahead of a global Icon', () => {
    const wrapper = mount(AyuIcon, {
      props: { name: 'lucide:rocket', size: 'lg' },
      global: {
        provide: { [ayuIconRenderer as symbol]: stubIcon('provided') },
        components: { Icon: stubIcon('global') },
      },
    })
    const icon = wrapper.find('[data-renderer="provided"]')
    expect(icon.attributes('data-name')).toBe('lucide:rocket')
    expect(icon.classes()).toContain('ayu-icon--lg')
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('reaches icons nested in other components', () => {
    const wrapper = mount(AyuInput, {
      props: { icon: 'rocket', modelValue: '' },
      global: { provide: { [ayuIconRenderer as symbol]: stubIcon('provided') } },
    })
    expect(wrapper.find('[data-renderer="provided"]').attributes('data-name')).toBe('rocket')
  })

  it('uses a globally registered Icon for Iconify-style names only', async () => {
    const wrapper = mount(AyuIcon, {
      props: { name: 'lucide:rocket' },
      global: { components: { Icon: stubIcon('global') } },
    })
    expect(wrapper.find('[data-renderer="global"]').exists()).toBe(true)

    await wrapper.setProps({ name: 'rocket' })
    expect(wrapper.find('[data-renderer]').exists()).toBe(false)
  })

  it.each(['lucide:rocket', 'serach', 'constructor'])('warns and shows the fallback for unknown name %s', (name) => {
    const wrapper = mount(AyuIcon, { props: { name } })
    expect(wrapper.find('svg').attributes('data-icon-name')).toBe(name)
    expect(wrapper.find('svg').html()).toContain('M12 2 2 7l10 5')
    expect(warnSpy.mock.calls.flat().join(' ')).toContain(`Unknown icon "${name}"`)
  })
})
