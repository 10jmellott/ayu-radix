import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, type Component } from 'vue'
import { compileScript, compileTemplate, parse } from 'vue/compiler-sfc'
import ComponentGalleryPanel from '~/components/playground/ComponentGalleryPanel.vue'
import GalleryCard from '~/components/playground/GalleryCard.vue'
import GalleryCardHead from '~/components/playground/GalleryCardHead.vue'
import TypographyPanel from '~/components/playground/TypographyPanel.vue'
import GalleryCode from '~/components/playground/GalleryCode.vue'
import AyuPopover from '~/components/ayu/Popover.vue'

// Nuxt auto-imports these at build time; Vitest needs them registered
vi.stubGlobal('useAssetUrl', (path: string) => `/${path}`)
type AyuComponent = Component & { props?: Record<string, unknown>; emits?: string[] }
const ayu = Object.fromEntries(
  Object.entries(import.meta.glob<{ default: AyuComponent }>('~/components/ayu/*.vue', { eager: true })).map(
    ([path, module]) => [`Ayu${path.split('/').pop()!.replace('.vue', '')}`, module.default]
  )
)
const global = { components: { ...ayu, GalleryCard, GalleryCardHead, GalleryCode } }

interface TemplateNode {
  type: number
  tag?: string
  props?: { type: number; name: string; arg?: { content: string } }[]
  children?: TemplateNode[]
}

interface CardProps {
  title: string
  code: string
  modelValue?: Record<string, string>
  variations?: { key: string; options: { value: string }[] }[]
}

const camelize = (name: string) => name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())

/** Everything wrong with a snippet: syntax errors, unknown components, and unknown props or events. */
function problems(code: string): string[] {
  const { descriptor, errors } = parse(code, { ignoreEmpty: false })
  const found = errors.map(String)
  if (descriptor.scriptSetup) compileScript(descriptor, { id: 'snippet' })
  found.push(
    ...compileTemplate({ source: descriptor.template!.content, filename: 'snippet.vue', id: 'snippet' }).errors.map(String)
  )

  const visit = (node: TemplateNode) => {
    if (node.tag?.startsWith('Ayu')) {
      const component = ayu[node.tag]
      if (!component) found.push(`unknown component ${node.tag}`)
      for (const prop of component ? node.props! : []) {
        const isAttribute = prop.type === 6
        if (!isAttribute && !['bind', 'on', 'model'].includes(prop.name)) continue
        const name = camelize(isAttribute ? prop.name : (prop.arg?.content ?? 'modelValue'))
        const known =
          prop.name === 'on'
            ? name === 'click' || component!.emits?.includes(name)
            : name === 'key' || name in (component!.props ?? {})
        if (!known) found.push(`${node.tag} has no ${name}`)
      }
    }
    node.children?.forEach(visit)
  }
  visit(descriptor.template!.ast as unknown as TemplateNode)
  return found
}

describe('gallery code snippets', () => {
  it('gives every card valid code that follows each of its variations', async () => {
    const wrapper = mount(ComponentGalleryPanel, { global })
    const cards = wrapper.findAllComponents(GalleryCard as Component)
    expect(cards).toHaveLength(47)

    for (const card of cards) {
      const props = () => card.props() as CardProps
      const code = () => props().code
      const { title, variations = [] } = props()
      expect(problems(code()), title).toEqual([])

      for (const { key, options } of variations) {
        const seen = new Set<string>()
        for (const { value } of options) {
          card.vm.$emit('update:modelValue', { ...props().modelValue, [key]: value })
          await nextTick()
          expect(problems(code()), `${title} ${key}=${value}`).toEqual([])
          seen.add(code())
        }
        expect(seen.size, `${title} code changes with ${key}`).toBe(options.length)
      }
    }
    wrapper.unmount()
  }, 15_000)

  it('renders all gallery cards in alphabetical order by title', () => {
    const wrapper = mount(ComponentGalleryPanel, { global })
    const titles = wrapper.findAllComponents(GalleryCard as Component).map((c) => (c.props() as CardProps).title)
    const sorted = [...titles].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
    expect(titles).toEqual(sorted)
    wrapper.unmount()
  })
})

describe('typography code snippets', () => {
  it('gives every sample block valid code', () => {
    const wrapper = mount(TypographyPanel, { global })
    const cards = wrapper.findAllComponents(GalleryCard as Component)
    expect(cards).toHaveLength(5)
    for (const card of cards) {
      const { title, code } = card.props() as CardProps
      expect(problems(code), title).toEqual([])
    }
    wrapper.unmount()
  })
})

describe('GalleryCard', () => {
  const mountCard = () =>
    mount(GalleryCard as Component, {
      props: {
        title: 'Button',
        code: '<template>\n  <AyuButton variant="soft">Deploy</AyuButton>\n</template>',
        modelValue: { variant: 'soft', size: 'sm' },
        variations: ['variant', 'size'].map((key) => ({ key, label: key, options: [{ value: 'sm', label: 'Sm' }] })),
      },
      slots: { default: '<input class="demo">' },
      global,
    })

  it('swaps the demo for its code without unmounting it or hiding the variations', async () => {
    const wrapper = mountCard()
    const toggle = wrapper.get('[aria-label="Button code"]')
    const demo = wrapper.get<HTMLInputElement>('.demo')
    demo.element.value = 'typed'
    expect(toggle.attributes('aria-pressed')).toBe('false')

    await toggle.trigger('click')
    expect(toggle.attributes('aria-pressed')).toBe('true')
    expect(wrapper.get('.gal-flip__demo').attributes()).toHaveProperty('inert')
    expect(wrapper.get('.gal-flip__code').attributes()).not.toHaveProperty('inert')
    expect(wrapper.findComponent(AyuPopover).exists()).toBe(true)
    expect(wrapper.get<HTMLInputElement>('.demo').element.value).toBe('typed')
  })

  it('shows and copies exactly the code it was given', async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('denied'))
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    const wrapper = mountCard()
    const code = (wrapper.props() as CardProps).code
    expect(wrapper.get('pre').element.textContent).toBe(code)

    const copy = wrapper.get('.gal-code__copy')
    await copy.trigger('click')
    await nextTick()
    expect(writeText).toHaveBeenCalledWith(code)
    expect(copy.text()).toBe('Copied')

    await copy.trigger('click')
    await nextTick()
    expect(copy.text()).toBe('Failed')
    wrapper.unmount()
  })
})
