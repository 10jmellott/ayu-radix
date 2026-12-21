<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAyuTheme } from '~/composables/useAyuTheme'
import { useToast } from '~/composables/useToast'
import type { AyuAvatarTone } from '~/components/ayu/Avatar.vue'
import type { DropdownMenuItem } from '~/components/ayu/DropdownMenu.vue'

type Category = 'all' | 'actions' | 'forms' | 'overlays' | 'data'
type CalloutVariant = 'soft' | 'surface' | 'outline'
type InputVariant = 'soft' | 'surface'
type CheckboxVariant = 'soft' | 'surface'
type RadioVariant = 'soft' | 'surface'
type SliderVariant = 'soft' | 'surface'
type ToggleGroupVariant = 'solid' | 'soft' | 'surface' | 'ghost'
type TableMode = 'selectable' | 'standard' | 'striped'
type AspectRatioKey = '16:9' | '4:3' | '1:1' | '21:9' | '3:4'
type ScrollOrientation = 'vertical' | 'horizontal' | 'both'
type DataListOrientation = 'horizontal' | 'vertical'
type DataListSize = '1' | '2' | '3'

const { push } = useToast()
const { motionSpeed } = useAyuTheme()
const landscapeUrl = useAssetUrl('images/ayu-landscape.jpg')

const activeCategory = ref<Category>('all')
const searchQuery = ref('')

interface GalleryMeta {
  id: string
  category: Exclude<Category, 'all'>
  keywords: string
}

const catalog: GalleryMeta[] = [
  { id: 'button', category: 'actions', keywords: 'button primary secondary ghost destructive icon' },
  { id: 'icon-button', category: 'actions', keywords: 'icon button solid soft surface outline ghost destructive sizes' },
  { id: 'badge', category: 'actions', keywords: 'badge numeric dot pill status' },
  { id: 'alert', category: 'actions', keywords: 'alert banner info warning dismissible' },
  { id: 'callout', category: 'actions', keywords: 'callout notice banner soft surface outline info warning error success' },
  { id: 'input', category: 'forms', keywords: 'input field text email icon soft surface error disabled' },
  { id: 'select', category: 'forms', keywords: 'select native custom picker dropdown' },
  { id: 'checkbox', category: 'forms', keywords: 'checkbox standard group indeterminate soft surface' },
  { id: 'radio', category: 'forms', keywords: 'radio group choice soft surface' },
  { id: 'switch', category: 'forms', keywords: 'toggle switch binary' },
  { id: 'slider', category: 'forms', keywords: 'slider continuous discrete range' },
  { id: 'tabs', category: 'overlays', keywords: 'tabs horizontal navigation' },
  { id: 'dropdown', category: 'overlays', keywords: 'dropdown menu actions submenu' },
  { id: 'modal', category: 'overlays', keywords: 'modal dialog alert drawer tooltip' },
  { id: 'card', category: 'data', keywords: 'card elevated interactive container' },
  { id: 'avatar', category: 'data', keywords: 'avatar image initials editable group stacked team' },
  { id: 'table', category: 'data', keywords: 'table selectable standard striped data grid' },
  { id: 'typography', category: 'data', keywords: 'typography fonts montserrat fira code' },
  { id: 'accordion', category: 'data', keywords: 'accordion disclosure single multiple' },
  { id: 'aspect-ratio', category: 'data', keywords: 'aspect ratio 16:9 4:3 1:1 21:9 3:4 media landscape' },
  { id: 'collapsible', category: 'data', keywords: 'collapsible expand toggle disclosure' },
  { id: 'context-menu', category: 'overlays', keywords: 'context menu right click' },
  { id: 'hover-card', category: 'overlays', keywords: 'hover card preview profile' },
  { id: 'menubar', category: 'overlays', keywords: 'menubar file edit view desktop' },
  { id: 'nav-menu', category: 'overlays', keywords: 'navigation menu navbar links' },
  { id: 'otp', category: 'forms', keywords: 'otp one time password verification code' },
  { id: 'password', category: 'forms', keywords: 'password toggle field visibility secret' },
  { id: 'popover', category: 'overlays', keywords: 'popover floating dialog form' },
  { id: 'progress', category: 'actions', keywords: 'progress bar determinate indeterminate loading' },
  { id: 'spinner', category: 'actions', keywords: 'spinner loading indicator radix leaves busy' },
  { id: 'skeleton', category: 'actions', keywords: 'skeleton loader placeholder shimmer loading' },
  { id: 'scroll-area', category: 'data', keywords: 'scroll area vertical horizontal both scrollbar' },
  { id: 'separator', category: 'data', keywords: 'separator divider horizontal vertical' },
  { id: 'toast', category: 'actions', keywords: 'toast notification snackbar undo' },
  { id: 'toggle-group', category: 'forms', keywords: 'toggle group segmented single multiple soft solid surface outline ghost' },
  { id: 'toolbar', category: 'actions', keywords: 'toolbar formatting editor' },
  { id: 'datalist', category: 'data', keywords: 'datalist metadata key value copy badge link horizontal vertical' },
  { id: 'kbd', category: 'data', keywords: 'kbd keyboard shortcut code inline command hotkey' },
]

const categoryOptions = [
  { value: 'all', label: `All (${catalog.length})` },
  { value: 'actions', label: 'Actions & Feedback' },
  { value: 'forms', label: 'Form Controls' },
  { value: 'overlays', label: 'Navigation & Overlays' },
  { value: 'data', label: 'Data & Identity' },
]

const visibleIds = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return new Set(
    catalog
      .filter((item) => {
        const matchCat = activeCategory.value === 'all' || item.category === activeCategory.value
        const matchQ = !q || item.keywords.includes(q) || item.id.includes(q)
        return matchCat && matchQ
      })
      .map((i) => i.id)
  )
})

function isVisible(id: string) {
  return visibleIds.value.has(id)
}

