<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAyuTheme } from '~/composables/useAyuTheme'
import { useToast } from '~/composables/useToast'
import { gallerySnippets } from '~/data/gallerySnippets'
import type { AyuAvatarTone } from '~/components/ayu/Avatar.vue'
import type { AyuBadgeVariant } from '~/components/ayu/Badge.vue'
import type { AyuBlockquoteSize, AyuBlockquoteVariant } from '~/components/ayu/Blockquote.vue'
import type { AyuButtonSize, AyuButtonVariant } from '~/components/ayu/Button.vue'
import type { AyuCalloutVariant } from '~/components/ayu/Callout.vue'
import type { AyuCheckboxVariant } from '~/components/ayu/Checkbox.vue'
import type { AyuDataListOrientation } from '~/components/ayu/DataList.vue'
import type { DropdownMenuItem } from '~/components/ayu/DropdownMenu.vue'
import type { AyuIconButtonSize, AyuIconButtonVariant } from '~/components/ayu/IconButton.vue'
import type { AyuInputVariant } from '~/components/ayu/Input.vue'
import type { AyuRadioVariant } from '~/components/ayu/RadioGroup.vue'
import type { AyuScrollOrientation } from '~/components/ayu/ScrollArea.vue'
import type { AyuSliderVariant } from '~/components/ayu/Slider.vue'
import type { AyuToggleVariant } from '~/components/ayu/ToggleGroup.vue'
import type { ToastVariant } from '~/composables/useToast'
import type { GalleryVariation } from './GalleryCardHead.vue'

type Category = 'all' | 'actions' | 'forms' | 'overlays' | 'layouts' | 'data'
type AspectRatioKey = '16:9' | '4:3' | '1:1' | '21:9' | '3:4'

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
  { id: 'accordion', category: 'data', keywords: 'accordion disclosure single multiple' },
  { id: 'alert', category: 'actions', keywords: 'alert banner info warning dismissible' },
  { id: 'aspect-ratio', category: 'data', keywords: 'aspect ratio 16:9 4:3 1:1 21:9 3:4 media landscape' },
  { id: 'avatar', category: 'data', keywords: 'avatar image initials editable group stacked team' },
  { id: 'badge', category: 'actions', keywords: 'badge numeric dot pill status' },
  { id: 'bento-layout', category: 'layouts', keywords: 'bento box grid layout dashboard featured asymmetric balanced tiles' },
  { id: 'blockquote', category: 'data', keywords: 'blockquote quote citation excerpt prose attribution' },
  { id: 'bottom-nav', category: 'layouts', keywords: 'bottom nav mobile navigation bar tabbar' },
  { id: 'button', category: 'actions', keywords: 'button primary secondary ghost destructive icon' },
  { id: 'callout', category: 'actions', keywords: 'callout notice banner soft surface outline info warning error success' },
  { id: 'card', category: 'data', keywords: 'card elevated interactive container' },
  { id: 'checkbox', category: 'forms', keywords: 'checkbox standard group indeterminate soft surface' },
  { id: 'collapsible', category: 'data', keywords: 'collapsible expand toggle disclosure' },
  { id: 'context-menu', category: 'overlays', keywords: 'context menu right click' },
  { id: 'datalist', category: 'data', keywords: 'datalist metadata key value copy badge link horizontal vertical' },
  { id: 'desktop-layout', category: 'layouts', keywords: 'desktop layout ide app shell menubar inspector panel status bar' },
  { id: 'dropdown', category: 'overlays', keywords: 'dropdown menu actions submenu' },
  { id: 'hamburger-menu', category: 'layouts', keywords: 'hamburger menu mobile drawer navigation slide' },
  { id: 'header', category: 'layouts', keywords: 'header top bar sticky chrome brand actions' },
  { id: 'hover-card', category: 'overlays', keywords: 'hover card preview profile' },
  { id: 'icon-button', category: 'actions', keywords: 'icon button solid soft surface outline ghost destructive sizes' },
  { id: 'input', category: 'forms', keywords: 'input field text email icon soft surface error disabled' },
  { id: 'kbd', category: 'data', keywords: 'kbd keyboard shortcut code inline command hotkey' },
  { id: 'menubar', category: 'overlays', keywords: 'menubar file edit view desktop' },
  { id: 'modal', category: 'overlays', keywords: 'modal dialog alert drawer tooltip' },
  { id: 'nav-menu', category: 'overlays', keywords: 'navigation menu navbar links' },
  { id: 'otp', category: 'forms', keywords: 'otp one time password verification code' },
  { id: 'password', category: 'forms', keywords: 'password toggle field visibility secret' },
  { id: 'popover', category: 'overlays', keywords: 'popover floating dialog form' },
  { id: 'progress', category: 'actions', keywords: 'progress bar determinate indeterminate loading' },
  { id: 'radio', category: 'forms', keywords: 'radio group choice soft surface' },
  { id: 'scroll-area', category: 'data', keywords: 'scroll area vertical horizontal both scrollbar' },
  { id: 'select', category: 'forms', keywords: 'select native custom picker dropdown' },
  { id: 'separator', category: 'data', keywords: 'separator divider horizontal vertical' },
  { id: 'sidebar-layout', category: 'layouts', keywords: 'sidebar layout dashboard docs responsive aside drawer' },
  { id: 'sidebar-nav', category: 'layouts', keywords: 'sidebar nav vertical navigation rail sections badges' },
  { id: 'site-layout', category: 'layouts', keywords: 'site layout marketing web hero footer bottom nav' },
  { id: 'skeleton', category: 'actions', keywords: 'skeleton loader placeholder shimmer loading' },
  { id: 'slider', category: 'forms', keywords: 'slider continuous discrete range' },
  { id: 'spinner', category: 'actions', keywords: 'spinner loading indicator radix leaves busy' },
  { id: 'split-layout', category: 'layouts', keywords: 'split layout two pane master detail responsive' },
  { id: 'status-bar', category: 'layouts', keywords: 'status bar footer desktop app chrome' },
  { id: 'switch', category: 'forms', keywords: 'toggle switch binary' },
  { id: 'table', category: 'data', keywords: 'table selectable standard striped data grid' },
  { id: 'tabs', category: 'overlays', keywords: 'tabs horizontal navigation' },
  { id: 'toast', category: 'actions', keywords: 'toast notification snackbar undo' },
  { id: 'toggle-group', category: 'forms', keywords: 'toggle group segmented single multiple soft solid surface outline ghost' },
  { id: 'toolbar', category: 'actions', keywords: 'toolbar formatting editor' },
]

