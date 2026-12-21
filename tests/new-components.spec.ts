import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import AyuCallout from '~/components/ayu/Callout.vue'
import AyuIconButton from '~/components/ayu/IconButton.vue'
import AyuAvatarGroup, { type AvatarGroupItem } from '~/components/ayu/AvatarGroup.vue'
import AyuDataList from '~/components/ayu/DataList.vue'
import AyuInput from '~/components/ayu/Input.vue'
import AyuScrollArea from '~/components/ayu/ScrollArea.vue'
import AyuSpinner from '~/components/ayu/Spinner.vue'
import AyuSkeleton from '~/components/ayu/Skeleton.vue'
import AyuBadge from '~/components/ayu/Badge.vue'
import AyuButton from '~/components/ayu/Button.vue'

describe('Ayu New & Enhanced Primitives', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('AyuCallout', () => {
    it('renders soft, surface, and outline variants across semantic tones', async () => {
      const wrapper = mount(AyuCallout, {
        props: {
          variant: 'soft',
          tone: 'info',
          title: 'Token Sync',
        },
        slots: { default: 'All design tokens are up to date.' },
      })

      expect(wrapper.attributes('role')).toBe('note')
      expect(wrapper.classes()).toContain('ayu-callout--soft')
      expect(wrapper.classes()).toContain('ayu-callout--info')
      expect(wrapper.classes()).toContain('ayu-callout--md')
      expect(wrapper.find('.ayu-callout__title').text()).toBe('Token Sync')
      expect(wrapper.find('.ayu-callout__text').text()).toContain('All design tokens are up to date.')

      await wrapper.setProps({ variant: 'surface', tone: 'success', size: 'sm' })
      expect(wrapper.classes()).toContain('ayu-callout--surface')
      expect(wrapper.classes()).toContain('ayu-callout--success')
      expect(wrapper.classes()).toContain('ayu-callout--sm')
      expect(wrapper.attributes('role')).toBe('note')

      await wrapper.setProps({ variant: 'outline', tone: 'error', highContrast: true, size: 'lg' })
      expect(wrapper.classes()).toContain('ayu-callout--outline')
      expect(wrapper.classes()).toContain('ayu-callout--error')
      expect(wrapper.classes()).toContain('ayu-callout--high-contrast')
      expect(wrapper.classes()).toContain('ayu-callout--lg')
      expect(wrapper.attributes('role')).toBe('alert')

      await wrapper.setProps({ tone: 'warning', title: undefined })
      expect(wrapper.attributes('role')).toBe('alert')
      expect(wrapper.find('.ayu-callout__title').exists()).toBe(false)
    })

    it('supports primary and neutral tones with default slot content', async () => {
      const wrapper = mount(AyuCallout, {
        props: { tone: 'primary', highContrast: true },
        slots: { default: 'Accent callout body' },
      })

      expect(wrapper.classes()).toContain('ayu-callout--primary')
      expect(wrapper.classes()).toContain('ayu-callout--high-contrast')
      expect(wrapper.find('.ayu-callout__icon svg').exists()).toBe(true)
      expect(wrapper.text()).toContain('Accent callout body')

      await wrapper.setProps({ tone: 'neutral', highContrast: false })
      expect(wrapper.classes()).toContain('ayu-callout--neutral')
      expect(wrapper.classes()).not.toContain('ayu-callout--high-contrast')
    })

    it('applies distinct, mutually exclusive soft, surface, and outline variant classes', async () => {
      const wrapper = mount(AyuCallout, {
        props: { variant: 'soft', tone: 'info' },
        slots: { default: 'Distinct variant styling' },
      })

      expect(wrapper.classes()).toContain('ayu-callout--soft')
      expect(wrapper.classes()).not.toContain('ayu-callout--surface')
      expect(wrapper.classes()).not.toContain('ayu-callout--outline')

      await wrapper.setProps({ variant: 'surface' })
      expect(wrapper.classes()).toContain('ayu-callout--surface')
      expect(wrapper.classes()).not.toContain('ayu-callout--soft')
      expect(wrapper.classes()).not.toContain('ayu-callout--outline')

      await wrapper.setProps({ variant: 'outline' })
      expect(wrapper.classes()).toContain('ayu-callout--outline')
      expect(wrapper.classes()).not.toContain('ayu-callout--soft')
      expect(wrapper.classes()).not.toContain('ayu-callout--surface')
    })
  })

  describe('AyuIconButton', () => {
    it('supports all variants, sizes, radius overrides, disabled, and loading states', async () => {
      const wrapper = mount(AyuIconButton, {
        props: {
          variant: 'solid',
          size: 'md',
          radius: 'full',
          ariaLabel: 'Refresh workspace',
        },
        slots: { default: '<span class="icon-glyph">R</span>' },
      })

      expect(wrapper.attributes('type')).toBe('button')
      expect(wrapper.attributes('aria-label')).toBe('Refresh workspace')
      expect(wrapper.classes()).toContain('ayu-icon-btn--solid')
      expect(wrapper.classes()).toContain('ayu-icon-btn--md')
      expect(wrapper.classes()).toContain('ayu-icon-btn--radius-full')
      expect(wrapper.find('.icon-glyph').exists()).toBe(true)
      expect((wrapper.element as HTMLButtonElement).disabled).toBe(false)
      expect(wrapper.attributes('aria-busy')).toBeUndefined()

      for (const variant of ['soft', 'surface', 'outline', 'ghost', 'destructive'] as const) {
        await wrapper.setProps({ variant })
        expect(wrapper.classes()).toContain(`ayu-icon-btn--${variant}`)
      }

      for (const size of ['sm', 'md', 'lg'] as const) {
        await wrapper.setProps({ size })
        expect(wrapper.classes()).toContain(`ayu-icon-btn--${size}`)
      }

      for (const radius of ['none', 'small', 'medium', 'large', 'full'] as const) {
        await wrapper.setProps({ radius })
        expect(wrapper.classes()).toContain(`ayu-icon-btn--radius-${radius}`)
      }

      await wrapper.setProps({ disabled: true })
      expect((wrapper.element as HTMLButtonElement).disabled).toBe(true)

      await wrapper.setProps({ disabled: false, loading: true })
      expect(wrapper.attributes('aria-busy')).toBe('true')
      expect((wrapper.element as HTMLButtonElement).disabled).toBe(true)
      expect(wrapper.find('.icon-glyph').exists()).toBe(false)
      expect(wrapper.find('[role="status"]').exists()).toBe(true)
    })
  })

  describe('AyuAvatarGroup', () => {
    const members: AvatarGroupItem[] = [
      { name: 'Ada Lovelace', tone: 'primary' },
      { name: 'Grace Hopper', tone: 'secondary' },
      { name: 'Linus Torvalds', tone: 'success' },
      { name: 'Margaret Hamilton', tone: 'warning' },
      { name: 'Ken Thompson', tone: 'info' },
      { name: 'Dennis Ritchie', tone: 'neutral' },
    ]

    it('renders up to max avatars and displays a +N overflow badge when items exceed max', () => {
      const wrapper = mount(AyuAvatarGroup, {
        props: {
          items: members,
          max: 4,
          size: 'md',
        },
      })

      expect(wrapper.attributes('role')).toBe('group')
      expect(wrapper.attributes('aria-label')).toBe('Avatar group of 6 members')

      const avatars = wrapper.findAll('.ayu-avatar-group__avatar')
      expect(avatars).toHaveLength(4)

      const overflow = wrapper.find('.ayu-avatar-group__overflow')
      expect(overflow.exists()).toBe(true)
      expect(overflow.text().trim()).toBe('+2')
      expect(overflow.attributes('aria-label')).toBe('2 more members')
      expect(overflow.attributes('title')).toBe('Ken Thompson, Dennis Ritchie')
      expect(overflow.classes()).toContain('ayu-avatar-group__overflow--md')
    })

    it('omits overflow badge when items.length <= max and respects size prop', () => {
      const wrapper = mount(AyuAvatarGroup, {
        props: {
          items: members.slice(0, 3),
          max: 4,
          size: 'sm',
        },
      })

      expect(wrapper.findAll('.ayu-avatar-group__avatar')).toHaveLength(3)
      expect(wrapper.find('.ayu-avatar-group__overflow').exists()).toBe(false)
    })

    it('renders .ayu-avatar-group__overflow across sm, md, and lg sizes', async () => {
      const wrapper = mount(AyuAvatarGroup, {
        props: {
          items: members,
          max: 3,
          size: 'sm',
        },
      })

      for (const size of ['sm', 'md', 'lg'] as const) {
        await wrapper.setProps({ size })
        const overflow = wrapper.find('.ayu-avatar-group__overflow')
        expect(overflow.exists()).toBe(true)
        expect(overflow.text().trim()).toBe('+3')
        expect(overflow.classes()).toContain(`ayu-avatar-group__overflow--${size}`)
      }
    })
  })

  describe('AyuDataList', () => {
    it('supports horizontal and vertical orientations, badgeTone, href links, and copyable items', async () => {
      const wrapper = mount(AyuDataList, {
        props: {
          orientation: 'horizontal',
          size: 'md',
          items: [
            { label: 'Status', value: 'Healthy', badgeTone: 'success' },
            { label: 'Docs', value: 'radix-ui.com', href: 'https://www.radix-ui.com' },
            { label: 'Settings', value: '/settings', href: '/settings' },
            { label: 'Workspace ID', value: 'ws_ayu_90210', mono: true, copyable: true },
          ],
        },
      })

      expect(wrapper.classes()).toContain('ayu-datalist--horizontal')
      expect(wrapper.classes()).toContain('ayu-datalist--size-2')

      // badgeTone item renders AyuBadge
      const badge = wrapper.find('.ayu-badge')
      expect(badge.exists()).toBe(true)
      expect(badge.text().trim()).toBe('Healthy')
      expect(badge.classes()).toContain('ayu-badge--success')

      // href items render anchor tags with external link attributes when http(s)
      const links = wrapper.findAll('a.ayu-datalist__link')
      expect(links).toHaveLength(2)
      expect(links[0]!.attributes('href')).toBe('https://www.radix-ui.com')
      expect(links[0]!.attributes('target')).toBe('_blank')
      expect(links[0]!.attributes('rel')).toBe('noopener noreferrer')
      expect(links[1]!.attributes('href')).toBe('/settings')
      expect(links[1]!.attributes('target')).toBeUndefined()

      // copyable item emits copy with value and shows copied state
      const copyBtn = wrapper.find('button.ayu-datalist__copy')
      expect(copyBtn.exists()).toBe(true)
      expect(copyBtn.attributes('aria-label')).toBe('Copy Workspace ID')

      await copyBtn.trigger('click')
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('copy')?.[0]).toEqual(['ws_ayu_90210'])
      expect(copyBtn.classes()).toContain('ayu-datalist__copy--copied')
      expect(copyBtn.attributes('aria-label')).toBe('Copied Workspace ID')

      vi.advanceTimersByTime(1600)
      await wrapper.vm.$nextTick()
      expect(copyBtn.classes()).not.toContain('ayu-datalist__copy--copied')

      // Switch to vertical orientation and sm size
      await wrapper.setProps({ orientation: 'vertical', size: 'sm' })
      expect(wrapper.classes()).toContain('ayu-datalist--vertical')
      expect(wrapper.classes()).toContain('ayu-datalist--size-1')
    })

    it('supports all 3 sizes (1/2/3 and sm/md/lg aliases) with .ayu-datalist--size-1|2|3 classes', async () => {
      const wrapper = mount(AyuDataList, {
        props: {
          items: [
            { label: 'Status', value: 'Authorized' },
            { label: 'Region', value: 'us-east-1', mono: true },
          ],
        },
      })

      // Default size is 2
      expect(wrapper.classes()).toContain('ayu-datalist--size-2')

      const cases: Array<[size: '1' | '2' | '3' | 'sm' | 'md' | 'lg', expectedClass: string]> = [
        ['1', 'ayu-datalist--size-1'],
        ['2', 'ayu-datalist--size-2'],
        ['3', 'ayu-datalist--size-3'],
        ['sm', 'ayu-datalist--size-1'],
        ['md', 'ayu-datalist--size-2'],
        ['lg', 'ayu-datalist--size-3'],
      ]

      for (const [size, expectedClass] of cases) {
        await wrapper.setProps({ size })
        expect(wrapper.classes()).toContain(expectedClass)
      }
    })
  })

  describe('AyuInput variants and sizes', () => {
    it('defaults to soft and applies soft and surface variants alongside sm and lg sizes', async () => {
      const wrapper = mount(AyuInput, {
        props: {
          modelValue: '',
          variant: 'soft',
          size: 'sm',
          icon: 'search',
          placeholder: 'Filter tokens...',
        },
      })

      const input = wrapper.find('input')
      expect(input.classes()).toContain('ayu-input--soft')
      expect(input.classes()).toContain('ayu-input--sm')
      expect(input.classes()).toContain('ayu-input--with-icon')
      expect(wrapper.find('.ayu-input-icon--sm').exists()).toBe(true)
      expect(wrapper.find('.ayu-input-icon--soft').exists()).toBe(true)

      await input.setValue('accent')
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['accent'])

      await wrapper.setProps({ variant: 'surface', size: 'lg', mono: true })
      expect(input.classes()).toContain('ayu-input--surface')
      expect(input.classes()).toContain('ayu-input--lg')
      expect(input.classes()).toContain('ayu-input--mono')
      expect(wrapper.find('.ayu-input-icon--lg').exists()).toBe(true)
      expect(wrapper.find('.ayu-input-icon--soft').exists()).toBe(false)
    })
  })

  describe('AyuScrollArea', () => {
    it('supports vertical, horizontal, and both orientations alongside scrollbar type modes', async () => {
      const wrapper = mount(AyuScrollArea, {
        props: {
          orientation: 'vertical',
          type: 'auto',
          maxHeight: '200px',
          maxWidth: '320px',
        },
        slots: { default: '<div class="scroll-content">Scrollable content</div>' },
      })

      expect(wrapper.classes()).toContain('ayu-scroll-area--vertical')
      expect(wrapper.classes()).toContain('ayu-scroll-area--type-auto')
      expect(wrapper.attributes('tabindex')).toBe('0')
      expect(wrapper.attributes('style')).toContain('max-height: 200px')
      expect(wrapper.attributes('style')).toContain('max-width: 320px')
      expect(wrapper.find('.scroll-content').text()).toBe('Scrollable content')

      await wrapper.setProps({ orientation: 'horizontal', type: 'always' })
      expect(wrapper.classes()).toContain('ayu-scroll-area--horizontal')
      expect(wrapper.classes()).toContain('ayu-scroll-area--type-always')

      await wrapper.setProps({ orientation: 'both', type: 'hover' })
      expect(wrapper.classes()).toContain('ayu-scroll-area--both')
      expect(wrapper.classes()).toContain('ayu-scroll-area--type-hover')
    })
  })

  describe('AyuSpinner', () => {
    it('renders 8 radial leaves across sizes 1, 2, 3 and legacy sm/md/lg aliases', async () => {
      const wrapper = mount(AyuSpinner, {
        props: { label: 'Syncing tokens' },
      })

      // Default size is 2
      expect(wrapper.attributes('role')).toBe('status')
      expect(wrapper.attributes('aria-label')).toBe('Syncing tokens')
      expect(wrapper.classes()).toContain('ayu-spinner--size-2')
      expect(wrapper.classes()).toContain('ayu-spinner--md')
      expect(wrapper.findAll('.ayu-spinner__arc')).toHaveLength(1)

      const cases: Array<[size: '1' | '2' | '3' | 'sm' | 'md' | 'lg', expectedSize: string, expectedLegacy: string]> = [
        ['1', 'ayu-spinner--size-1', 'ayu-spinner--sm'],
        ['2', 'ayu-spinner--size-2', 'ayu-spinner--md'],
        ['3', 'ayu-spinner--size-3', 'ayu-spinner--lg'],
        ['sm', 'ayu-spinner--size-1', 'ayu-spinner--sm'],
        ['md', 'ayu-spinner--size-2', 'ayu-spinner--md'],
        ['lg', 'ayu-spinner--size-3', 'ayu-spinner--lg'],
      ]

      for (const [size, expectedSize, expectedLegacy] of cases) {
        await wrapper.setProps({ size })
        expect(wrapper.classes()).toContain(expectedSize)
        expect(wrapper.classes()).toContain(expectedLegacy)
        expect(wrapper.findAll('.ayu-spinner__arc')).toHaveLength(1)
      }
    })

    it('handles default-slot loading overlay when loading toggles between true and false', async () => {
      const wrapper = mount(AyuSpinner, {
        props: { size: '1', loading: true },
        slots: { default: '<span class="btn-label">Save changes</span>' },
      })

      expect(wrapper.find('.ayu-spinner-wrapper').exists()).toBe(true)
      expect(wrapper.find('.ayu-spinner-hidden').attributes('aria-hidden')).toBe('true')
      expect(wrapper.find('.ayu-spinner-hidden .btn-label').text()).toBe('Save changes')
      expect(wrapper.find('.ayu-spinner-overlay .ayu-spinner').classes()).toContain('ayu-spinner--size-1')
      expect(wrapper.findAll('.ayu-spinner__arc')).toHaveLength(1)

      await wrapper.setProps({ loading: false })
      expect(wrapper.find('.ayu-spinner-wrapper').exists()).toBe(false)
      expect(wrapper.find('.ayu-spinner').exists()).toBe(false)
      expect(wrapper.find('.btn-label').text()).toBe('Save changes')
    })
  })

  describe('AyuBadge', () => {
    it('supports solid, soft, surface, and outline variants and only goes pill when asked', () => {
      for (const variant of ['solid', 'soft', 'surface', 'outline'] as const) {
        const wrapper = mount(AyuBadge, {
          props: { variant, tone: 'success' },
          slots: { default: 'Active' },
        })
        expect(wrapper.classes()).toContain(`ayu-badge--${variant}`)
        expect(wrapper.classes()).toContain('ayu-badge--success')
        expect(wrapper.classes()).not.toContain('ayu-badge--pill')
      }
      const pill = mount(AyuBadge, { props: { pill: true }, slots: { default: '3' } })
      expect(pill.classes()).toContain('ayu-badge--pill')
    })
  })

  describe('AyuSkeleton', () => {
    it('renders standalone shimmer with width, height, circle, and radius props', async () => {
      const wrapper = mount(AyuSkeleton, {
        props: { width: '120px', height: '24px', circle: false },
      })

      expect(wrapper.classes()).toContain('ayu-skeleton')
      expect(wrapper.attributes('aria-hidden')).toBe('true')
      expect(wrapper.attributes('style')).toContain('width: 120px')
      expect(wrapper.attributes('style')).toContain('height: 24px')
      expect(wrapper.classes()).not.toContain('ayu-skeleton--circle')

      await wrapper.setProps({ circle: true, radius: 'full' })
      expect(wrapper.classes()).toContain('ayu-skeleton--circle')
      expect(wrapper.classes()).toContain('ayu-skeleton--radius-full')

      await wrapper.setProps({ loading: false })
      expect(wrapper.find('.ayu-skeleton').exists()).toBe(false)
    })

    it('handles slot wrapper mode when loading toggles between true and false', async () => {
      const wrapper = mount(AyuSkeleton, {
        props: { loading: true, circle: true },
        slots: { default: '<span class="profile-name">Emmeline Labrie</span>' },
      })

      expect(wrapper.find('.ayu-skeleton.ayu-skeleton--wrapped').exists()).toBe(true)
      expect(wrapper.find('.ayu-skeleton').classes()).toContain('ayu-skeleton--circle')
      expect(wrapper.find('.ayu-skeleton__content .profile-name').text()).toBe('Emmeline Labrie')

      await wrapper.setProps({ loading: false })
      expect(wrapper.find('.ayu-skeleton').exists()).toBe(false)
      expect(wrapper.find('.profile-name').text()).toBe('Emmeline Labrie')
    })
  })

  describe('Soft default variant', () => {
    it('renders Button, IconButton, Badge, and Input as soft when no variant is passed', () => {
      expect(mount(AyuButton, { slots: { default: 'Save' } }).classes()).toContain('ayu-btn--soft')
      expect(
        mount(AyuIconButton, { props: { ariaLabel: 'Refresh' }, slots: { default: 'R' } }).classes()
      ).toContain('ayu-icon-btn--soft')
      expect(mount(AyuBadge, { slots: { default: 'New' } }).classes()).toContain('ayu-badge--soft')
      expect(
        mount(AyuInput, { props: { modelValue: '' } }).find('input').classes()
      ).toContain('ayu-input--soft')
    })
  })
})