// Local interactive states for gallery cards
const galEmail = ref('')
const galInputVariant = ref<InputVariant>('soft')
const galInputSoft = ref('')
const galInputSurface = ref('')
const galSlug = ref('ayu-radix')
const galSlugError = computed(() => {
  if (!galSlug.value.length) return 'Slug is required'
  if (/\s/.test(galSlug.value)) return 'Slugs cannot contain spaces'
  if (!/^[a-z0-9-]+$/.test(galSlug.value)) return 'Use lowercase letters, numbers, and hyphens only'
  return ''
})
const galCalloutVariant = ref<CalloutVariant>('soft')
const galRegion = ref('us-east-1')
const galNotifs = ref([
  { id: 'email', label: 'Email alerts', on: true },
  { id: 'digest', label: 'Weekly digest', on: false },
  { id: 'security', label: 'Security events', on: true },
])
const galAllNotifs = computed(() => galNotifs.value.every((n) => n.on))
const galSomeNotifs = computed(() => !galAllNotifs.value && galNotifs.value.some((n) => n.on))
function toggleAllNotifs(on: boolean) {
  galNotifs.value = galNotifs.value.map((n) => ({ ...n, on }))
}
const galCheckboxVariant = ref<CheckboxVariant>('soft')
const galDeployTarget = ref('prod')
const galRadioVariant = ref<RadioVariant>('soft')
const galStrict = ref(true)
const galSlider = ref(65)
const galRange = ref<[number, number]>([25, 75])
const galSliderVariant = ref<SliderVariant>('soft')
const galMiniTab = ref('overview')
const galModalOpen = ref(false)
const galSelectedRows = ref<string[]>(['prod'])
const galTableMode = ref<TableMode>('selectable')
const galAspectKey = ref<AspectRatioKey>('16:9')
const galScrollOrientation = ref<ScrollOrientation>('vertical')
const galDataListOrientation = ref<DataListOrientation>('horizontal')
const galDataListSize = ref<DataListSize>('2')
const galOtp = ref('482')
const galSecret = ref('ayu_live_98f2a1')
const galPopWidth = ref('1280px')
const galAlign = ref('left')
const galToggleVariant = ref<ToggleGroupVariant>('soft')
const galFormat = ref<string[]>(['bold'])
const galToastArchived = ref(true)
const galSpinnerLoading = ref(true)
const galSkeletonLoading = ref(true)

const calloutVariantOptions = [
  { value: 'soft', label: 'Soft' },
  { value: 'surface', label: 'Surface' },
  { value: 'outline', label: 'Outline' },
]

const inputVariantOptions = [
  { value: 'soft', label: 'Soft' },
  { value: 'surface', label: 'Surface' },
]

const checkboxVariantOptions = [
  { value: 'soft', label: 'Soft' },
  { value: 'surface', label: 'Surface' },
]

const radioVariantOptions = [
  { value: 'soft', label: 'Soft' },
  { value: 'surface', label: 'Surface' },
]

const sliderVariantOptions = [
  { value: 'soft', label: 'Soft' },
  { value: 'surface', label: 'Surface' },
]

const toggleVariantOptions = [
  { value: 'soft', label: 'Soft' },
  { value: 'solid', label: 'Solid' },
  { value: 'surface', label: 'Surface' },
  { value: 'ghost', label: 'Ghost' },
]

const tableModeOptions = [
  { value: 'selectable', label: 'Selectable' },
  { value: 'standard', label: 'Standard' },
  { value: 'striped', label: 'Striped' },
]

const aspectRatioOptions = [
  { value: '16:9', label: '16:9', ratio: 16 / 9, display: '16 / 9', caption: 'Widescreen' },
  { value: '4:3', label: '4:3', ratio: 4 / 3, display: '4 / 3', caption: 'Classic' },
  { value: '1:1', label: '1:1', ratio: 1, display: '1 / 1', caption: 'Square' },
  { value: '21:9', label: '21:9', ratio: 21 / 9, display: '21 / 9', caption: 'Ultrawide' },
  { value: '3:4', label: '3:4', ratio: 3 / 4, display: '3 / 4', caption: 'Portrait' },
] as const

const activeAspectRatio = computed(
  () => aspectRatioOptions.find((r) => r.value === galAspectKey.value) ?? aspectRatioOptions[0]
)

const scrollOrientationOptions = [
  { value: 'vertical', label: 'Vertical' },
  { value: 'horizontal', label: 'Horizontal' },
  { value: 'both', label: 'Both' },
]

const dataListOrientationOptions = [
  { value: 'horizontal', label: 'Horizontal' },
  { value: 'vertical', label: 'Vertical' },
]

const dataListSizeOptions = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
]

const galAvatarTeam: { name: string; tone: AyuAvatarTone }[] = [
  { name: 'Emmeline Labrie', tone: 'primary' },
  { name: 'Zac Wight', tone: 'secondary' },
  { name: 'Poppy Nicholls', tone: 'tertiary' },
  { name: 'Da-Xia Wu', tone: 'info' },
  { name: 'Danilo Sousa', tone: 'success' },
  { name: 'Vlad Moroz', tone: 'warning' },
]

const galDataListItems = [
  { label: 'Status', value: 'Authorized', badgeTone: 'success' as const },
  { label: 'ID', value: 'u_2J89JSA4GJ', mono: true, copyable: true },
  { label: 'Name', value: 'Vlad Moroz' },
  { label: 'Email', value: 'vlad@workos.com', href: 'mailto:vlad@workos.com' },
  { label: 'Company', value: 'WorkOS', href: 'https://workos.com' },
]