const categoryOptions = [
  { value: 'all', label: `All (${catalog.length})` },
  { value: 'actions', label: 'Actions & Feedback' },
  { value: 'forms', label: 'Form Controls' },
  { value: 'overlays', label: 'Navigation & Overlays' },
  { value: 'layouts', label: 'Layouts & Chrome' },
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
const galSlug = ref('ayu-radix')
const galSlugError = computed(() => {
  if (!galSlug.value.length) return 'Slug is required'
  if (/\s/.test(galSlug.value)) return 'Slugs cannot contain spaces'
  if (!/^[a-z0-9-]+$/.test(galSlug.value)) return 'Use lowercase letters, numbers, and hyphens only'
  return ''
})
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
const galDeployTarget = ref('prod')
const galStrict = ref(true)
const galSliderValue = ref(65)
const galRange = ref<[number, number]>([25, 75])
const galMiniTab = ref('overview')
const galModalOpen = ref(false)
const galSelectedRows = ref<string[]>(['prod'])
const galOtp = ref('482')
const galSecret = ref('ayu_live_98f2a1')
const galPopWidth = ref('1280px')
const galAlign = ref('left')
const galFormat = ref<string[]>(['bold'])
const galToastArchived = ref(true)
const galSpinnerLoading = ref(true)

// Card variations. Each demo's settings drive its code snippet and the control in its GalleryCardHead:
// one variation renders as an inline toggle, several collapse into a popover.
// Tones aren't variations here; cards show them side by side.
function choices<const V extends string>(...values: V[]) {
  return values.map((value) => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1) }))
}

type ButtonSettings = { variant: AyuButtonVariant; size: AyuButtonSize }
const galButton = ref<ButtonSettings>({ variant: 'soft', size: 'sm' })
const buttonVariations: GalleryVariation<ButtonSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('primary', 'secondary', 'soft', 'ghost', 'destructive') },
  { key: 'size', label: 'Size', options: choices('sm', 'md', 'lg') },
]

type IconButtonSettings = { variant: AyuIconButtonVariant; size: AyuIconButtonSize; radius: 'theme' | 'full' }
const galIconButton = ref<IconButtonSettings>({ variant: 'soft', size: 'md', radius: 'theme' })
const iconButtonVariations: GalleryVariation<IconButtonSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('solid', 'soft', 'surface', 'outline', 'ghost', 'destructive') },
  { key: 'size', label: 'Size', options: choices('sm', 'md', 'lg') },
  { key: 'radius', label: 'Radius', options: choices('theme', 'full') },
]

type BadgeSettings = { variant: AyuBadgeVariant }
const galBadge = ref<BadgeSettings>({ variant: 'soft' })
const badgeVariations: GalleryVariation<BadgeSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('solid', 'soft', 'surface', 'outline') },
]

type BlockquoteSettings = { variant: AyuBlockquoteVariant; size: AyuBlockquoteSize }
const galBlockquote = ref<BlockquoteSettings>({ variant: 'soft', size: 'md' })
const blockquoteVariations: GalleryVariation<BlockquoteSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('soft', 'surface', 'line') },
  { key: 'size', label: 'Size', options: choices('sm', 'md', 'lg') },
]

type CalloutSettings = { variant: AyuCalloutVariant }
const galCallout = ref<CalloutSettings>({ variant: 'soft' })
const calloutVariations: GalleryVariation<CalloutSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('soft', 'surface', 'outline') },
]

type InputSettings = { variant: AyuInputVariant }
const galInput = ref<InputSettings>({ variant: 'surface' })
const inputVariations: GalleryVariation<InputSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('surface', 'soft') },
]

type SelectSettings = { mode: 'custom' | 'native' }
const galSelect = ref<SelectSettings>({ mode: 'custom' })
const selectVariations: GalleryVariation<SelectSettings>[] = [
  { key: 'mode', label: 'Mode', options: choices('custom', 'native') },
]

type CheckboxSettings = { variant: AyuCheckboxVariant }
const galCheckbox = ref<CheckboxSettings>({ variant: 'soft' })
const checkboxVariations: GalleryVariation<CheckboxSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('soft', 'surface') },
]

type RadioSettings = { variant: AyuRadioVariant }
const galRadio = ref<RadioSettings>({ variant: 'soft' })
const radioVariations: GalleryVariation<RadioSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('soft', 'surface') },
]

type SliderSettings = { variant: AyuSliderVariant }
const galSlider = ref<SliderSettings>({ variant: 'soft' })
const sliderVariations: GalleryVariation<SliderSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('soft', 'surface') },
]

type OverlaySettings = { dialog: 'modal' | 'alert' | 'drawer'; tooltip: 'top' | 'bottom' }
const galOverlay = ref<OverlaySettings>({ dialog: 'modal', tooltip: 'top' })
const overlayVariations: GalleryVariation<OverlaySettings>[] = [
  { key: 'dialog', label: 'Dialog variant', options: choices('modal', 'alert', 'drawer') },
  { key: 'tooltip', label: 'Tooltip placement', options: choices('top', 'bottom') },
]

type CardSettings = { variant: 'elevated' | 'panel' | 'interactive' }
const galCard = ref<CardSettings>({ variant: 'interactive' })
const cardVariations: GalleryVariation<CardSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('elevated', 'panel', 'interactive') },
]

type AvatarSettings = { size: 'sm' | 'md' | 'lg' }
const galAvatar = ref<AvatarSettings>({ size: 'md' })
const avatarVariations: GalleryVariation<AvatarSettings>[] = [
  { key: 'size', label: 'Size', options: choices('sm', 'md', 'lg') },
]

type AccordionSettings = { type: 'single' | 'multiple' }
const galAccordion = ref<AccordionSettings>({ type: 'single' })
const accordionVariations: GalleryVariation<AccordionSettings>[] = [
  { key: 'type', label: 'Type', options: choices('single', 'multiple') },
]

type AspectSettings = { ratio: AspectRatioKey }
const galAspect = ref<AspectSettings>({ ratio: '16:9' })
const aspectVariations: GalleryVariation<AspectSettings>[] = [
  { key: 'ratio', label: 'Ratio', options: choices('16:9', '4:3', '1:1', '21:9', '3:4') },
]

type TableSettings = { variant: 'surface' | 'ghost'; rows: 'selectable' | 'standard' | 'striped' }
const galTable = ref<TableSettings>({ variant: 'surface', rows: 'selectable' })
const tableVariations: GalleryVariation<TableSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('surface', 'ghost') },
  { key: 'rows', label: 'Rows', options: choices('selectable', 'standard', 'striped') },
]

type ProgressSettings = { mode: 'determinate' | 'indeterminate' }
const galProgress = ref<ProgressSettings>({ mode: 'determinate' })
const progressVariations: GalleryVariation<ProgressSettings>[] = [
  { key: 'mode', label: 'Mode', options: choices('determinate', 'indeterminate') },
]

type SkeletonSettings = { state: 'loading' | 'loaded' }
const galSkeleton = ref<SkeletonSettings>({ state: 'loading' })
const skeletonVariations: GalleryVariation<SkeletonSettings>[] = [
  { key: 'state', label: 'State', options: choices('loading', 'loaded') },
]

type ScrollSettings = { orientation: AyuScrollOrientation }
const galScroll = ref<ScrollSettings>({ orientation: 'vertical' })
const scrollVariations: GalleryVariation<ScrollSettings>[] = [
  { key: 'orientation', label: 'Orientation', options: choices('vertical', 'horizontal', 'both') },
]

