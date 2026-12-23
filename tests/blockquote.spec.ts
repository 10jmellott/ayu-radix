import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AyuBlockquote from '~/components/ayu/Blockquote.vue'

describe('AyuBlockquote', () => {
  it('renders a semantic blockquote with default soft, primary, and md classes', () => {
    const wrapper = mount(AyuBlockquote, {
      slots: { default: 'Simplicity is prerequisite for reliability.' },
    })

    expect(wrapper.element.tagName).toBe('BLOCKQUOTE')
    expect(wrapper.classes()).toContain('ayu-blockquote')
    expect(wrapper.classes()).toContain('ayu-blockquote--soft')
    expect(wrapper.classes()).toContain('ayu-blockquote--primary')
    expect(wrapper.classes()).toContain('ayu-blockquote--md')
    expect(wrapper.classes()).toContain('ayu-text-body-md')
    expect(wrapper.text()).toBe('Simplicity is prerequisite for reliability.')
  })

  it('forwards the cite URL attribute onto the blockquote element', () => {
    const wrapper = mount(AyuBlockquote, {
      props: { cite: 'https://ayuradix.dev/notes' },
      slots: { default: 'Quote text' },
    })

    expect(wrapper.attributes('cite')).toBe('https://ayuradix.dev/notes')
  })

  it('wraps in a figure with figcaption when citation prop is provided', () => {
    const wrapper = mount(AyuBlockquote, {
      props: {
        cite: 'https://ayuradix.dev',
        citation: 'Ayu Radix Notes',
        'data-testid': 'bq',
      },
      slots: { default: 'Semantic tokens scale cleanly.' },
    })

    expect(wrapper.element.tagName).toBe('FIGURE')
    expect(wrapper.attributes('data-testid')).toBe('bq')
    expect(wrapper.classes()).toContain('ayu-blockquote--figure')

    const bq = wrapper.find('blockquote')
    expect(bq.exists()).toBe(true)
    expect(bq.attributes('cite')).toBe('https://ayuradix.dev')
    expect(bq.text()).toBe('Semantic tokens scale cleanly.')

    const caption = wrapper.find('figcaption')
    expect(caption.exists()).toBe(true)
    expect(caption.text()).toContain('Ayu Radix Notes')
  })

  it('renders the citation slot when provided', () => {
    const wrapper = mount(AyuBlockquote, {
      props: { citation: 'Ignored fallback' },
      slots: {
        default: 'Quoted passage.',
        citation: '<cite>Design Systems Handbook</cite>',
      },
    })

    expect(wrapper.element.tagName).toBe('FIGURE')
    const citeEl = wrapper.find('figcaption cite')
    expect(citeEl.exists()).toBe(true)
    expect(citeEl.text()).toBe('Design Systems Handbook')
    expect(wrapper.find('figcaption').text()).not.toContain('Ignored fallback')
  })

  it('applies variant, size, and tone modifier classes', () => {
    const wrapper = mount(AyuBlockquote, {
      props: { variant: 'line', size: 'lg', tone: 'info' },
      slots: { default: 'Line variant quote' },
    })

    expect(wrapper.classes()).toContain('ayu-blockquote--line')
    expect(wrapper.classes()).toContain('ayu-blockquote--lg')
    expect(wrapper.classes()).toContain('ayu-blockquote--info')
    expect(wrapper.classes()).toContain('ayu-text-body-lg')
  })
})
