import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AyuButton from '~/components/ayu/Button.vue'
import AyuInput from '~/components/ayu/Input.vue'
import AyuPasswordField from '~/components/ayu/PasswordField.vue'
import AyuOtpField from '~/components/ayu/OtpField.vue'
import AyuSelect from '~/components/ayu/Select.vue'
import AyuCheckbox from '~/components/ayu/Checkbox.vue'
import AyuRadioGroup from '~/components/ayu/RadioGroup.vue'
import AyuSwitch from '~/components/ayu/Switch.vue'
import AyuSlider from '~/components/ayu/Slider.vue'
import AyuToggleGroup from '~/components/ayu/ToggleGroup.vue'

describe('Ayu Form & Action Controls', () => {
  it('AyuButton handles click, disabled, and loading states', async () => {
    const wrapper = mount(AyuButton, {
      props: { variant: 'primary' },
      slots: { default: 'Save' },
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()

    await wrapper.setProps({ loading: true })
    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect((wrapper.element as HTMLButtonElement).disabled).toBe(true)
  })

  it('AyuInput binds modelValue and sets aria-invalid on error', async () => {
    const wrapper = mount(AyuInput, {
      props: {
        modelValue: 'ayu-radix',
        label: 'Slug',
        error: 'Slugs cannot contain spaces',
      },
    })
    const input = wrapper.find('input')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('[role="alert"]').text()).toContain('Slugs cannot contain spaces')

    await input.setValue('valid-slug')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['valid-slug'])
  })

  it('AyuInput forwards native attributes to the <input>, keeping class/style on the wrapper', () => {
    const wrapper = mount(AyuInput, {
      props: { label: 'Email' },
      attrs: {
        name: 'email',
        autocomplete: 'email',
        maxlength: '64',
        required: true,
        class: 'my-field',
        style: 'margin-top: 4px;',
        'data-testid': 'email-input',
      },
    })
    const root = wrapper.element as HTMLElement
    const input = wrapper.find('input')

    expect(input.attributes('name')).toBe('email')
    expect(input.attributes('autocomplete')).toBe('email')
    expect(input.attributes('maxlength')).toBe('64')
    expect(input.attributes('required')).toBeDefined()
    expect(input.attributes('data-testid')).toBe('email-input')
    expect(input.attributes('id')).toBeTruthy()
    expect(input.classes()).toContain('ayu-input')
    expect(input.classes()).not.toContain('my-field')

    expect(root.classList.contains('ayu-field')).toBe(true)
    expect(root.classList.contains('my-field')).toBe(true)
    expect(root.getAttribute('style')).toContain('margin-top')
    for (const name of ['name', 'autocomplete', 'maxlength', 'required', 'data-testid']) {
      expect(root.hasAttribute(name)).toBe(false)
    }
  })

  it('AyuInput forwards native listeners such as blur to the <input>', async () => {
    let blurred = 0
    const wrapper = mount(AyuInput, { attrs: { onBlur: () => { blurred++ } } })
    await wrapper.find('input').trigger('blur')
    expect(blurred).toBe(1)
  })

  it('AyuPasswordField toggles visibility and updates aria-pressed', async () => {
    const wrapper = mount(AyuPasswordField, {
      props: { modelValue: 'secret123' },
    })
    const input = wrapper.find('input')
    const toggle = wrapper.find('button')

    expect(input.attributes('type')).toBe('password')
    expect(toggle.attributes('aria-pressed')).toBe('false')

    await toggle.trigger('click')
    expect(input.attributes('type')).toBe('text')
    expect(toggle.attributes('aria-pressed')).toBe('true')
  })

  it('AyuOtpField updates digits and emits complete when all 6 slots are filled', async () => {
    const wrapper = mount(AyuOtpField, {
      props: { modelValue: '12345', length: 6 },
    })
    const inputs = wrapper.findAll('input')
    expect(inputs).toHaveLength(6)

    await inputs[5]!.setValue('9')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['123459'])
    expect(wrapper.emitted('complete')?.[0]).toEqual(['123459'])
  })

  it('AyuSelect custom mode opens listbox, selects option, and closes on Escape', async () => {
    const wrapper = mount(AyuSelect, {
      props: {
        modelValue: 'us',
        mode: 'custom',
        options: [
          { value: 'us', label: 'United States' },
          { value: 'eu', label: 'European Union' },
        ],
      },
    })
    const trigger = wrapper.find('[role="combobox"]')
    expect(trigger.attributes('aria-expanded')).toBe('false')

    await trigger.trigger('click')
    expect(trigger.attributes('aria-expanded')).toBe('true')
    const options = wrapper.findAll('[role="option"]')
    expect(options).toHaveLength(2)

    await options[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['eu'])
    expect(wrapper.find('[role="listbox"]').exists()).toBe(false)

    // Re-open and test Escape dismissal
    await trigger.trigger('click')
    expect(wrapper.find('[role="listbox"]').exists()).toBe(true)
    await trigger.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('[role="listbox"]').exists()).toBe(false)
  })

  it('AyuCheckbox supports checked, unchecked, and indeterminate states', async () => {
    const wrapper = mount(AyuCheckbox, {
      props: { modelValue: false, indeterminate: true, label: 'Select all' },
    })
    const btn = wrapper.find('[role="checkbox"]')
    expect(btn.attributes('aria-checked')).toBe('mixed')

    await btn.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
  })

  it('AyuCheckbox applies classic, surface, and soft variant classes', async () => {
    const wrapper = mount(AyuCheckbox, {
      props: { modelValue: true, label: 'Notifications' },
    })

    const box = wrapper.find('.ayu-checkbox')
    // Default variant is surface
    expect(box.classes()).toContain('ayu-checkbox--surface')

    for (const variant of ['classic', 'surface', 'soft'] as const) {
      await wrapper.setProps({ variant })
      expect(box.classes()).toContain(`ayu-checkbox--${variant}`)
    }
  })

  it('AyuRadioGroup supports click and keyboard ArrowDown navigation', async () => {
    const wrapper = mount(AyuRadioGroup, {
      props: {
        modelValue: 'prod',
        options: [
          { value: 'prod', label: 'Production' },
          { value: 'staging', label: 'Staging' },
        ],
      },
    })
    const radios = wrapper.findAll('[role="radio"]')
    expect(radios[0]!.attributes('aria-checked')).toBe('true')

    await radios[0]!.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['staging'])
  })

  it('AyuRadioGroup applies classic, surface, and soft variant classes', async () => {
    const wrapper = mount(AyuRadioGroup, {
      props: {
        modelValue: 'standard',
        options: [
          { value: 'standard', label: 'Standard' },
          { value: 'express', label: 'Express' },
        ],
      },
    })

    // Default variant is surface
    for (const circle of wrapper.findAll('.ayu-radio-circle')) {
      expect(circle.classes()).toContain('ayu-radio-circle--surface')
    }

    for (const variant of ['classic', 'surface', 'soft'] as const) {
      await wrapper.setProps({ variant })
      for (const circle of wrapper.findAll('.ayu-radio-circle')) {
        expect(circle.classes()).toContain(`ayu-radio-circle--${variant}`)
      }
    }
  })

  it('AyuSwitch toggles aria-checked on click', async () => {
    const wrapper = mount(AyuSwitch, {
      props: { modelValue: true, label: 'Auto-pay' },
    })
    const sw = wrapper.find('[role="switch"]')
    expect(sw.attributes('aria-checked')).toBe('true')

    await sw.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false])
  })

  it('AyuSlider emits single and dual-thumb range values', async () => {
    const single = mount(AyuSlider, {
      props: { modelValue: 50, min: 0, max: 100 },
    })
    await single.find('input[type="range"]').setValue('80')
    expect(single.emitted('update:modelValue')?.[0]).toEqual([80])

    const range = mount(AyuSlider, {
      props: { modelValue: [20, 70], min: 0, max: 100 },
    })
    const inputs = range.findAll('input[type="range"]')
    expect(inputs).toHaveLength(2)
    await inputs[0]!.setValue('35')
    expect(range.emitted('update:modelValue')?.[0]).toEqual([[35, 70]])
  })

  it('AyuSlider applies surface by default and supports the soft variant', () => {
    const surface = mount(AyuSlider, { props: { modelValue: 40 } })
    expect(surface.classes()).toContain('ayu-slider-field--surface')

    const soft = mount(AyuSlider, { props: { modelValue: [10, 60], variant: 'soft' } })
    expect(soft.classes()).toContain('ayu-slider-field--soft')
    expect(soft.classes()).not.toContain('ayu-slider-field--surface')
  })

  it('AyuToggleGroup supports single and multiple selection modes', async () => {
    const multi = mount(AyuToggleGroup, {
      props: {
        modelValue: ['bold'],
        type: 'multiple',
        options: [
          { value: 'bold', label: 'Bold' },
          { value: 'italic', label: 'Italic' },
        ],
      },
    })
    const btns = multi.findAll('button')
    expect(btns[0]!.attributes('aria-pressed')).toBe('true')
    expect(btns[1]!.attributes('aria-pressed')).toBe('false')

    await btns[1]!.trigger('click')
    expect(multi.emitted('update:modelValue')?.[0]).toEqual([['bold', 'italic']])
    expect(multi.find('.ayu-toggle-group__indicator').exists()).toBe(false)
  })

  it('AyuToggleGroup supports all 4 variants and renders indicator in single mode', async () => {
    const wrapper = mount(AyuToggleGroup, {
      props: {
        modelValue: 'left',
        type: 'single',
        options: [
          { value: 'left', label: 'Left' },
          { value: 'center', label: 'Center' },
          { value: 'right', label: 'Right' },
        ],
      },
    })

    // Default variant is solid
    expect(wrapper.classes()).toContain('ayu-toggle-group--solid')
    const indicator = wrapper.find('.ayu-toggle-group__indicator')
    expect(indicator.exists()).toBe(true)
    expect(indicator.classes()).toContain('ayu-toggle-group__indicator--solid')

    const variants = ['solid', 'soft', 'surface', 'ghost'] as const
    for (const variant of variants) {
      await wrapper.setProps({ variant })
      expect(wrapper.classes()).toContain(`ayu-toggle-group--${variant}`)
      expect(wrapper.find('.ayu-toggle-group__indicator').classes()).toContain(
        `ayu-toggle-group__indicator--${variant}`
      )
    }
  })
})