type SeparatorSettings = { orientation: 'horizontal' | 'vertical' }
const galSeparator = ref<SeparatorSettings>({ orientation: 'horizontal' })
const separatorVariations: GalleryVariation<SeparatorSettings>[] = [
  { key: 'orientation', label: 'Orientation', options: choices('horizontal', 'vertical') },
]

type ToastSettings = { variant: ToastVariant }
const galToast = ref<ToastSettings>({ variant: 'info' })
const toastVariations: GalleryVariation<ToastSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('info', 'success', 'warning', 'error') },
]

type ToggleSettings = { variant: AyuToggleVariant; size: 'sm' | 'md' }
const galToggle = ref<ToggleSettings>({ variant: 'soft', size: 'md' })
const toggleVariations: GalleryVariation<ToggleSettings>[] = [
  { key: 'variant', label: 'Variant', options: choices('soft', 'solid', 'surface', 'ghost') },
  { key: 'size', label: 'Size', options: choices('sm', 'md') },
]

type DataListSettings = { orientation: AyuDataListOrientation; size: '1' | '2' | '3' }
const galDataList = ref<DataListSettings>({ orientation: 'horizontal', size: '2' })
const dataListVariations: GalleryVariation<DataListSettings>[] = [
  { key: 'orientation', label: 'Orientation', options: choices('horizontal', 'vertical') },
  { key: 'size', label: 'Size', options: choices('1', '2', '3') },
]

type KbdSettings = { size: 'sm' | 'md' }
const galKbd = ref<KbdSettings>({ size: 'sm' })
const kbdVariations: GalleryVariation<KbdSettings>[] = [
  { key: 'size', label: 'Size', options: choices('sm', 'md') },
]

const aspectRatioOptions = [
  { value: '16:9', label: '16:9', ratio: 16 / 9, caption: 'Widescreen' },
  { value: '4:3', label: '4:3', ratio: 4 / 3, caption: 'Classic' },
  { value: '1:1', label: '1:1', ratio: 1, caption: 'Square' },
  { value: '21:9', label: '21:9', ratio: 21 / 9, caption: 'Ultrawide' },
  { value: '3:4', label: '3:4', ratio: 3 / 4, caption: 'Portrait' },
] as const

const activeAspectRatio = computed(
  () => aspectRatioOptions.find((r) => r.value === galAspect.value.ratio) ?? aspectRatioOptions[0]
)

const galIconActions = [
  { icon: 'sparkles', label: 'Generate' },
  { icon: 'search', label: 'Search' },
  { icon: 'copy', label: 'Copy token' },
  { icon: 'edit', label: 'Edit item' },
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

// Navigation, chrome & responsive layout demos
const floatingStyleVariation = {
  key: 'style' as const,
  label: 'Style',
  options: [
    { value: 'docked', label: 'Docked' },
    { value: 'floating', label: 'Floating' },
  ],
}

const galBottomActive = ref('home')
const galBottomNav = ref({ style: 'docked' })
const bottomNavVariations: GalleryVariation<typeof galBottomNav.value>[] = [
  floatingStyleVariation,
]
const galBottomItems = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'explore', label: 'Explore', icon: 'compass' },
  { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 3 },
  { id: 'profile', label: 'Profile', icon: 'user' },
]

const galDesktopFile = ref('index')
const galDesktopExplorer = [
  { id: 'src', label: 'Files', items: [{ id: 'index', label: 'index.vue', icon: 'code' }] },
]

const galHamburgerOpen = ref(false)
const galHamburger = ref({ side: 'left', style: 'docked' })
const hamburgerVariations: GalleryVariation<typeof galHamburger.value>[] = [
  {
    key: 'side',
    label: 'Side',
    options: [
      { value: 'left', label: 'Left' },
      { value: 'right', label: 'Right' },
    ],
  },
  floatingStyleVariation,
]

const galHeader = ref({ variant: 'surface', density: 'compact', style: 'docked' })
const headerVariations: GalleryVariation<typeof galHeader.value>[] = [
  {
    key: 'variant',
    label: 'Variant',
    options: [
      { value: 'surface', label: 'Surface' },
      { value: 'elevated', label: 'Elevated' },
      { value: 'transparent', label: 'Transparent' },
    ],
  },
  {
    key: 'density',
    label: 'Density',
    options: [
      { value: 'compact', label: 'Compact' },
      { value: 'default', label: 'Default' },
      { value: 'comfortable', label: 'Comfortable' },
    ],
  },
  floatingStyleVariation,
]