const galDropdownItems: DropdownMenuItem[] = [
  { id: 'duplicate', label: 'Duplicate', icon: 'copy', shortcut: '⌘D' },
  {
    id: 'export',
    label: 'Export tokens',
    icon: 'layers',
    children: [
      { id: 'export-css', label: 'CSS Variables (.css)' },
      { id: 'export-json', label: 'Design Tokens (.json)' },
    ],
  },
  { id: 'sep-1', separator: true },
  { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
]

const galTableColumns = [
  { key: 'env', label: 'Environment' },
  { key: 'region', label: 'Region', mono: true },
  { key: 'version', label: 'Release', mono: true },
  { key: 'status', label: 'Status' },
]
const galTableRows = [
  { id: 'prod', env: 'Production', region: 'us-east-1', version: 'v2.4.0', status: 'Healthy', tone: 'success' as const },
  { id: 'stage', env: 'Staging', region: 'eu-west-1', version: 'v2.5.0-rc1', status: 'Deploying', tone: 'info' as const },
  { id: 'dev', env: 'Development', region: 'ap-northeast-1', version: 'main-8f2a', status: 'Paused', tone: 'warning' as const },
]

const galHorizontalTokens = [
  '--bg-canvas',
  '--bg-elevated',
  '--accent-primary',
  '--accent-secondary',
  '--accent-tertiary',
  '--status-success',
  '--status-warning',
  '--status-error',
  '--status-info',
]

const galMatrixRows = [
  { role: 'Surface', light: '--bg-elevated', mirage: '--bg-panel', dark: '--bg-overlay', token: 'surface' },
  { role: 'Accent', light: '--accent-primary', mirage: '--accent-secondary', dark: '--accent-tertiary', token: 'accent' },
  { role: 'Status', light: '--status-success', mirage: '--status-warning', dark: '--status-error', token: 'status' },
  { role: 'Syntax', light: '--syn-func', mirage: '--syn-entity', dark: '--syn-string', token: 'syntax' },
  { role: 'VCS', light: '--vcs-added', mirage: '--vcs-modified', dark: '--vcs-removed', token: 'vcs' },
]

const galMenubar = [
  { id: 'file', label: 'File', items: [{ id: 'new', label: 'New Tab', shortcut: '⌘T' }, { id: 'open', label: 'Open File...', shortcut: '⌘O' }, { id: 'save', label: 'Save', shortcut: '⌘S' }] },
  { id: 'edit', label: 'Edit', items: [{ id: 'undo', label: 'Undo', shortcut: '⌘Z' }, { id: 'redo', label: 'Redo', shortcut: '⇧⌘Z' }] },
  { id: 'view', label: 'View', items: [{ id: 'zoom-in', label: 'Zoom In', shortcut: '⌘+' }, { id: 'zoom-out', label: 'Zoom Out', shortcut: '⌘-' }] },
]

const galNavItems = [
  {
    id: 'learn',
    label: 'Learn',
    panelTitle: 'Primitives',
    panelDescription: 'Unstyled, WAI-ARIA accessible UI building blocks engineered with semantic CSS variables.',
  },
  {
    id: 'overview',
    label: 'Overview',
    panelTitle: 'Ayu Tokens',
    panelDescription: 'Tri-mode Light, Mirage, and Dark semantic color roles with dynamic scaling.',
  },
  { id: 'docs', label: 'Docs', href: '#docs' },
]
</script>

<template>
  <div class="gal-root">
    <!-- Filter & Search -->
    <div class="gal-controls">
      <AyuToggleGroup
        :model-value="activeCategory"
        :options="categoryOptions"
        aria-label="Filter components by category"
        @update:model-value="activeCategory = $event as Category"
      />

      <div class="gal-search">
        <AyuInput
          v-model="searchQuery"
          type="search"
          icon="search"
          placeholder="Filter components..."
          aria-label="Filter components"
        />
      </div>
    </div>

    <div v-if="visibleIds.size === 0" class="gal-empty">
      <AyuText variant="title-md" tone="strong">No matching components</AyuText>
      <AyuText variant="body-sm" tone="muted">
        Try clearing your search or switching back to All components.
      </AyuText>
      <AyuButton
        variant="secondary"
        size="sm"
        @click="searchQuery = ''; activeCategory = 'all'"
      >
        Reset filters
      </AyuButton>
    </div>

    <!-- 3-Column Gallery Grid -->
    <div v-else class="gal-grid">
      <!-- 1. Button -->
      <AyuCard v-if="isVisible('button')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Button</AyuText>
          <AyuBadge tone="neutral" mono>5 variants</AyuBadge>
        </header>
        <div class="wrap-sm">
          <AyuButton size="sm" variant="primary">Primary</AyuButton>
          <AyuButton size="sm" variant="secondary">Secondary</AyuButton>
          <AyuButton size="sm" variant="soft">Soft</AyuButton>
          <AyuButton size="sm" variant="ghost">Ghost</AyuButton>
          <AyuButton size="sm" variant="destructive">Delete</AyuButton>
          <AyuButton size="sm" variant="primary" disabled>Disabled</AyuButton>
          <AyuButton size="sm" variant="secondary" loading>Saving</AyuButton>
          <AyuButton size="sm" variant="secondary" icon-only aria-label="Configure">
            <AyuIcon name="tune" size="sm" />
          </AyuButton>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Action triggers with 160ms hover &amp; active scale.
        </AyuText>
      </AyuCard>

      <!-- 2. Icon Button -->
      <AyuCard v-if="isVisible('icon-button')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Icon Button</AyuText>
          <AyuBadge tone="neutral" mono>6 variants · 3 sizes</AyuBadge>
        </header>
        <div class="stack-sm">
          <div class="wrap-sm">
            <AyuIconButton
              variant="solid"
              aria-label="Sparkles action"
              @click="push({ title: 'Solid icon button', variant: 'info' })"
            >
              <AyuIcon name="sparkles" size="sm" />
            </AyuIconButton>
            <AyuIconButton
              variant="soft"
              aria-label="Search action"
              @click="push({ title: 'Soft icon button', variant: 'info' })"
            >
              <AyuIcon name="search" size="sm" />
            </AyuIconButton>
            <AyuIconButton
              variant="surface"
              aria-label="Tune settings"
              @click="push({ title: 'Surface icon button', variant: 'info' })"
            >
              <AyuIcon name="tune" size="sm" />
            </AyuIconButton>
            <AyuIconButton
              variant="outline"
              aria-label="Copy token"
              @click="push({ title: 'Outline icon button', variant: 'info' })"
            >
              <AyuIcon name="copy" size="sm" />
            </AyuIconButton>
            <AyuIconButton
              variant="ghost"
              aria-label="Edit item"
              @click="push({ title: 'Ghost icon button', variant: 'info' })"
            >
              <AyuIcon name="edit" size="sm" />
            </AyuIconButton>
            <AyuIconButton
              variant="destructive"
              aria-label="Delete item"
              @click="push({ title: 'Destructive icon button', variant: 'error' })"
            >
              <AyuIcon name="trash" size="sm" />
            </AyuIconButton>
          </div>
          <div class="wrap-sm">
            <AyuIconButton variant="soft" size="sm" aria-label="Small icon button">
              <AyuIcon name="layers" size="sm" />
            </AyuIconButton>
            <AyuIconButton variant="soft" size="md" aria-label="Medium icon button">
              <AyuIcon name="layers" size="md" />
            </AyuIconButton>
            <AyuIconButton variant="soft" size="lg" aria-label="Large icon button">
              <AyuIcon name="layers" size="lg" />
            </AyuIconButton>
            <AyuIconButton variant="solid" size="md" radius="full" aria-label="Full radius icon button">
              <AyuIcon name="check" size="sm" />
            </AyuIconButton>
          </div>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Dedicated square &amp; circular icon triggers across sm, md, and lg scales.
        </AyuText>
      </AyuCard>

      <!-- 3. Badge -->
      <AyuCard v-if="isVisible('badge')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Badge</AyuText>
          <AyuBadge tone="neutral" mono>4 variants</AyuBadge>
        </header>
        <div
          v-for="badgeVariant in (['solid', 'soft', 'surface', 'outline'] as const)"
          :key="badgeVariant"
          class="wrap-sm"
        >
          <AyuBadge
            v-for="badgeTone in (['primary', 'success', 'warning', 'error', 'info', 'neutral'] as const)"
            :key="badgeTone"
            :tone="badgeTone"
            :variant="badgeVariant"
          >
            {{ badgeTone }}
          </AyuBadge>
        </div>
        <div class="wrap-sm">
          <AyuBadge tone="primary" pill>12</AyuBadge>
          <AyuBadge tone="info" variant="soft" mono>v2.4.0</AyuBadge>
          <AyuBadge tone="success" variant="outline" dot>Online</AyuBadge>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Solid, soft, surface, and outline across tones. Corners follow the theme radius; <code>pill</code> forces a capsule.
        </AyuText>
      </AyuCard>

      <!-- 4. Alert -->
      <AyuCard v-if="isVisible('alert')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Alert</AyuText>
          <AyuBadge tone="neutral" mono>banner</AyuBadge>
        </header>
        <div class="stack-xs">
          <AyuAlert tone="info">Settings saved to workspace.</AyuAlert>
          <AyuAlert tone="warning">API token expires in 3 days.</AyuAlert>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Inline semantic feedback banners.
        </AyuText>
      </AyuCard>

      <!-- 5. Callout -->
      <AyuCard v-if="isVisible('callout')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Callout</AyuText>
          <AyuBadge tone="neutral" mono>{{ galCalloutVariant }}</AyuBadge>
        </header>
        <div class="gal-sub-control">
          <AyuToggleGroup
            :model-value="galCalloutVariant"
            :options="calloutVariantOptions"
            size="sm"
            aria-label="Callout visual variant"
            @update:model-value="galCalloutVariant = $event as CalloutVariant"
          />
        </div>
        <div class="stack-xs">
          <AyuCallout tone="info" :variant="galCalloutVariant" size="sm">
            Synced across Light, Mirage &amp; Dark palettes.
          </AyuCallout>
          <AyuCallout tone="success" :variant="galCalloutVariant" size="sm">
            All tokens pass WCAG AA contrast.
          </AyuCallout>
          <AyuCallout tone="warning" :variant="galCalloutVariant" size="sm">
            Token rotation recommended in 3 days.
          </AyuCallout>
          <AyuCallout tone="error" :variant="galCalloutVariant" size="sm">
            Registry webhook failed to verify.
          </AyuCallout>
        </div>
      </AyuCard>

      <!-- 6. Input Field -->
      <AyuCard v-if="isVisible('input')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Input Field</AyuText>
          <AyuBadge tone="neutral" mono>{{ galInputVariant }} · states</AyuBadge>
        </header>
        <div class="gal-sub-control">
          <AyuToggleGroup
            :model-value="galInputVariant"
            :options="inputVariantOptions"
            size="sm"
            aria-label="Input variant"
            @update:model-value="galInputVariant = $event as InputVariant"
          />
        </div>
        <div class="stack-xs">
          <AyuInput
            v-model="galEmail"
            :variant="galInputVariant"
            size="sm"
            type="email"
            icon="mail"
            placeholder="team@ayuradix.dev"
            aria-label="Workspace email"
          />
          <div class="gal-two-col">
            <AyuInput
              v-model="galInputSoft"
              variant="soft"
              size="sm"
              icon="search"
              placeholder="Soft variant"
              aria-label="Soft variant input"
            />
            <AyuInput
              v-model="galInputSurface"
              variant="surface"
              size="sm"
              placeholder="Surface variant"
              aria-label="Surface variant input"
            />
          </div>
          <AyuInput
            v-model="galSlug"
            :variant="galInputVariant"
            size="sm"
            mono
            label="Slug (type a space to see the error)"
            :error="galSlugError"
            helper-text="Valid lowercase slug"
          />
          <AyuInput
            model-value="Disabled value"
            :variant="galInputVariant"
            size="sm"
            disabled
            aria-label="Disabled state input"
          />
        </div>
      </AyuCard>

      <!-- 5. Select -->
      <AyuCard v-if="isVisible('select')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Select</AyuText>
          <AyuBadge tone="neutral" mono>native · custom</AyuBadge>
        </header>
        <AyuSelect
          v-model="galRegion"
          label="Default region"
          :options="[
            { value: 'us-east-1', label: 'United States (us-east-1)' },
            { value: 'eu-west-1', label: 'Europe (eu-west-1)' },
            { value: 'ap-northeast-1', label: 'Asia Pacific (ap-northeast-1)' },
          ]"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Single-value picker with Radix focus ring &amp; arrow navigation.
        </AyuText>
      </AyuCard>

      <!-- 6. Checkbox -->
      <AyuCard v-if="isVisible('checkbox')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Checkbox</AyuText>
          <AyuBadge tone="neutral" mono>{{ galCheckboxVariant }}</AyuBadge>
        </header>
        <div class="gal-sub-control">
          <AyuToggleGroup
            :model-value="galCheckboxVariant"
            :options="checkboxVariantOptions"
            size="sm"
            aria-label="Checkbox visual variant"
            @update:model-value="galCheckboxVariant = $event as CheckboxVariant"
          />
        </div>
        <div class="stack-xs">
          <AyuCheckbox
            :model-value="galAllNotifs"
            :indeterminate="galSomeNotifs"
            :variant="galCheckboxVariant"
            label="All notifications (tri-state)"
            @update:model-value="toggleAllNotifs"
          />
          <div class="gal-indent">
            <AyuCheckbox
              v-for="notif in galNotifs"
              :key="notif.id"
              v-model="notif.on"
              :variant="galCheckboxVariant"
              :label="notif.label"
            />
          </div>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Multi-select boolean controls preserving distinct radius.
        </AyuText>
      </AyuCard>

      <!-- 7. Radio -->
      <AyuCard v-if="isVisible('radio')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Radio</AyuText>
          <AyuBadge tone="neutral" mono>{{ galRadioVariant }}</AyuBadge>
        </header>
        <div class="gal-sub-control">
          <AyuToggleGroup
            :model-value="galRadioVariant"
            :options="radioVariantOptions"
            size="sm"
            aria-label="Radio visual variant"
            @update:model-value="galRadioVariant = $event as RadioVariant"
          />
        </div>
        <AyuRadioGroup
          v-model="galDeployTarget"
          legend="Deploy target"
          :variant="galRadioVariant"
          :options="[
            { value: 'prod', label: 'Production', description: 'Zero-downtime rollout' },
            { value: 'staging', label: 'Staging', description: 'Preview environment' },
            { value: 'canary', label: 'Canary (10%)', description: 'Gradual traffic split' },
          ]"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Mutually exclusive choice group with roving focus.
        </AyuText>
      </AyuCard>

      <!-- 8. Switch / Toggle -->
      <AyuCard v-if="isVisible('switch')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Switch</AyuText>
          <AyuBadge tone="neutral" mono>binary</AyuBadge>
        </header>
        <AyuSwitch v-model="galStrict" label="Enable strict mode" />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Immediate binary switch with 180ms thumb slide.
        </AyuText>
      </AyuCard>

      <!-- 9. Slider -->
      <AyuCard v-if="isVisible('slider')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Slider</AyuText>
          <AyuBadge tone="neutral" mono>{{ galSliderVariant }}</AyuBadge>
        </header>
        <div class="gal-sub-control">
          <AyuToggleGroup
            :model-value="galSliderVariant"
            :options="sliderVariantOptions"
            size="sm"
            aria-label="Slider visual variant"
            @update:model-value="galSliderVariant = $event as SliderVariant"
          />
        </div>
        <div class="stack-sm">
          <AyuSlider v-model="galSlider" label="Continuous" :variant="galSliderVariant" unit="%" />
          <AyuSlider v-model="galRange" label="Dual-thumb range" :variant="galSliderVariant" :step="5" unit="%" />
          <AyuSlider
            v-model="motionSpeed"
            label="Animation speed (whole site)"
            :variant="galSliderVariant"
            :min="25"
            :max="200"
            :step="5"
            unit="%"
            show-ticks
          />
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Continuous, discrete, and dual-thumb range tracks.
        </AyuText>
      </AyuCard>

      <!-- 10. Tabs -->
      <AyuCard v-if="isVisible('tabs')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Tabs</AyuText>
          <AyuBadge tone="neutral" mono>horizontal</AyuBadge>
        </header>
        <AyuTabs
          v-model="galMiniTab"
          compact
          :tabs="[
            { id: 'overview', label: 'Overview' },
            { id: 'tokens', label: 'Tokens' },
            { id: 'api', label: 'API' },
          ]"
        >
          <template #overview>
            <AyuText variant="body-sm" tone="muted">Keyboard arrow-navigable tablist.</AyuText>
          </template>
          <template #tokens>
            <AyuText variant="code-sm" tone="muted">--accent-primary underline</AyuText>
          </template>
          <template #api>
            <AyuText variant="code-sm" tone="muted">v-model + named slots</AyuText>
          </template>
        </AyuTabs>
      </AyuCard>

      <!-- 11. Dropdown Menu -->
      <AyuCard v-if="isVisible('dropdown')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Dropdown Menu</AyuText>
          <AyuBadge tone="neutral" mono>menu</AyuBadge>
        </header>
        <div>
          <AyuDropdownMenu
            label="Actions"
            :items="galDropdownItems"
            @select="(id) => push({ title: `Selected: ${id}`, variant: id === 'delete' ? 'error' : 'info' })"
          />
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Contextual action popover with shortcuts &amp; submenus.
        </AyuText>
      </AyuCard>

      <!-- 12. Modal & Tooltip -->
      <AyuCard v-if="isVisible('modal')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Modal &amp; Tooltip</AyuText>
          <AyuBadge tone="neutral" mono>overlay</AyuBadge>
        </header>
        <div class="wrap-sm">
          <AyuButton size="sm" variant="primary" @click="galModalOpen = true">Open Dialog</AyuButton>
          <AyuTooltip content="Quick semantic hint">
            <AyuButton size="sm" variant="secondary">Tooltip</AyuButton>
          </AyuTooltip>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Accessible modal dialog with focus restoration and high-contrast tips.
        </AyuText>
      </AyuCard>

      <!-- 13. Card -->
      <AyuCard v-if="isVisible('card')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Card</AyuText>
          <AyuBadge tone="neutral" mono>interactive</AyuBadge>
        </header>
        <AyuCard
          variant="interactive"
          padding="sm"
          @activate="push({ title: 'Design Tokens opened', variant: 'info' })"
        >
          <div class="row-between">
            <div class="stack-2xs">
              <AyuText variant="label-md" tone="strong">Design Tokens</AyuText>
              <AyuText variant="body-sm" tone="muted">Updated 2m ago</AyuText>
            </div>
            <AyuIcon name="arrowRight" size="md" />
          </div>
        </AyuCard>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Elevated, panel, and interactive surface containers.
        </AyuText>
      </AyuCard>

      <!-- 16. Avatar -->
      <AyuCard v-if="isVisible('avatar')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Avatar</AyuText>
          <AyuBadge tone="neutral" mono>editable · group</AyuBadge>
        </header>
        <div class="stack-sm">
          <div class="wrap-sm">
            <AyuAvatar name="Emmeline Labrie" tone="primary" />
            <AyuAvatar name="Zac Wight" tone="secondary" />
            <AyuAvatar
              name="Alex Kim"
              tone="neutral"
              editable
              @edit="push({ title: 'Avatar picker opened', variant: 'info' })"
            />
          </div>
          <div class="gal-avatar-group-row">
            <AyuAvatarGroup :items="galAvatarTeam" :max="4" size="md" />
            <AyuText variant="code-sm" tone="muted">6 members · max 4</AyuText>
          </div>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Deterministic initials, editable badges, and stacked team groups.
        </AyuText>
      </AyuCard>

      <!-- 17. Accordion -->
      <AyuCard v-if="isVisible('accordion')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Accordion</AyuText>
          <AyuBadge tone="neutral" mono>single</AyuBadge>
        </header>
        <AyuAccordion
          :default-open="['a11y']"
          :items="[
            { id: 'a11y', title: 'Is it accessible?', content: 'Yes. WAI-ARIA pattern with ArrowUp / ArrowDown navigation.' },
            { id: 'tokens', title: 'Multi-mode tokens?', content: 'Adapts cleanly across Light, Mirage, and Dark.' },
          ]"
        />
      </AyuCard>

      <!-- 20. Aspect Ratio -->
      <AyuCard v-if="isVisible('aspect-ratio')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Aspect Ratio</AyuText>
          <AyuBadge tone="neutral" mono>{{ activeAspectRatio.display }}</AyuBadge>
        </header>
        <div class="gal-sub-control">
          <AyuToggleGroup
            :model-value="galAspectKey"
            :options="aspectRatioOptions.map((r) => ({ value: r.value, label: r.label }))"
            size="sm"
            aria-label="Aspect ratio preset"
            @update:model-value="galAspectKey = $event as AspectRatioKey"
          />
        </div>
        <div
          class="gal-ratio-frame"
          :class="{
            'gal-ratio-frame--portrait': galAspectKey === '3:4',
            'gal-ratio-frame--square': galAspectKey === '1:1',
          }"
        >
          <AyuAspectRatio :ratio="activeAspectRatio.ratio">
            <img
              :src="landscapeUrl"
              alt="Ayu twilight mountain landscape"
              class="gal-ratio-img"
            >
            <div class="gal-ratio-badge">
              <AyuBadge tone="neutral" mono>
                {{ activeAspectRatio.label }} · {{ activeAspectRatio.caption }}
              </AyuBadge>
            </div>
          </AyuAspectRatio>
        </div>
      </AyuCard>

      <!-- 17. Table -->
      <AyuCard v-if="isVisible('table')" variant="elevated" class="gal-card gal-span-all">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Table</AyuText>
          <AyuBadge tone="neutral" mono>{{ galTableMode === 'selectable' ? `${galSelectedRows.length} / ${galTableRows.length} selected` : galTableMode }}</AyuBadge>
        </header>
        <div class="gal-sub-control">
          <AyuToggleGroup
            :model-value="galTableMode"
            :options="tableModeOptions"
            size="sm"
            aria-label="Table variant"
            @update:model-value="galTableMode = $event as TableMode"
          />
        </div>
        <AyuTable
          v-model:selected-ids="galSelectedRows"
          :selectable="galTableMode === 'selectable'"
          :striped="galTableMode === 'striped'"
          :interactive="galTableMode !== 'selectable'"
          :columns="galTableColumns"
          :rows="galTableRows"
        >
          <template #cell-env="{ value }">
            <AyuText variant="label-lg" tone="strong">{{ value }}</AyuText>
          </template>
          <template #cell-status="{ row }">
            <AyuBadge :tone="row.tone as 'success' | 'info' | 'warning'">{{ row.status }}</AyuBadge>
          </template>
        </AyuTable>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          {{
            galTableMode === 'selectable'
              ? 'Click anywhere in a row to toggle selection.'
              : 'Clean non-selectable standard & zebra-striped tabular grids.'
          }}
        </AyuText>
      </AyuCard>

      <!-- 16. Typography -->
      <AyuCard v-if="isVisible('typography')" variant="elevated" class="gal-card gal-span-all">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Typography &amp; Code</AyuText>
          <AyuBadge tone="neutral" mono>Montserrat · Fira Code</AyuBadge>
        </header>
        <div class="gal-type-row">
          <div class="stack-2xs">
            <AyuText variant="headline-md" tone="strong">Montserrat Display &amp; UI</AyuText>
            <AyuText variant="body-md">Clean geometric sans-serif across 9 dynamically scaled Radix type steps.</AyuText>
          </div>
          <AyuCode block>const theme = { ui: "Montserrat", mono: "Fira Code", modes: 3 };</AyuCode>
        </div>
      </AyuCard>

      <!-- 21. Collapsible -->
      <AyuCard v-if="isVisible('collapsible')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Collapsible</AyuText>
          <AyuBadge tone="neutral" mono>standard</AyuBadge>
        </header>
        <AyuCollapsible title="@ayu-theme starred 3 repos">
          <div class="gal-repo-pill ayu-text-code-sm">ayu-radix/primitives</div>
          <div class="gal-repo-pill ayu-text-code-sm">ayu-radix/nuxt-tauri</div>
          <div class="gal-repo-pill ayu-text-code-sm">ayu-theme/colors</div>
        </AyuCollapsible>
      </AyuCard>

      <!-- 20. Context Menu -->
      <AyuCard v-if="isVisible('context-menu')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Context Menu</AyuText>
          <AyuBadge tone="neutral" mono>right-click</AyuBadge>
        </header>
        <AyuContextMenu
          :items="[
            { id: 'back', label: 'Back', shortcut: '⌘[' },
            { id: 'reload', label: 'Reload', shortcut: '⌘R' },
            { id: 'inspect', label: 'Inspect', shortcut: '⌘⇧I' },
          ]"
          @select="(id) => push({ title: `Context action: ${id}`, variant: 'info' })"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Opens at pointer on right-click (or Shift+F10).
        </AyuText>
      </AyuCard>

      <!-- 21. Hover Card -->
      <AyuCard v-if="isVisible('hover-card')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Hover Card</AyuText>
          <AyuBadge tone="neutral" mono>hover</AyuBadge>
        </header>
        <div>
          <AyuHoverCard>
            <template #trigger>
              <a href="#ayu_radix" class="gal-hc-link ayu-text-label-md" @click.prevent>@ayu_radix</a>
            </template>
            <div class="gal-hc-body">
              <AyuAvatar name="Ayu Radix" tone="primary" size="sm" />
              <div class="stack-2xs">
                <AyuText variant="label-lg" tone="strong">Ayu Radix UI</AyuText>
                <AyuText variant="body-sm" tone="muted">
                  Tri-mode semantic primitives for Light, Mirage &amp; Dark.
                </AyuText>
              </div>
            </div>
          </AyuHoverCard>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Hover or focus @ayu_radix to preview.
        </AyuText>
      </AyuCard>

      <!-- 22. Menubar -->
      <AyuCard v-if="isVisible('menubar')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Menubar</AyuText>
          <AyuBadge tone="neutral" mono>desktop</AyuBadge>
        </header>
        <AyuMenubar
          :menus="galMenubar"
          @select="(m, i) => push({ title: `${m} → ${i}`, variant: 'info' })"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Desktop application menu strip for Tauri &amp; web apps.
        </AyuText>
      </AyuCard>

      <!-- 23. Navigation Menu -->
      <AyuCard v-if="isVisible('nav-menu')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Navigation Menu</AyuText>
          <AyuBadge tone="neutral" mono>standard</AyuBadge>
        </header>
        <AyuNavigationMenu
          :items="galNavItems"
          @navigate="(id) => push({ title: `Navigated to ${id}`, variant: 'info' })"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Site navigation with expandable content panels.
        </AyuText>
      </AyuCard>

      <!-- 24. OTP Field -->
      <AyuCard v-if="isVisible('otp')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">OTP Field</AyuText>
          <AyuBadge tone="neutral" mono>6-digit</AyuBadge>
        </header>
        <AyuOtpField
          v-model="galOtp"
          @complete="(code) => push({ title: `OTP verified: ${code}`, variant: 'success' })"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Auto-advances on entry and supports pasting 6 digits.
        </AyuText>
      </AyuCard>

      <!-- 25. Password Field -->
      <AyuCard v-if="isVisible('password')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Password Field</AyuText>
          <AyuBadge tone="neutral" mono>toggle</AyuBadge>
        </header>
        <AyuPasswordField v-model="galSecret" aria-label="API Secret" />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Accessible visibility toggle with Fira Code masking.
        </AyuText>
      </AyuCard>

      <!-- 26. Popover -->
      <AyuCard v-if="isVisible('popover')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Popover</AyuText>
          <AyuBadge tone="neutral" mono>with-form</AyuBadge>
        </header>
        <div>
          <AyuPopover label="Dimensions" icon="tune" title="Container Width">
            <AyuInput v-model="galPopWidth" label="Max Width" mono />
          </AyuPopover>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Floating panel supporting interactive form controls.
        </AyuText>
      </AyuCard>

      <!-- 27. Progress -->
      <AyuCard v-if="isVisible('progress')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Progress</AyuText>
          <AyuBadge tone="neutral" mono>det · indet</AyuBadge>
        </header>
        <div class="stack-sm">
          <AyuProgress :value="68" label="Syncing tokens" show-value tone="primary" />
          <AyuProgress indeterminate tone="secondary" label="Background build" />
        </div>
      </AyuCard>

      <!-- 28. Spinner -->
      <AyuCard v-if="isVisible('spinner')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Spinner</AyuText>
          <AyuBadge tone="neutral" mono>3 sizes · overlay</AyuBadge>
        </header>
        <div class="stack-sm">
          <div class="gal-spinner-sizes">
            <div class="gal-spinner-sample">
              <AyuSpinner size="1" label="Spinner size 1" />
              <AyuText variant="code-sm" tone="muted">1</AyuText>
            </div>
            <div class="gal-spinner-sample">
              <AyuSpinner size="2" label="Spinner size 2" />
              <AyuText variant="code-sm" tone="muted">2</AyuText>
            </div>
            <div class="gal-spinner-sample">
              <AyuSpinner size="3" label="Spinner size 3" />
              <AyuText variant="code-sm" tone="muted">3</AyuText>
            </div>
          </div>
          <div class="gal-loader-demo">
            <AyuSwitch v-model="galSpinnerLoading" label="Loading" />
            <AyuButton variant="secondary" size="sm">
              <AyuSpinner :loading="galSpinnerLoading" size="1">Save changes</AyuSpinner>
            </AyuButton>
          </div>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Single rotating arc with layout-preserving button loading overlay.
        </AyuText>
      </AyuCard>

      <!-- 29. Skeleton -->
      <AyuCard v-if="isVisible('skeleton')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Skeleton</AyuText>
          <AyuBadge tone="neutral" mono>{{ galSkeletonLoading ? 'loading' : 'loaded' }}</AyuBadge>
        </header>
        <div class="gal-sub-control">
          <AyuSwitch v-model="galSkeletonLoading" label="Loading" />
        </div>
        <div class="gal-skeleton-profile">
          <AyuSkeleton :loading="galSkeletonLoading" circle>
            <AyuAvatar name="Emmeline Labrie" tone="primary" size="md" />
          </AyuSkeleton>
          <div class="gal-skeleton-meta">
            <AyuSkeleton :loading="galSkeletonLoading">
              <AyuText variant="label-md" tone="strong">Emmeline Labrie</AyuText>
            </AyuSkeleton>
            <AyuSkeleton :loading="galSkeletonLoading">
              <AyuText variant="body-sm" tone="muted">emmeline@ayuradix.dev</AyuText>
            </AyuSkeleton>
          </div>
          <AyuSkeleton :loading="galSkeletonLoading">
            <AyuButton variant="secondary" size="sm">Follow</AyuButton>
          </AyuSkeleton>
        </div>
        <div class="stack-xs">
          <AyuSkeleton width="65%" height="12px" />
          <AyuSkeleton width="42%" height="10px" />
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Semantic shimmer placeholders that preserve child geometry while loading.
        </AyuText>
      </AyuCard>

      <!-- 30. Scroll Area -->
      <AyuCard v-if="isVisible('scroll-area')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Scroll Area</AyuText>
          <AyuBadge tone="neutral" mono>{{ galScrollOrientation }}</AyuBadge>
        </header>
        <div class="gal-sub-control">
          <AyuToggleGroup
            :model-value="galScrollOrientation"
            :options="scrollOrientationOptions"
            size="sm"
            aria-label="Scroll area orientation"
            @update:model-value="galScrollOrientation = $event as ScrollOrientation"
          />
        </div>
        <AyuScrollArea :orientation="galScrollOrientation" max-height="128px" type="always">
          <div v-if="galScrollOrientation === 'vertical'" class="gal-scroll-list">
            <div class="gal-scroll-row ayu-text-label-md ayu-strong">Release Tags</div>
            <div class="gal-scroll-row ayu-text-code-sm">v2.0.0 — Translucent Glass &amp; Icons</div>
            <div class="gal-scroll-row ayu-text-code-sm">v1.4.0 — Ayu Mirage</div>
            <div class="gal-scroll-row ayu-text-code-sm">v1.3.2 — Radix Primitives</div>
            <div class="gal-scroll-row ayu-text-code-sm">v1.3.1 — Token Contrast</div>
            <div class="gal-scroll-row ayu-text-code-sm">v1.3.0 — Motion Guide</div>
          </div>

          <div v-else-if="galScrollOrientation === 'horizontal'" class="gal-scroll-horiz">
            <AyuBadge
              v-for="tok in galHorizontalTokens"
              :key="tok"
              tone="neutral"
              mono
            >
              {{ tok }}
            </AyuBadge>
          </div>

          <div v-else class="gal-scroll-matrix">
            <div class="gal-scroll-matrix__head ayu-text-label-sm ayu-muted">
              <span>Role</span>
              <span>Light</span>
              <span>Mirage</span>
              <span>Dark</span>
            </div>
            <div
              v-for="row in galMatrixRows"
              :key="row.role"
              class="gal-scroll-matrix__row ayu-text-code-sm"
            >
              <span class="ayu-text-label-md ayu-strong">{{ row.role }}</span>
              <span>{{ row.light }}</span>
              <span>{{ row.mirage }}</span>
              <span>{{ row.dark }}</span>
            </div>
          </div>
        </AyuScrollArea>
      </AyuCard>

      <!-- 29. Separator -->
      <AyuCard v-if="isVisible('separator')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Separator</AyuText>
          <AyuBadge tone="neutral" mono>horiz · vert</AyuBadge>
        </header>
        <div class="stack-xs">
          <AyuText variant="label-md" tone="strong">Ayu Radix</AyuText>
          <AyuSeparator orientation="horizontal" />
          <div class="wrap-sm">
            <AyuText variant="body-sm">Docs</AyuText>
            <AyuSeparator orientation="vertical" />
            <AyuText variant="body-sm">Tokens</AyuText>
            <AyuSeparator orientation="vertical" />
            <AyuText variant="body-sm">Changelog</AyuText>
          </div>
        </div>
      </AyuCard>

      <!-- 30. Toast -->
      <AyuCard v-if="isVisible('toast')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Toast</AyuText>
          <AyuBadge tone="neutral" mono>action</AyuBadge>
        </header>
        <div v-if="galToastArchived" class="gal-toast-inline">
          <div class="stack-2xs">
            <AyuText variant="label-md" tone="strong">Token archived</AyuText>
            <AyuText variant="body-sm" tone="muted">Removed from palette.</AyuText>
          </div>
          <AyuButton
            size="sm"
            variant="primary"
            @click="
              galToastArchived = false;
              push({ title: 'Token restored', description: 'Restored to active palette.', variant: 'success' })
            "
          >
            Undo
          </AyuButton>
        </div>
        <div v-else>
          <AyuButton
            size="sm"
            variant="secondary"
            @click="
              galToastArchived = true;
              push({ title: 'Live toast triggered', description: 'Rendered in AyuToastViewport.', variant: 'info' })
            "
          >
            Show Toast
          </AyuButton>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Transient notification with live viewport queue.
        </AyuText>
      </AyuCard>

      <!-- 31. Toggle Group -->
      <AyuCard v-if="isVisible('toggle-group')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Toggle Group</AyuText>
          <AyuBadge tone="neutral" mono>{{ galToggleVariant }}</AyuBadge>
        </header>
        <div class="gal-sub-control gal-sub-control--scroll">
          <AyuToggleGroup
            :model-value="galToggleVariant"
            :options="toggleVariantOptions"
            size="sm"
            aria-label="Toggle group visual variant"
            @update:model-value="galToggleVariant = $event as ToggleGroupVariant"
          />
        </div>
        <AyuToggleGroup
          v-model="galAlign"
          :variant="galToggleVariant"
          aria-label="Text alignment"
          :options="[
            { value: 'left', label: 'Align left', icon: 'alignLeft', iconOnly: true },
            { value: 'center', label: 'Align center', icon: 'alignCenter', iconOnly: true },
            { value: 'right', label: 'Align right', icon: 'alignRight', iconOnly: true },
          ]"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Segmented single or multi-select toggle group across 4 visual variants.
        </AyuText>
      </AyuCard>

      <!-- 32. Toolbar -->
      <AyuCard v-if="isVisible('toolbar')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Toolbar</AyuText>
          <AyuBadge tone="neutral" mono>roving focus</AyuBadge>
        </header>
        <AyuToolbar>
          <AyuToggleGroup
            v-model="galFormat"
            type="multiple"
            size="sm"
            aria-label="Text formatting"
            :options="[
              { value: 'bold', label: 'Bold', icon: 'bold', iconOnly: true },
              { value: 'italic', label: 'Italic', icon: 'italic', iconOnly: true },
              { value: 'underline', label: 'Underline', icon: 'underline', iconOnly: true },
            ]"
          />
          <AyuSeparator orientation="vertical" />
          <AyuButton size="sm" variant="primary" @click="push({ title: 'Document shared', variant: 'success' })">
            Share
          </AyuButton>
        </AyuToolbar>
      </AyuCard>

      <!-- 35. Data List -->
      <AyuCard v-if="isVisible('datalist')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Data List</AyuText>
          <AyuBadge tone="neutral" mono>{{ galDataListOrientation }} · size {{ galDataListSize }}</AyuBadge>
        </header>
        <div class="gal-sub-control">
          <AyuToggleGroup
            :model-value="galDataListOrientation"
            :options="dataListOrientationOptions"
            size="sm"
            aria-label="Data list orientation"
            @update:model-value="galDataListOrientation = $event as DataListOrientation"
          />
          <AyuToggleGroup
            :model-value="galDataListSize"
            :options="dataListSizeOptions"
            size="sm"
            aria-label="Data list size"
            @update:model-value="galDataListSize = $event as DataListSize"
          />
        </div>
        <AyuDataList
          :items="galDataListItems"
          :orientation="galDataListOrientation"
          :size="galDataListSize"
        />
      </AyuCard>

      <!-- 36. Kbd & Code -->
      <AyuCard v-if="isVisible('kbd')" variant="elevated" class="gal-card">
        <header class="gal-card-head">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">Kbd &amp; Code</AyuText>
          <AyuBadge tone="neutral" mono>shortcuts</AyuBadge>
        </header>
        <div class="stack-sm">
          <div class="wrap-sm">
            <AyuKbd>⌘</AyuKbd>
            <AyuKbd>Shift</AyuKbd>
            <AyuKbd>P</AyuKbd>
            <AyuSeparator orientation="vertical" />
            <AyuKbd>⌘</AyuKbd>
            <AyuKbd>K</AyuKbd>
          </div>
          <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
            Run <AyuCode>pnpm tauri:dev</AyuCode> to launch the desktop shell.
          </AyuText>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Keyboard shortcut keycaps &amp; inline Fira Code snippets.
        </AyuText>
      </AyuCard>
    </div>

    <!-- Gallery Dialog -->
    <AyuDialog
      v-model="galModalOpen"
      title="Ayu Radix Dialog"
      description="Accessible modal overlay built with pure semantic tokens."
    >
      <AyuText as="p" variant="body-md" class="no-m">
        Press Escape or click outside to dismiss. Focus automatically returns to the Open Dialog button.
      </AyuText>
      <template #footer="{ close }">
        <AyuButton variant="primary" @click="close">Done</AyuButton>
      </template>
    </AyuDialog>
  </div>