const galSidebarActive = ref('overview')
const galSidebarMini = [
  {
    id: 'ws',
    items: [
      { id: 'overview', label: 'Home', icon: 'home' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
]
const galSidebarSections = [
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: 'home' },
      { id: 'projects', label: 'Projects', icon: 'folder', badge: 4 },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
]
const galSidebarNav = ref({ collapsed: 'false', style: 'docked' })
const sidebarNavVariations: GalleryVariation<typeof galSidebarNav.value>[] = [
  {
    key: 'collapsed',
    label: 'Mode',
    options: [
      { value: 'false', label: 'Expanded' },
      { value: 'true', label: 'Icon Rail' },
    ],
  },
  floatingStyleVariation,
]

const galSiteLayout = ref({ maxWidth: 'default' })
const siteLayoutVariations: GalleryVariation<typeof galSiteLayout.value>[] = [
  {
    key: 'maxWidth',
    label: 'Max Width',
    options: [
      { value: 'narrow', label: 'Narrow' },
      { value: 'default', label: 'Default' },
      { value: 'full', label: 'Full' },
    ],
  },
]

const galBentoLayout = ref({ preset: 'featured', style: 'docked' })
const bentoLayoutVariations: GalleryVariation<typeof galBentoLayout.value>[] = [
  {
    key: 'preset',
    label: 'Preset',
    options: [
      { value: 'featured', label: 'Featured' },
      { value: 'balanced', label: 'Balanced' },
      { value: 'asymmetric', label: 'Asymmetric' },
      { value: 'dashboard', label: 'Dashboard' },
    ],
  },
  floatingStyleVariation,
]

const galSplitLayout = ref({ ratio: '1:2' })
const splitLayoutVariations: GalleryVariation<typeof galSplitLayout.value>[] = [
  {
    key: 'ratio',
    label: 'Ratio',
    options: [
      { value: '1:2', label: '1:2' },
      { value: '1:1', label: '1:1' },
      { value: '2:1', label: '2:1' },
    ],
  },
]

const galStatusBar = ref({ variant: 'surface', style: 'docked' })
const statusBarVariations: GalleryVariation<typeof galStatusBar.value>[] = [
  {
    key: 'variant',
    label: 'Variant',
    options: [
      { value: 'surface', label: 'Surface' },
      { value: 'subtle', label: 'Subtle' },
      { value: 'accent', label: 'Accent' },
    ],
  },
  floatingStyleVariation,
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
      <!-- Accordion -->
      <GalleryCard
        v-if="isVisible('accordion')"
        v-model="galAccordion"
        title="Accordion"
        :variations="accordionVariations"
        :code="gallerySnippets.accordion(galAccordion)"
      >
        <!-- Keyed so switching type resets which panels are open -->
        <AyuAccordion
          :key="galAccordion.type"
          :type="galAccordion.type"
          :default-open="['a11y']"
          :items="[
            { id: 'a11y', title: 'Is it accessible?', content: 'Yes. WAI-ARIA pattern with ArrowUp / ArrowDown navigation.' },
            { id: 'tokens', title: 'Multi-mode tokens?', content: 'Adapts cleanly across Light, Mirage, and Dark.' },
          ]"
        />
      </GalleryCard>

      <!-- Alert -->
      <GalleryCard
        v-if="isVisible('alert')"
        title="Alert"
        :code="gallerySnippets.alert()"
      >
        <div class="stack-xs">
          <AyuAlert tone="info">Settings saved to workspace.</AyuAlert>
          <AyuAlert tone="warning">API token expires in 3 days.</AyuAlert>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Inline semantic feedback banners.
        </AyuText>
      </GalleryCard>

      <!-- Aspect Ratio -->
      <GalleryCard
        v-if="isVisible('aspect-ratio')"
        v-model="galAspect"
        title="Aspect Ratio"
        :variations="aspectVariations"
        :code="gallerySnippets.aspectRatio(galAspect)"
      >
        <div
          class="gal-ratio-frame"
          :class="{
            'gal-ratio-frame--portrait': galAspect.ratio === '3:4',
            'gal-ratio-frame--square': galAspect.ratio === '1:1',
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
      </GalleryCard>

      <!-- Avatar -->
      <GalleryCard
        v-if="isVisible('avatar')"
        v-model="galAvatar"
        title="Avatar"
        :variations="avatarVariations"
        :code="gallerySnippets.avatar(galAvatar)"
      >
        <div class="stack-sm">
          <div class="wrap-sm">
            <AyuAvatar name="Emmeline Labrie" tone="primary" :size="galAvatar.size" />
            <AyuAvatar name="Zac Wight" tone="secondary" :size="galAvatar.size" />
            <AyuAvatar
              name="Alex Kim"
              tone="neutral"
              :size="galAvatar.size"
              editable
              @edit="push({ title: 'Avatar picker opened', variant: 'info' })"
            />
          </div>
          <div class="gal-avatar-group-row">
            <AyuAvatarGroup :items="galAvatarTeam" :max="4" :size="galAvatar.size" />
            <AyuText variant="code-sm" tone="muted">6 members · max 4</AyuText>
          </div>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Deterministic initials, editable badges, and stacked team groups.
        </AyuText>
      </GalleryCard>

      <!-- Badge -->
      <GalleryCard
        v-if="isVisible('badge')"
        v-model="galBadge"
        title="Badge"
        :variations="badgeVariations"
        :code="gallerySnippets.badge(galBadge)"
      >
        <div class="wrap-sm">
          <AyuBadge
            v-for="badgeTone in (['primary', 'success', 'warning', 'error', 'info', 'neutral'] as const)"
            :key="badgeTone"
            :tone="badgeTone"
            :variant="galBadge.variant"
          >
            {{ badgeTone }}
          </AyuBadge>
        </div>
        <div class="wrap-sm">
          <AyuBadge tone="primary" :variant="galBadge.variant" pill>12</AyuBadge>
          <AyuBadge tone="info" :variant="galBadge.variant" mono>v2.4.0</AyuBadge>
          <AyuBadge tone="success" :variant="galBadge.variant" dot>Online</AyuBadge>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Six semantic tones per variant. Corners follow the theme radius; <code>pill</code> forces a capsule.
        </AyuText>
      </GalleryCard>

      <!-- Bento Layout -->
      <GalleryCard
        v-if="isVisible('bento-layout')"
        v-model="galBentoLayout"
        title="Bento Layout"
        :variations="bentoLayoutVariations"
        :code="gallerySnippets.bentoLayout(galBentoLayout)"
      >
        <div class="gal-layout-frame">
          <AyuBentoLayout
            :preset="(galBentoLayout.preset as 'featured' | 'balanced' | 'asymmetric' | 'dashboard')"
            gap="sm"
            max-width="full"
            :sticky-header="false"
            :floating="galBentoLayout.style === 'floating'"
            show-bottom-nav="never"
            min-height="150px"
          >
            <template #hero>
              <AyuText variant="label-lg" tone="strong">Hero</AyuText>
            </template>
            <template #secondary>
              <AyuText variant="label-sm" tone="strong">Metrics</AyuText>
            </template>
            <template #accent>
              <AyuText variant="label-sm" tone="accent">99.9%</AyuText>
            </template>
            <template #side>
              <AyuText variant="label-sm" tone="muted">Rail</AyuText>
            </template>
            <template #wide>
              <AyuText variant="body-sm" tone="muted">Wide summary tile</AyuText>
            </template>
          </AyuBentoLayout>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Modular bento-box tile grid with four responsive presets and floating card support.
        </AyuText>
      </GalleryCard>

      <!-- Blockquote -->
      <GalleryCard
        v-if="isVisible('blockquote')"
        v-model="galBlockquote"
        title="Blockquote"
        :variations="blockquoteVariations"
        :code="gallerySnippets.blockquote(galBlockquote)"
      >
        <div class="stack-sm">
          <AyuBlockquote :variant="galBlockquote.variant" :size="galBlockquote.size" tone="primary">
            Perfect design is achieved when there is nothing left to take away.
          </AyuBlockquote>
          <AyuBlockquote
            :variant="galBlockquote.variant"
            :size="galBlockquote.size"
            tone="neutral"
            cite="https://ayuradix.dev"
            citation="Ayu Radix Notes"
          >
            Semantic tokens keep Light, Mirage, and Dark aligned from a single source.
          </AyuBlockquote>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Semantic quotation with optional attribution, source URL, and seven tones.
        </AyuText>
      </GalleryCard>

      <!-- Bottom Nav -->
      <GalleryCard
        v-if="isVisible('bottom-nav')"
        v-model="galBottomNav"
        title="Bottom Nav"
        :variations="bottomNavVariations"
        :code="gallerySnippets.bottomNav(galBottomNav)"
      >
        <div class="gal-layout-frame">
          <AyuBottomNav
            v-model="galBottomActive"
            :items="galBottomItems"
            :sticky="false"
            :floating="galBottomNav.style === 'floating'"
          />
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Touch-friendly mobile bottom navigation bar with active indicator and badges.
        </AyuText>
      </GalleryCard>

      <!-- Button -->
      <GalleryCard
        v-if="isVisible('button')"
        v-model="galButton"
        title="Button"
        :variations="buttonVariations"
        :code="gallerySnippets.button(galButton)"
      >
        <div class="wrap-sm">
          <AyuButton v-bind="galButton">Deploy</AyuButton>
          <AyuButton v-bind="galButton" disabled>Disabled</AyuButton>
          <AyuButton v-bind="galButton" loading>Saving</AyuButton>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Action triggers with 160ms hover &amp; active scale.
        </AyuText>
      </GalleryCard>

      <!-- Callout -->
      <GalleryCard
        v-if="isVisible('callout')"
        v-model="galCallout"
        title="Callout"
        :variations="calloutVariations"
        :code="gallerySnippets.callout(galCallout)"
      >
        <div class="stack-xs">
          <AyuCallout tone="info" :variant="galCallout.variant" size="sm">
            Synced across Light, Mirage &amp; Dark palettes.
          </AyuCallout>
          <AyuCallout tone="success" :variant="galCallout.variant" size="sm">
            All tokens pass WCAG AA contrast.
          </AyuCallout>
          <AyuCallout tone="warning" :variant="galCallout.variant" size="sm">
            Token rotation recommended in 3 days.
          </AyuCallout>
          <AyuCallout tone="error" :variant="galCallout.variant" size="sm">
            Registry webhook failed to verify.
          </AyuCallout>
        </div>
      </GalleryCard>

      <!-- Card -->
      <GalleryCard
        v-if="isVisible('card')"
        v-model="galCard"
        title="Card"
        :variations="cardVariations"
        :code="gallerySnippets.card(galCard)"
      >
        <AyuCard
          :variant="galCard.variant"
          padding="sm"
          @activate="push({ title: 'Design Tokens opened', variant: 'info' })"
        >
          <div class="row-between">
            <div class="stack-2xs">
              <AyuText variant="label-md" tone="strong">Design Tokens</AyuText>
              <AyuText variant="body-sm" tone="muted">Updated 2m ago</AyuText>
            </div>
            <AyuIcon v-if="galCard.variant === 'interactive'" name="arrowRight" size="md" />
          </div>
        </AyuCard>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Surface containers; interactive cards act as a single button.
        </AyuText>
      </GalleryCard>

      <!-- Checkbox -->
      <GalleryCard
        v-if="isVisible('checkbox')"
        v-model="galCheckbox"
        title="Checkbox"
        :variations="checkboxVariations"
        :code="gallerySnippets.checkbox(galCheckbox)"
      >
        <div class="stack-xs">
          <AyuCheckbox
            :model-value="galAllNotifs"
            :indeterminate="galSomeNotifs"
            :variant="galCheckbox.variant"
            label="All notifications (tri-state)"
            @update:model-value="toggleAllNotifs"
          />
          <div class="gal-indent">
            <AyuCheckbox
              v-for="notif in galNotifs"
              :key="notif.id"
              v-model="notif.on"
              :variant="galCheckbox.variant"
              :label="notif.label"
            />
          </div>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Multi-select boolean controls preserving distinct radius.
        </AyuText>
      </GalleryCard>

      <!-- Collapsible -->
      <GalleryCard
        v-if="isVisible('collapsible')"
        title="Collapsible"
        :code="gallerySnippets.collapsible()"
      >
        <AyuCollapsible title="@ayu-theme starred 3 repos">
          <div class="gal-repo-pill ayu-text-code-sm">ayu-radix/primitives</div>
          <div class="gal-repo-pill ayu-text-code-sm">ayu-radix/nuxt</div>
          <div class="gal-repo-pill ayu-text-code-sm">ayu-theme/colors</div>
        </AyuCollapsible>
      </GalleryCard>

      <!-- Context Menu -->
      <GalleryCard
        v-if="isVisible('context-menu')"
        title="Context Menu"
        :code="gallerySnippets.contextMenu()"
      >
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
      </GalleryCard>

      <!-- Data List -->
      <GalleryCard
        v-if="isVisible('datalist')"
        v-model="galDataList"
        title="Data List"
        :variations="dataListVariations"
        :code="gallerySnippets.dataList(galDataList)"
      >
        <AyuDataList
          :items="galDataListItems"
          :orientation="galDataList.orientation"
          :size="galDataList.size"
        />
      </GalleryCard>

      <!-- Desktop Layout -->
      <GalleryCard
        v-if="isVisible('desktop-layout')"
        title="Desktop Layout"
        :code="gallerySnippets.desktopLayout()"
      >
        <div class="gal-layout-frame">
          <AyuDesktopLayout framed contained min-height="176px">
            <template #menubar="{ isMobile, toggleSidebar }">
              <div class="gal-layout-menubar">
                <AyuIconButton
                  v-if="isMobile"
                  variant="ghost"
                  size="sm"
                  aria-label="Toggle explorer sidebar"
                  @click="toggleSidebar"
                >
                  <AyuIcon name="menu" size="sm" />
                </AyuIconButton>
                <AyuText variant="label-sm" tone="strong">Studio</AyuText>
              </div>
            </template>
            <template #sidebar>
              <AyuSidebarNav v-model="galDesktopFile" :sections="galDesktopExplorer" density="compact" />
            </template>
            <AyuText variant="body-sm" tone="muted">Workspace editor area</AyuText>
            <template #status-bar>
              <AyuStatusBar variant="accent">
                <template #left>main · UTF-8</template>
                <template #right>Ln 1, Col 1</template>
              </AyuStatusBar>
            </template>
          </AyuDesktopLayout>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          IDE-style desktop app shell with menubar, toolbar, sidebar, inspector, panel, and status bar slots.
        </AyuText>
      </GalleryCard>

      <!-- Dropdown Menu -->
      <GalleryCard
        v-if="isVisible('dropdown')"
        title="Dropdown Menu"
        :code="gallerySnippets.dropdown()"
      >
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
      </GalleryCard>

      <!-- Hamburger Menu -->
      <GalleryCard
        v-if="isVisible('hamburger-menu')"
        v-model="galHamburger"
        title="Hamburger Menu"
        :variations="hamburgerVariations"
        :code="gallerySnippets.hamburgerMenu(galHamburger)"
      >
        <div class="wrap-sm">
          <AyuHamburgerMenu
            v-model="galHamburgerOpen"
            :side="(galHamburger.side as 'left' | 'right')"
            :floating="galHamburger.style === 'floating'"
            title="Navigation"
          >
            <AyuSidebarNav
              v-model="galSidebarActive"
              :sections="galSidebarMini"
              @select="galHamburgerOpen = false"
            />
          </AyuHamburgerMenu>
          <AyuText variant="body-sm" tone="muted">Click to open the slide-over drawer.</AyuText>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Accessible mobile navigation drawer with Escape &amp; backdrop dismiss.
        </AyuText>
      </GalleryCard>

      <!-- Header -->
      <GalleryCard
        v-if="isVisible('header')"
        v-model="galHeader"
        title="Header"
        :variations="headerVariations"
        :code="gallerySnippets.header(galHeader)"
      >
        <div class="gal-layout-frame">
          <AyuHeader
            :variant="(galHeader.variant as 'surface' | 'elevated' | 'transparent')"
            :density="(galHeader.density as 'compact' | 'default' | 'comfortable')"
            :floating="galHeader.style === 'floating'"
            bordered
          >
            <template #brand>
              <AyuText variant="label-lg" tone="strong">Acme</AyuText>
            </template>
            <AyuText variant="body-sm" tone="muted">Docs</AyuText>
            <template #actions>
              <AyuButton variant="primary" size="sm">Sign in</AyuButton>
            </template>
          </AyuHeader>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Sticky-capable top bar chrome with leading, brand, default, and actions slots.
        </AyuText>
      </GalleryCard>

      <!-- Hover Card -->
      <GalleryCard
        v-if="isVisible('hover-card')"
        title="Hover Card"
        :code="gallerySnippets.hoverCard()"
      >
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
      </GalleryCard>

      <!-- Icon Button -->
      <GalleryCard
        v-if="isVisible('icon-button')"
        v-model="galIconButton"
        title="Icon Button"
        :variations="iconButtonVariations"
        :code="gallerySnippets.iconButton(galIconButton)"
      >
        <div class="wrap-sm">
          <AyuIconButton
            v-for="action in galIconActions"
            :key="action.icon"
            :variant="galIconButton.variant"
            :size="galIconButton.size"
            :radius="galIconButton.radius === 'full' ? 'full' : undefined"
            :aria-label="action.label"
            @click="push({ title: action.label, variant: 'info' })"
          >
            <AyuIcon :name="action.icon" :size="galIconButton.size" />
          </AyuIconButton>
          <AyuIconButton
            :variant="galIconButton.variant"
            :size="galIconButton.size"
            :radius="galIconButton.radius === 'full' ? 'full' : undefined"
            aria-label="Disabled action"
            disabled
          >
            <AyuIcon name="layers" :size="galIconButton.size" />
          </AyuIconButton>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Dedicated square &amp; circular icon triggers across sm, md, and lg scales.
        </AyuText>
      </GalleryCard>

      <!-- Input Field -->
      <GalleryCard
        v-if="isVisible('input')"
        v-model="galInput"
        title="Input Field"
        :variations="inputVariations"
        :code="gallerySnippets.input(galInput)"
      >
        <div class="stack-xs">
          <AyuInput
            v-model="galEmail"
            :variant="galInput.variant"
            size="sm"
            type="email"
            icon="mail"
            placeholder="team@ayuradix.dev"
            aria-label="Workspace email"
          />
          <AyuInput
            v-model="galSlug"
            :variant="galInput.variant"
            size="sm"
            mono
            label="Slug (type a space to see the error)"
            :error="galSlugError"
            helper-text="Valid lowercase slug"
          />
          <AyuInput
            model-value="Disabled value"
            :variant="galInput.variant"
            size="sm"
            disabled
            aria-label="Disabled state input"
          />
        </div>
      </GalleryCard>

      <!-- Kbd & Code -->
      <GalleryCard
        v-if="isVisible('kbd')"
        v-model="galKbd"
        title="Kbd &amp; Code"
        :variations="kbdVariations"
        :code="gallerySnippets.kbd(galKbd)"
      >
        <div class="stack-sm">
          <div class="wrap-sm">
            <AyuKbd :size="galKbd.size">⌘</AyuKbd>
            <AyuKbd :size="galKbd.size">Shift</AyuKbd>
            <AyuKbd :size="galKbd.size">P</AyuKbd>
            <AyuSeparator orientation="vertical" />
            <AyuKbd :size="galKbd.size">⌘</AyuKbd>
            <AyuKbd :size="galKbd.size">K</AyuKbd>
          </div>
          <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
            Run <AyuCode :size="galKbd.size">pnpm dev</AyuCode> to start the web playground.
          </AyuText>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Keyboard shortcut keycaps &amp; inline Fira Code snippets.
        </AyuText>
      </GalleryCard>

      <!-- Menubar -->
      <GalleryCard
        v-if="isVisible('menubar')"
        title="Menubar"
        :code="gallerySnippets.menubar()"
      >
        <AyuMenubar
          :menus="galMenubar"
          @select="(m, i) => push({ title: `${m} → ${i}`, variant: 'info' })"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Desktop-style application menu strip for web apps.
        </AyuText>
      </GalleryCard>

      <!-- Modal & Tooltip -->
      <GalleryCard
        v-if="isVisible('modal')"
        v-model="galOverlay"
        title="Modal &amp; Tooltip"
        :variations="overlayVariations"
        :code="gallerySnippets.overlay(galOverlay)"
      >
        <div class="wrap-sm">
          <AyuButton size="sm" variant="primary" @click="galModalOpen = true">Open Dialog</AyuButton>
          <AyuTooltip content="Quick semantic hint" :placement="galOverlay.tooltip">
            <AyuButton size="sm" variant="secondary">Tooltip</AyuButton>
          </AyuTooltip>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Accessible modal dialog with focus restoration and high-contrast tips.
        </AyuText>
      </GalleryCard>

      <!-- Navigation Menu -->
      <GalleryCard
        v-if="isVisible('nav-menu')"
        title="Navigation Menu"
        :code="gallerySnippets.navMenu()"
      >
        <AyuNavigationMenu
          :items="galNavItems"
          @navigate="(id) => push({ title: `Navigated to ${id}`, variant: 'info' })"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Site navigation with expandable content panels.
        </AyuText>
      </GalleryCard>

      <!-- OTP Field -->
      <GalleryCard
        v-if="isVisible('otp')"
        title="OTP Field"
        :code="gallerySnippets.otp()"
      >
        <AyuOtpField
          v-model="galOtp"
          @complete="(code) => push({ title: `OTP verified: ${code}`, variant: 'success' })"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Auto-advances on entry and supports pasting 6 digits.
        </AyuText>
      </GalleryCard>

      <!-- Password Field -->
      <GalleryCard
        v-if="isVisible('password')"
        title="Password Field"
        :code="gallerySnippets.password()"
      >
        <AyuPasswordField v-model="galSecret" aria-label="API Secret" />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Accessible visibility toggle with Fira Code masking.
        </AyuText>
      </GalleryCard>

      <!-- Popover -->
      <GalleryCard
        v-if="isVisible('popover')"
        title="Popover"
        :code="gallerySnippets.popover()"
      >
        <div>
          <AyuPopover label="Dimensions" icon="tune" title="Container Width">
            <AyuInput v-model="galPopWidth" label="Max Width" mono />
          </AyuPopover>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Floating panel supporting interactive form controls.
        </AyuText>
      </GalleryCard>

      <!-- Progress -->
      <GalleryCard
        v-if="isVisible('progress')"
        v-model="galProgress"
        title="Progress"
        :variations="progressVariations"
        :code="gallerySnippets.progress(galProgress)"
      >
        <AyuProgress
          :indeterminate="galProgress.mode === 'indeterminate'"
          :value="68"
          label="Syncing tokens"
          show-value
        />
      </GalleryCard>

      <!-- Radio -->
      <GalleryCard
        v-if="isVisible('radio')"
        v-model="galRadio"
        title="Radio"
        :variations="radioVariations"
        :code="gallerySnippets.radio(galRadio)"
      >
        <AyuRadioGroup
          v-model="galDeployTarget"
          legend="Deploy target"
          :variant="galRadio.variant"
          :options="[
            { value: 'prod', label: 'Production', description: 'Zero-downtime rollout' },
            { value: 'staging', label: 'Staging', description: 'Preview environment' },
            { value: 'canary', label: 'Canary (10%)', description: 'Gradual traffic split' },
          ]"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Mutually exclusive choice group with roving focus.
        </AyuText>
      </GalleryCard>

      <!-- Scroll Area -->
      <GalleryCard
        v-if="isVisible('scroll-area')"
        v-model="galScroll"
        title="Scroll Area"
        :variations="scrollVariations"
        :code="gallerySnippets.scrollArea(galScroll)"
      >
        <AyuScrollArea :orientation="galScroll.orientation" max-height="128px" type="always">
          <div v-if="galScroll.orientation === 'vertical'" class="gal-scroll-list">
            <div class="gal-scroll-row ayu-text-label-md ayu-strong">Release Tags</div>
            <div class="gal-scroll-row ayu-text-code-sm">v2.0.0 — Translucent Glass &amp; Icons</div>
            <div class="gal-scroll-row ayu-text-code-sm">v1.4.0 — Ayu Mirage</div>
            <div class="gal-scroll-row ayu-text-code-sm">v1.3.2 — Radix Primitives</div>
            <div class="gal-scroll-row ayu-text-code-sm">v1.3.1 — Token Contrast</div>
            <div class="gal-scroll-row ayu-text-code-sm">v1.3.0 — Motion Guide</div>
          </div>

          <div v-else-if="galScroll.orientation === 'horizontal'" class="gal-scroll-horiz">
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
      </GalleryCard>

      <!-- Select -->
      <GalleryCard
        v-if="isVisible('select')"
        v-model="galSelect"
        title="Select"
        :variations="selectVariations"
        :code="gallerySnippets.select(galSelect)"
      >
        <AyuSelect
          v-model="galRegion"
          :mode="galSelect.mode"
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
      </GalleryCard>

      <!-- Separator -->
      <GalleryCard
        v-if="isVisible('separator')"
        v-model="galSeparator"
        title="Separator"
        :variations="separatorVariations"
        :code="gallerySnippets.separator(galSeparator)"
      >
        <div v-if="galSeparator.orientation === 'horizontal'" class="stack-xs">
          <AyuText variant="label-md" tone="strong">Ayu Radix</AyuText>
          <AyuSeparator orientation="horizontal" />
          <AyuText variant="body-sm">Tri-mode design system</AyuText>
        </div>
        <div v-else class="wrap-sm">
          <AyuText variant="body-sm">Docs</AyuText>
          <AyuSeparator orientation="vertical" />
          <AyuText variant="body-sm">Tokens</AyuText>
          <AyuSeparator orientation="vertical" />
          <AyuText variant="body-sm">Changelog</AyuText>
        </div>
      </GalleryCard>

      <!-- Sidebar Layout -->
      <GalleryCard
        v-if="isVisible('sidebar-layout')"
        title="Sidebar Layout"
        :code="gallerySnippets.sidebarLayout()"
      >
        <div class="gal-layout-frame">
          <AyuSidebarLayout sidebar-width="sm" contained min-height="168px">
            <template #header="{ isMobile, toggleSidebar }">
              <AyuHeader density="compact" bordered>
                <template #leading>
                  <AyuIconButton
                    v-if="isMobile"
                    variant="ghost"
                    size="sm"
                    aria-label="Toggle sidebar navigation"
                    @click="toggleSidebar"
                  >
                    <AyuIcon name="menu" size="sm" />
                  </AyuIconButton>
                </template>
                <template #brand>
                  <AyuText variant="label-md" tone="strong">App</AyuText>
                </template>
              </AyuHeader>
            </template>
            <template #sidebar>
              <AyuSidebarNav v-model="galSidebarActive" :sections="galSidebarMini" density="compact" />
            </template>
            <AyuText variant="body-sm" tone="muted">Main dashboard content</AyuText>
          </AyuSidebarLayout>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Persistent sidebar on desktop that folds into a drawer on narrow screens.
        </AyuText>
      </GalleryCard>

      <!-- Sidebar Nav -->
      <GalleryCard
        v-if="isVisible('sidebar-nav')"
        v-model="galSidebarNav"
        title="Sidebar Nav"
        :variations="sidebarNavVariations"
        :code="gallerySnippets.sidebarNav(galSidebarNav)"
      >
        <div class="gal-layout-frame gal-layout-pad">
          <AyuSidebarNav
            v-model="galSidebarActive"
            :sections="galSidebarSections"
            :collapsed="galSidebarNav.collapsed === 'true'"
            :floating="galSidebarNav.style === 'floating'"
            density="compact"
          />
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Grouped vertical navigation with non-color active indicator and icon rail mode.
        </AyuText>
      </GalleryCard>

      <!-- Site Layout -->
      <GalleryCard
        v-if="isVisible('site-layout')"
        v-model="galSiteLayout"
        title="Site Layout"
        :variations="siteLayoutVariations"
        :code="gallerySnippets.siteLayout(galSiteLayout)"
      >
        <div class="gal-layout-frame">
          <AyuSiteLayout :max-width="(galSiteLayout.maxWidth as 'narrow' | 'default' | 'full')" min-height="168px">
            <template #header>
              <AyuHeader density="compact" bordered>
                <template #brand>
                  <AyuText variant="label-md" tone="strong">Brand</AyuText>
                </template>
              </AyuHeader>
            </template>
            <template #hero>
              <AyuText variant="label-md" tone="strong">Hero Band</AyuText>
            </template>
            <AyuText variant="body-sm" tone="muted">Responsive site content</AyuText>
            <template #footer>
              <AyuText variant="body-sm" tone="muted">Footer</AyuText>
            </template>
          </AyuSiteLayout>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Website shell with header, hero, main, footer, and mobile bottom-nav slots.
        </AyuText>
      </GalleryCard>

      <!-- Skeleton -->
      <GalleryCard
        v-if="isVisible('skeleton')"
        v-model="galSkeleton"
        title="Skeleton"
        :variations="skeletonVariations"
        :code="gallerySnippets.skeleton(galSkeleton)"
      >
        <div class="gal-skeleton-profile">
          <AyuSkeleton :loading="galSkeleton.state === 'loading'" circle>
            <AyuAvatar name="Emmeline Labrie" tone="primary" size="md" />
          </AyuSkeleton>
          <div class="gal-skeleton-meta">
            <AyuSkeleton :loading="galSkeleton.state === 'loading'">
              <AyuText variant="label-md" tone="strong">Emmeline Labrie</AyuText>
            </AyuSkeleton>
            <AyuSkeleton :loading="galSkeleton.state === 'loading'">
              <AyuText variant="body-sm" tone="muted">emmeline@ayuradix.dev</AyuText>
            </AyuSkeleton>
          </div>
          <AyuSkeleton :loading="galSkeleton.state === 'loading'">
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
      </GalleryCard>

      <!-- Slider -->
      <GalleryCard
        v-if="isVisible('slider')"
        v-model="galSlider"
        title="Slider"
        :variations="sliderVariations"
        :code="gallerySnippets.slider(galSlider)"
      >
        <div class="stack-sm">
          <AyuSlider v-model="galSliderValue" label="Continuous" :variant="galSlider.variant" unit="%" />
          <AyuSlider v-model="galRange" label="Dual-thumb range" :variant="galSlider.variant" :step="5" unit="%" />
          <AyuSlider
            v-model="motionSpeed"
            label="Animation speed (whole site)"
            :variant="galSlider.variant"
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
      </GalleryCard>

      <!-- Spinner -->
      <GalleryCard
        v-if="isVisible('spinner')"
        title="Spinner"
        :code="gallerySnippets.spinner()"
      >
        <div class="stack-sm">
          <div class="gal-spinner-stage">
            <AyuSpinner />
          </div>
          <div class="gal-loader-demo">
            <AyuSwitch v-model="galSpinnerLoading" label="Loading" />
            <AyuButton variant="secondary" size="sm">
              <AyuSpinner :loading="galSpinnerLoading">Save changes</AyuSpinner>
            </AyuButton>
          </div>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Single rotating arc with layout-preserving button loading overlay.
        </AyuText>
      </GalleryCard>

      <!-- Split Layout -->
      <GalleryCard
        v-if="isVisible('split-layout')"
        v-model="galSplitLayout"
        title="Split Layout"
        :variations="splitLayoutVariations"
        :code="gallerySnippets.splitLayout(galSplitLayout)"
      >
        <div class="gal-layout-frame">
          <AyuSplitLayout :ratio="(galSplitLayout.ratio as '1:2' | '1:1' | '2:1')" divided min-height="112px">
            <template #primary>
              <AyuText variant="label-md" tone="strong">Primary</AyuText>
            </template>
            <template #secondary>
              <AyuText variant="body-sm" tone="muted">Secondary pane</AyuText>
            </template>
          </AyuSplitLayout>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Responsive two-pane split that stacks vertically on narrow containers.
        </AyuText>
      </GalleryCard>

      <!-- Status Bar -->
      <GalleryCard
        v-if="isVisible('status-bar')"
        v-model="galStatusBar"
        title="Status Bar"
        :variations="statusBarVariations"
        :code="gallerySnippets.statusBar(galStatusBar)"
      >
        <div class="gal-layout-frame">
          <AyuStatusBar
            :variant="(galStatusBar.variant as 'surface' | 'subtle' | 'accent')"
            :floating="galStatusBar.style === 'floating'"
            density="compact"
          >
            <template #left>main · Ready</template>
            <template #right>Ln 14, Col 8 · UTF-8</template>
          </AyuStatusBar>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Desktop application status strip with left, center, and right slots.
        </AyuText>
      </GalleryCard>

      <!-- Switch / Toggle -->
      <GalleryCard
        v-if="isVisible('switch')"
        title="Switch"
        :code="gallerySnippets.switch()"
      >
        <AyuSwitch v-model="galStrict" label="Enable strict mode" />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Immediate binary switch with 180ms thumb slide.
        </AyuText>
      </GalleryCard>

      <!-- Table -->
      <GalleryCard
        v-if="isVisible('table')"
        v-model="galTable"
        title="Table"
        :variations="tableVariations"
        :code="gallerySnippets.table(galTable)"
        class="gal-span-all"
      >
        <AyuTable
          v-model:selected-ids="galSelectedRows"
          :variant="galTable.variant"
          :selectable="galTable.rows === 'selectable'"
          :striped="galTable.rows === 'striped'"
          :interactive="galTable.rows !== 'selectable'"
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
            galTable.rows === 'selectable'
              ? `Click anywhere in a row to toggle selection. ${galSelectedRows.length} of ${galTableRows.length} selected.`
              : 'Clean non-selectable standard & zebra-striped tabular grids.'
          }}
        </AyuText>
      </GalleryCard>

      <!-- Tabs -->
      <GalleryCard
        v-if="isVisible('tabs')"
        title="Tabs"
        :code="gallerySnippets.tabs()"
      >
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
      </GalleryCard>

      <!-- Toast -->
      <GalleryCard
        v-if="isVisible('toast')"
        v-model="galToast"
        title="Toast"
        :variations="toastVariations"
        :code="gallerySnippets.toast(galToast)"
      >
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
              push({ title: 'Token restored', description: 'Restored to active palette.', variant: galToast.variant })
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
              push({ title: 'Live toast triggered', description: 'Rendered in AyuToastViewport.', variant: galToast.variant })
            "
          >
            Show Toast
          </AyuButton>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Transient notification with live viewport queue.
        </AyuText>
      </GalleryCard>

      <!-- Toggle Group -->
      <GalleryCard
        v-if="isVisible('toggle-group')"
        v-model="galToggle"
        title="Toggle Group"
        :variations="toggleVariations"
        :code="gallerySnippets.toggleGroup(galToggle)"
      >
        <AyuToggleGroup
          v-model="galAlign"
          :variant="galToggle.variant"
          :size="galToggle.size"
          aria-label="Text alignment"
          :options="[
            { value: 'left', label: 'Align left', icon: 'alignLeft', iconOnly: true },
            { value: 'center', label: 'Align center', icon: 'alignCenter', iconOnly: true },
            { value: 'right', label: 'Align right', icon: 'alignRight', iconOnly: true },
          ]"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Segmented single or multi-select toggle group with a sliding highlight.
        </AyuText>
      </GalleryCard>

      <!-- Toolbar -->
      <GalleryCard
        v-if="isVisible('toolbar')"
        title="Toolbar"
        :code="gallerySnippets.toolbar()"
      >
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
      </GalleryCard>
    </div>

    <!-- Gallery Dialog -->
    <AyuDialog
      v-model="galModalOpen"
      :variant="galOverlay.dialog"
      title="Ayu Radix Dialog"
      description="Accessible modal overlay built with pure semantic tokens."
    >
      <AyuText as="p" variant="body-md" class="no-m">
        {{ galOverlay.dialog === 'alert' ? 'Alerts need an explicit choice, so only the button dismisses them.' : 'Press Escape or click outside to dismiss.' }}
        Focus automatically returns to the Open Dialog button.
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
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
  align-items: stretch;
}

@media (min-width: 768px) {
  .gal-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .gal-span-all {
    /* Keeps a wide card's flip from swinging out past the page */
    --gal-perspective: 5000px;
    grid-column: 1 / -1;
  }
}

@media (min-width: 1120px) {
  .gal-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* Keep an open popover or menu above a neighboring card that is hovered (z-index 15 in AyuCard) */
.gal-card:has([aria-haspopup][aria-expanded='true']) {
  z-index: 16;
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

.gal-spinner-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  height: var(--space-9);
  padding: var(--space-2);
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

.gal-layout-frame {
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-panel);
  overflow: hidden;
  background-color: var(--bg-canvas);
}

.gal-layout-pad {
  padding: var(--space-2);
}

.gal-layout-menubar {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}
</style>