</template>

<style scoped>
.gal-root {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.gal-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.gal-search {
  width: min(280px, 100%);
}

.gal-empty {
  padding: var(--space-8);
  border-radius: var(--radius-card);
  border: var(--border-width-thin) dashed var(--border-default);
  background-color: var(--surface-panel-bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  text-align: center;
}

.gal-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-5);
  align-items: stretch;
}

@media (min-width: 768px) {
  .gal-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .gal-span-all {
    grid-column: 1 / -1;
  }
}

@media (min-width: 1120px) {
  .gal-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.gal-card {
  justify-content: space-between;
}

.gal-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.no-m { margin: 0; }

.wrap-sm {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.stack-xs {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.stack-2xs {
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
}

.stack-sm {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.row-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.gal-type-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: var(--space-4);
  align-items: center;
}

.gal-sub-control {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.gal-sub-control--scroll {
  max-width: 100%;
  overflow-x: auto;
  flex-wrap: nowrap;
  padding-bottom: var(--space-0-5);
}

.gal-spinner-sizes {
  display: flex;
  align-items: center;
  gap: var(--space-5);
  padding: var(--space-3);
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-subtle);
}

.gal-spinner-sample {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--text-strong);
}

.gal-loader-demo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.gal-skeleton-profile {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
}

.gal-skeleton-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
}

.gal-indent {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-left: var(--space-5);
}

.gal-two-col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
}

.gal-avatar-group-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding-top: var(--space-2);
  border-top: var(--border-width-thin) solid var(--border-subtle);
}

.gal-ratio-frame {
  width: 100%;
  transition: max-width var(--duration-hover) var(--ease-out-expo);
}

.gal-ratio-frame--portrait {
  max-width: 148px;
  margin-inline: auto;
}

.gal-ratio-frame--square {
  max-width: 196px;
  margin-inline: auto;
}

.gal-ratio-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.gal-ratio-badge {
  position: absolute;
  left: var(--space-2);
  bottom: var(--space-2);
  border-radius: var(--radius-badge);
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
}

.gal-repo-pill {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-control);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
  color: var(--text-strong);
}

.gal-hc-link {
  color: var(--text-strong);
  text-decoration: underline;
  text-decoration-style: dotted;
  text-underline-offset: 4px;
}

.gal-hc-body {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
}

.gal-scroll-list {
  padding: var(--space-3);
}

.gal-scroll-horiz {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-4) var(--space-3);
  width: max-content;
  min-width: 540px;
}

.gal-scroll-matrix {
  padding: var(--space-3);
  min-width: 520px;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.gal-scroll-matrix__head,
.gal-scroll-matrix__row {
  display: grid;
  grid-template-columns: 84px repeat(3, minmax(136px, 1fr));
  gap: var(--space-3);
  align-items: center;
  padding-block: var(--space-1);
  border-bottom: var(--border-width-thin) solid var(--border-subtle);
  white-space: nowrap;
}

.gal-scroll-matrix__row:last-child {
  border-bottom: none;
}

.gal-scroll-row {
  padding-block: var(--space-1);
  border-top: var(--border-width-thin) solid var(--border-subtle);
}

.gal-scroll-row:first-child {
  border-top: none;
  padding-top: 0;
}

.gal-toast-inline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
}
</style>
