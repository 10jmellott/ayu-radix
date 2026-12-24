/**
 * Copyable code for each card in ComponentGalleryPanel. Every snippet is a complete Vue file that
 * works in a project with the package installed, built from the card's current variations.
 * `tests/gallery-snippets.spec.ts` checks them against the real component props.
 */
type Settings<K extends string> = Record<K, string>

/** Wraps a template (and optional script) into a Vue file, indenting the template body. */
function sfc(template: string, script = '') {
  const body = template.trim().replace(/^(?=.)/gm, '  ')
  const setup = script ? `<script setup lang="ts">\n${script.trim()}\n</script>\n\n` : ''
  return `${setup}<template>\n${body}\n</template>`
}

const REF = `import { ref } from 'vue'`
const TOAST = `import { useToast } from '@10jmellott/ayu-radix/composables/useToast'`

export const gallerySnippets = {
  button: ({ variant, size }: Settings<'variant' | 'size'>) =>
    sfc(`
<AyuButton variant="${variant}" size="${size}">Deploy</AyuButton>
<AyuButton variant="${variant}" size="${size}" disabled>Disabled</AyuButton>
<AyuButton variant="${variant}" size="${size}" loading>Saving</AyuButton>`),

  iconButton: ({ variant, size, radius }: Settings<'variant' | 'size' | 'radius'>) =>
    sfc(`
<AyuIconButton
  variant="${variant}"
  size="${size}"${radius === 'full' ? '\n  radius="full"' : ''}
  aria-label="Copy token"
>
  <AyuIcon name="copy" size="${size}" />
</AyuIconButton>`),

  badge: ({ variant }: Settings<'variant'>) =>
    sfc(`
<AyuBadge tone="primary" variant="${variant}">primary</AyuBadge>
<AyuBadge tone="success" variant="${variant}">success</AyuBadge>
<AyuBadge tone="warning" variant="${variant}">warning</AyuBadge>
<AyuBadge tone="error" variant="${variant}">error</AyuBadge>
<AyuBadge tone="info" variant="${variant}">info</AyuBadge>
<AyuBadge tone="neutral" variant="${variant}">neutral</AyuBadge>

<AyuBadge tone="primary" variant="${variant}" pill>12</AyuBadge>
<AyuBadge tone="info" variant="${variant}" mono>v2.4.0</AyuBadge>
<AyuBadge tone="success" variant="${variant}" dot>Online</AyuBadge>`),

  blockquote: ({ variant, size }: Settings<'variant' | 'size'>) =>
    sfc(`
<AyuBlockquote variant="${variant}" size="${size}" tone="primary">
  Perfect design is achieved when there is nothing left to take away.
</AyuBlockquote>
<AyuBlockquote
  variant="${variant}"
  size="${size}"
  tone="neutral"
  cite="https://ayuradix.dev"
  citation="Ayu Radix Notes"
>
  Semantic tokens keep Light, Mirage, and Dark aligned from a single source.
</AyuBlockquote>`),

  alert: () =>
    sfc(`
<AyuAlert tone="info">Settings saved to workspace.</AyuAlert>
<AyuAlert tone="warning">API token expires in 3 days.</AyuAlert>`),

  callout: ({ variant }: Settings<'variant'>) =>
    sfc(`
<AyuCallout tone="info" variant="${variant}" size="sm">
  Synced across Light, Mirage &amp; Dark palettes.
</AyuCallout>
<AyuCallout tone="success" variant="${variant}" size="sm">
  All tokens pass WCAG AA contrast.
</AyuCallout>
<AyuCallout tone="warning" variant="${variant}" size="sm">
  Token rotation recommended in 3 days.
</AyuCallout>
<AyuCallout tone="error" variant="${variant}" size="sm">
  Registry webhook failed to verify.
</AyuCallout>`),

  input: ({ variant }: Settings<'variant'>) =>
    sfc(
      `
<AyuInput
  v-model="email"
  variant="${variant}"
  size="sm"
  type="email"
  icon="mail"
  placeholder="team@ayuradix.dev"
  aria-label="Workspace email"
/>
<AyuInput
  v-model="slug"
  variant="${variant}"
  size="sm"
  mono
  label="Slug"
  :error="slug ? '' : 'Slug is required'"
  helper-text="Valid lowercase slug"
/>`,
      `
${REF}

const email = ref('')
const slug = ref('ayu-radix')`
    ),

  select: ({ mode }: Settings<'mode'>) =>
    sfc(
      `
<AyuSelect
  v-model="region"
  mode="${mode}"
  label="Default region"
  :options="regions"
/>`,
      `
${REF}

const region = ref('us-east-1')
const regions = [
  { value: 'us-east-1', label: 'United States (us-east-1)' },
  { value: 'eu-west-1', label: 'Europe (eu-west-1)' },
  { value: 'ap-northeast-1', label: 'Asia Pacific (ap-northeast-1)' },
]`
    ),

  checkbox: ({ variant }: Settings<'variant'>) =>
    sfc(
      `
<AyuCheckbox
  :model-value="allOn"
  :indeterminate="someOn"
  variant="${variant}"
  label="All notifications"
  @update:model-value="toggleAll"
/>
<AyuCheckbox
  v-for="item in items"
  :key="item.id"
  v-model="item.on"
  variant="${variant}"
  :label="item.label"
/>`,
      `
import { computed, ref } from 'vue'

const items = ref([
  { id: 'email', label: 'Email alerts', on: true },
  { id: 'digest', label: 'Weekly digest', on: false },
  { id: 'security', label: 'Security events', on: true },
])
const allOn = computed(() => items.value.every((item) => item.on))
const someOn = computed(() => !allOn.value && items.value.some((item) => item.on))

function toggleAll(on: boolean) {
  items.value = items.value.map((item) => ({ ...item, on }))
}`
    ),

  radio: ({ variant }: Settings<'variant'>) =>
    sfc(
      `
<AyuRadioGroup
  v-model="target"
  legend="Deploy target"
  variant="${variant}"
  :options="targets"
/>`,
      `
${REF}

const target = ref('prod')
const targets = [
  { value: 'prod', label: 'Production', description: 'Zero-downtime rollout' },
  { value: 'staging', label: 'Staging', description: 'Preview environment' },
  { value: 'canary', label: 'Canary (10%)', description: 'Gradual traffic split' },
]`
    ),

  switch: () =>
    sfc(
      `<AyuSwitch v-model="strict" label="Enable strict mode" />`,
      `
${REF}

const strict = ref(true)`
    ),

  slider: ({ variant }: Settings<'variant'>) =>
    sfc(
      `
<AyuSlider v-model="opacity" label="Continuous" variant="${variant}" unit="%" />
<AyuSlider v-model="range" label="Dual-thumb range" variant="${variant}" :step="5" unit="%" />
<AyuSlider
  v-model="speed"
  label="Stepped with ticks"
  variant="${variant}"
  :min="25"
  :max="200"
  :step="5"
  unit="%"
  show-ticks
/>`,
      `
${REF}

const opacity = ref(65)
const range = ref<[number, number]>([25, 75])
const speed = ref(100)`
    ),

  tabs: () =>
    sfc(
      `
<AyuTabs v-model="tab" compact :tabs="tabs">
  <template #overview>Keyboard arrow-navigable tablist.</template>
  <template #tokens>Colors, spacing, and type.</template>
  <template #api>Props, events, and slots.</template>
</AyuTabs>`,
      `
${REF}

const tab = ref('overview')
const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'tokens', label: 'Tokens' },
  { id: 'api', label: 'API' },
]`
    ),

  dropdown: () =>
    sfc(
      `<AyuDropdownMenu label="Actions" :items="items" @select="onSelect" />`,
      `
const items = [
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

function onSelect(id: string) {
  console.log('Selected', id)
}`
    ),

  overlay: ({ dialog, tooltip }: Settings<'dialog' | 'tooltip'>) =>
    sfc(
      `
<AyuButton size="sm" variant="primary" @click="open = true">Open Dialog</AyuButton>

<AyuDialog
  v-model="open"
  variant="${dialog}"
  title="Ayu Radix Dialog"
  description="Accessible modal overlay."
>
  Focus returns to the button on close.
  <template #footer="{ close }">
    <AyuButton variant="primary" @click="close">Done</AyuButton>
  </template>
</AyuDialog>

<AyuTooltip content="Quick semantic hint" placement="${tooltip}">
  <AyuButton size="sm" variant="secondary">Tooltip</AyuButton>
</AyuTooltip>`,
      `
${REF}

const open = ref(false)`
    ),

  card: ({ variant }: Settings<'variant'>) => {
    const interactive = variant === 'interactive'
    return sfc(
      `
<AyuCard variant="${variant}" padding="sm"${interactive ? ' @activate="onActivate"' : ''}>
  <AyuText variant="label-md" tone="strong">Design Tokens</AyuText>
  <AyuText variant="body-sm" tone="muted">Updated 2m ago</AyuText>
</AyuCard>`,
      interactive
        ? `
function onActivate() {
  console.log('Card opened')
}`
        : ''
    )
  },

  avatar: ({ size }: Settings<'size'>) =>
    sfc(
      `
<AyuAvatar name="Emmeline Labrie" tone="primary" size="${size}" />
<AyuAvatar name="Alex Kim" tone="neutral" size="${size}" editable @edit="onEdit" />
<AyuAvatarGroup :items="team" :max="4" size="${size}" />`,
      `
import type { AvatarGroupItem } from '@10jmellott/ayu-radix/components/AvatarGroup.vue'

const team: AvatarGroupItem[] = [
  { name: 'Emmeline Labrie', tone: 'primary' },
  { name: 'Zac Wight', tone: 'secondary' },
  { name: 'Poppy Nicholls', tone: 'tertiary' },
  { name: 'Da-Xia Wu', tone: 'info' },
  { name: 'Danilo Sousa', tone: 'success' },
  { name: 'Vlad Moroz', tone: 'warning' },
]

function onEdit() {
  console.log('Pick a new avatar')
}`
    ),

  accordion: ({ type }: Settings<'type'>) =>
    sfc(
      `<AyuAccordion type="${type}" :default-open="['a11y']" :items="items" />`,
      `
const items = [
  {
    id: 'a11y',
    title: 'Is it accessible?',
    content: 'Yes. WAI-ARIA pattern with arrow key navigation.',
  },
  {
    id: 'tokens',
    title: 'Multi-mode tokens?',
    content: 'Adapts cleanly across Light, Mirage, and Dark.',
  },
]`
    ),

  aspectRatio: ({ ratio }: Settings<'ratio'>) =>
    sfc(`
<AyuAspectRatio :ratio="${ratio.replace(':', ' / ')}">
  <img
    src="/images/landscape.jpg"
    alt="Mountain landscape at twilight"
    style="width: 100%; height: 100%; object-fit: cover"
  >
</AyuAspectRatio>`),

  table: ({ variant, rows }: Settings<'variant' | 'rows'>) => {
    const selectable = rows === 'selectable'
    const rowProps = { selectable: '\n  selectable', striped: '\n  striped\n  interactive' }[rows] ?? '\n  interactive'
    return sfc(
      `
<AyuTable${selectable ? '\n  v-model:selected-ids="selected"' : ''}
  variant="${variant}"${rowProps}
  :columns="columns"
  :rows="rows"
>
  <template #cell-status="{ value }">
    <AyuBadge :tone="value === 'Healthy' ? 'success' : 'info'">{{ value }}</AyuBadge>
  </template>
</AyuTable>`,
      `
${selectable ? `${REF}\n\nconst selected = ref(['prod'])\n` : ''}const columns = [
  { key: 'env', label: 'Environment' },
  { key: 'region', label: 'Region', mono: true },
  { key: 'version', label: 'Release', mono: true },
  { key: 'status', label: 'Status' },
]
const rows = [
  { id: 'prod', env: 'Production', region: 'us-east-1', version: 'v2.4.0', status: 'Healthy' },
  { id: 'stage', env: 'Staging', region: 'eu-west-1', version: 'v2.5.0-rc1', status: 'Deploying' },
]`
    )
  },

  collapsible: () =>
    sfc(`
<AyuCollapsible title="@ayu-theme starred 3 repos">
  <AyuText as="p" variant="code-sm">ayu-radix/primitives</AyuText>
  <AyuText as="p" variant="code-sm">ayu-radix/nuxt</AyuText>
  <AyuText as="p" variant="code-sm">ayu-theme/colors</AyuText>
</AyuCollapsible>`),

  contextMenu: () =>
    sfc(
      `
<AyuContextMenu :items="items" @select="onSelect">
  Right-click anywhere here
</AyuContextMenu>`,
      `
const items = [
  { id: 'back', label: 'Back', shortcut: '⌘[' },
  { id: 'reload', label: 'Reload', shortcut: '⌘R' },
  { id: 'inspect', label: 'Inspect', shortcut: '⌘⇧I' },
]

function onSelect(id: string) {
  console.log('Selected', id)
}`
    ),

  hoverCard: () =>
    sfc(`
<AyuHoverCard>
  <template #trigger>
    <a href="/profile">@ayu_radix</a>
  </template>
  <AyuAvatar name="Ayu Radix" tone="primary" size="sm" />
  <AyuText variant="label-lg" tone="strong">Ayu Radix UI</AyuText>
</AyuHoverCard>`),

  menubar: () =>
    sfc(
      `<AyuMenubar :menus="menus" @select="onSelect" />`,
      `
const menus = [
  {
    id: 'file',
    label: 'File',
    items: [
      { id: 'new', label: 'New Tab', shortcut: '⌘T' },
      { id: 'save', label: 'Save', shortcut: '⌘S' },
    ],
  },
  {
    id: 'edit',
    label: 'Edit',
    items: [
      { id: 'undo', label: 'Undo', shortcut: '⌘Z' },
      { id: 'redo', label: 'Redo', shortcut: '⇧⌘Z' },
    ],
  },
]

function onSelect(menuId: string, itemId: string) {
  console.log(menuId, itemId)
}`
    ),

  navMenu: () =>
    sfc(
      `<AyuNavigationMenu :items="items" @navigate="onNavigate" />`,
      `
const items = [
  {
    id: 'learn',
    label: 'Learn',
    panelTitle: 'Primitives',
    panelDescription: 'Accessible UI building blocks.',
  },
  {
    id: 'overview',
    label: 'Overview',
    panelTitle: 'Ayu Tokens',
    panelDescription: 'Light, Mirage, and Dark color roles.',
  },
  { id: 'docs', label: 'Docs', href: '/docs' },
]

function onNavigate(id: string) {
  console.log('Navigated to', id)
}`
    ),

  otp: () =>
    sfc(
      `<AyuOtpField v-model="code" @complete="onComplete" />`,
      `
${REF}

const code = ref('')

function onComplete(value: string) {
  console.log('Verify', value)
}`
    ),

  password: () =>
    sfc(
      `<AyuPasswordField v-model="secret" aria-label="API Secret" />`,
      `
${REF}

const secret = ref('')`
    ),

  popover: () =>
    sfc(
      `
<AyuPopover label="Dimensions" icon="tune" title="Container Width">
  <AyuInput v-model="width" label="Max Width" mono />
</AyuPopover>`,
      `
${REF}

const width = ref('1280px')`
    ),

  progress: ({ mode }: Settings<'mode'>) =>
    sfc(
      mode === 'indeterminate'
        ? `<AyuProgress indeterminate label="Syncing tokens" />`
        : `<AyuProgress :value="68" label="Syncing tokens" show-value />`
    ),

  spinner: () =>
    sfc(
      `
<AyuSpinner />

<AyuButton variant="secondary" size="sm" @click="loading = !loading">
  <AyuSpinner :loading="loading">Save changes</AyuSpinner>
</AyuButton>`,
      `
${REF}

const loading = ref(true)`
    ),

  skeleton: ({ state }: Settings<'state'>) =>
    sfc(
      `
<AyuSkeleton :loading="loading" circle>
  <AyuAvatar name="Emmeline Labrie" tone="primary" size="md" />
</AyuSkeleton>
<AyuSkeleton :loading="loading">
  <AyuText variant="label-md" tone="strong">Emmeline Labrie</AyuText>
</AyuSkeleton>

<AyuSkeleton width="65%" height="12px" />`,
      `
${REF}

const loading = ref(${state === 'loading'})`
    ),

  scrollArea: ({ orientation }: Settings<'orientation'>) => {
    // Content only scrolls sideways when it's wider than the area
    const wide = orientation !== 'vertical'
    return sfc(
      `
<AyuScrollArea orientation="${orientation}" max-height="128px" type="always">
  <div${wide ? ' style="width: max-content"' : ''}>
    <AyuText v-for="tag in tags" :key="tag" as="${orientation === 'horizontal' ? 'span' : 'p'}" variant="code-sm">
      {{ tag }}
    </AyuText>
  </div>
</AyuScrollArea>`,
      `
const tags = [
  'v2.0.0 - Translucent Glass and Icons',
  'v1.4.0 - Ayu Mirage',
  'v1.3.2 - Radix Primitives',
  'v1.3.1 - Token Contrast',
  'v1.3.0 - Motion Guide',
]`
    )
  },

  separator: ({ orientation }: Settings<'orientation'>) =>
    sfc(
      orientation === 'vertical'
        ? `
<div style="display: flex; align-items: center; gap: var(--space-2)">
  <AyuText variant="body-sm">Docs</AyuText>
  <AyuSeparator orientation="vertical" />
  <AyuText variant="body-sm">Tokens</AyuText>
</div>`
        : `
<AyuText variant="label-md" tone="strong">Ayu Radix</AyuText>
<AyuSeparator orientation="horizontal" />
<AyuText variant="body-sm">Tri-mode design system</AyuText>`
    ),

  toast: ({ variant }: Settings<'variant'>) =>
    sfc(
      `
<AyuButton size="sm" variant="secondary" @click="notify">Show Toast</AyuButton>

<!-- Add once, near the root of your app -->
<AyuToastViewport />`,
      `
${TOAST}

const { push } = useToast()

function notify() {
  push({
    title: 'Token restored',
    description: 'Restored to active palette.',
    variant: '${variant}',
  })
}`
    ),

  toggleGroup: ({ variant, size }: Settings<'variant' | 'size'>) =>
    sfc(
      `
<AyuToggleGroup
  v-model="align"
  variant="${variant}"
  size="${size}"
  aria-label="Text alignment"
  :options="options"
/>`,
      `
${REF}

const align = ref<string | string[]>('left')
const options = [
  { value: 'left', label: 'Align left', icon: 'alignLeft', iconOnly: true },
  { value: 'center', label: 'Align center', icon: 'alignCenter', iconOnly: true },
  { value: 'right', label: 'Align right', icon: 'alignRight', iconOnly: true },
]`
    ),

  toolbar: () =>
    sfc(
      `
<AyuToolbar aria-label="Formatting">
  <AyuToggleGroup
    v-model="format"
    type="multiple"
    size="sm"
    aria-label="Text formatting"
    :options="options"
  />
  <AyuSeparator orientation="vertical" />
  <AyuButton size="sm" variant="primary">Share</AyuButton>
</AyuToolbar>`,
      `
${REF}

const format = ref<string | string[]>(['bold'])
const options = [
  { value: 'bold', label: 'Bold', icon: 'bold', iconOnly: true },
  { value: 'italic', label: 'Italic', icon: 'italic', iconOnly: true },
  { value: 'underline', label: 'Underline', icon: 'underline', iconOnly: true },
]`
    ),

  dataList: ({ orientation, size }: Settings<'orientation' | 'size'>) =>
    sfc(
      `<AyuDataList :items="items" orientation="${orientation}" size="${size}" />`,
      `
import type { DataListItem } from '@10jmellott/ayu-radix/components/DataList.vue'

const items: DataListItem[] = [
  { label: 'Status', value: 'Authorized', badgeTone: 'success' },
  { label: 'ID', value: 'u_2J89JSA4GJ', mono: true, copyable: true },
  { label: 'Name', value: 'Vlad Moroz' },
  { label: 'Company', value: 'WorkOS', href: 'https://workos.com' },
]`
    ),

  kbd: ({ size }: Settings<'size'>) =>
    sfc(`
<AyuKbd size="${size}">⌘</AyuKbd>
<AyuKbd size="${size}">Shift</AyuKbd>
<AyuKbd size="${size}">P</AyuKbd>

<AyuText as="p" variant="body-sm">
  Run <AyuCode size="${size}">pnpm dev</AyuCode> to start.
</AyuText>`),

  bottomNav: ({ style }: Settings<'style'>) =>
    sfc(
      `<AyuBottomNav v-model="active" :items="items" :sticky="false"${style === 'floating' ? ' floating' : ''} />`,
      `
${REF}
const active = ref('home')
const items = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'explore', label: 'Explore', icon: 'compass' },
  { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 3 },
  { id: 'profile', label: 'Profile', icon: 'user' },
]`
    ),

  desktopLayout: () =>
    sfc(
      `
<AyuDesktopLayout framed min-height="220px">
  <template #menubar="{ isMobile, toggleSidebar }">
    <div style="display: flex; align-items: center; gap: var(--space-1);">
      <AyuIconButton
        v-if="isMobile"
        variant="ghost"
        size="sm"
        aria-label="Toggle explorer sidebar"
        @click="toggleSidebar"
      >
        <AyuIcon name="menu" size="sm" />
      </AyuIconButton>
      <AyuText variant="label-md" tone="strong">Studio</AyuText>
    </div>
  </template>
  <template #sidebar>
    <AyuSidebarNav v-model="file" :sections="explorer" density="compact" />
  </template>
  <AyuText variant="body-sm">Workspace editor area</AyuText>
  <template #status-bar>
    <AyuStatusBar variant="accent">
      <template #left>main · UTF-8</template>
      <template #right>Ln 1, Col 1</template>
    </AyuStatusBar>
  </template>
</AyuDesktopLayout>`,
      `
${REF}
const file = ref('index')
const explorer = [
  { id: 'src', label: 'Files', items: [{ id: 'index', label: 'index.vue', icon: 'code' }] },
]`
    ),

  hamburgerMenu: ({ side, style }: Settings<'side' | 'style'>) =>
    sfc(
      `
<AyuHamburgerMenu v-model="open" side="${side}"${style === 'floating' ? ' floating' : ''} title="Navigation">
  <AyuSidebarNav v-model="active" :sections="sections" @select="open = false" />
</AyuHamburgerMenu>`,
      `
${REF}
const open = ref(false)
const active = ref('home')
const sections = [
  {
    id: 'main',
    label: 'Menu',
    items: [
      { id: 'home', label: 'Home', icon: 'home' },
      { id: 'docs', label: 'Docs', icon: 'fileText' },
    ],
  },
]`
    ),

  header: ({ variant, density, style }: Settings<'variant' | 'density' | 'style'>) =>
    sfc(`
<AyuHeader variant="${variant}" density="${density}"${style === 'floating' ? ' floating' : ''} bordered>
  <template #brand>
    <AyuText variant="label-lg" tone="strong">Acme</AyuText>
  </template>
  <AyuText variant="body-sm" tone="muted">Docs</AyuText>
  <template #actions>
    <AyuButton variant="primary" size="sm">Sign in</AyuButton>
  </template>
</AyuHeader>`),

  layout: ({ variant, style }: Settings<'variant' | 'style'>) => {
    const floatAttr = style === 'floating' ? ' floating' : ''
    if (variant === 'sidebar') {
      return sfc(
        `
<AyuLayout variant="sidebar" sidebar-width="sm"${floatAttr} min-height="200px">
  <template #header="{ isMobile, toggleSidebar }">
    <AyuHeader density="compact" bordered${floatAttr}>
      <template #brand>
        <AyuText variant="label-lg" tone="strong">App</AyuText>
      </template>
      <template #actions>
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
    </AyuHeader>
  </template>
  <template #sidebar>
    <AyuSidebarNav v-model="active" :sections="sections" density="compact" />
  </template>
  <AyuText variant="body-sm">Main dashboard content</AyuText>
</AyuLayout>`,
        `
${REF}
const active = ref('home')
const sections = [
  { id: 'ws', items: [{ id: 'home', label: 'Home', icon: 'home' }, { id: 'settings', label: 'Settings', icon: 'settings' }] },
]`
      )
    }
    if (variant === 'split') {
      return sfc(`
<AyuLayout variant="split" ratio="1:2" divided${floatAttr} min-height="140px">
  <template #sidebar>
    <AyuText variant="label-md" tone="strong">Primary Pane</AyuText>
  </template>
  <AyuText variant="body-sm">Detail pane content</AyuText>
</AyuLayout>`)
    }
    if (variant === 'bento') {
      return sfc(`
<AyuLayout variant="bento" preset="featured" gap="sm"${floatAttr} show-bottom-nav="never" min-height="160px">
  <template #hero>
    <AyuText variant="title-md" tone="strong">Featured Tile</AyuText>
  </template>
  <template #aside>
    <AyuText variant="label-md" tone="strong">Metrics</AyuText>
  </template>
  <template #accent>
    <AyuText variant="label-md" tone="accent">99.9%</AyuText>
  </template>
  <template #sidebar>
    <AyuText variant="label-md" tone="muted">Rail</AyuText>
  </template>
  <template #wide>
    <AyuText variant="body-sm" tone="muted">Wide summary tile</AyuText>
  </template>
</AyuLayout>`)
    }
    return sfc(`
<AyuLayout variant="site" max-width="default"${floatAttr} min-height="200px">
  <template #header>
    <AyuHeader density="compact" bordered${floatAttr}>
      <template #brand>
        <AyuText variant="label-lg" tone="strong">Brand</AyuText>
      </template>
    </AyuHeader>
  </template>
  <template #hero>
    <AyuText variant="title-md" tone="strong">Hero Band</AyuText>
  </template>
  <AyuText variant="body-sm">Responsive site content</AyuText>
  <template #footer>
    <AyuText variant="body-sm" tone="muted">Footer</AyuText>
  </template>
</AyuLayout>`)
  },

  sidebarNav: ({ collapsed, style }: Settings<'collapsed' | 'style'>) =>
    sfc(
      `<AyuSidebarNav v-model="active" :sections="sections"${collapsed === 'true' ? ' collapsed' : ''}${style === 'floating' ? ' floating' : ''} />`,
      `
${REF}
const active = ref('overview')
const sections = [
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: 'home' },
      { id: 'projects', label: 'Projects', icon: 'folder', badge: 4 },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
]`
    ),

  statusBar: ({ variant, style }: Settings<'variant' | 'style'>) =>
    sfc(`
<AyuStatusBar variant="${variant}" density="compact"${style === 'floating' ? ' floating' : ''}>
  <template #left>main · Ready</template>
  <template #right>Ln 14, Col 8 · UTF-8</template>
</AyuStatusBar>`),
}

/** Copyable code for the sample blocks in TypographyPanel. */
export const typographySnippets = {
  article: () =>
    sfc(`
<AyuText variant="label-sm" tone="accent">FIELD NOTES</AyuText>
<AyuText as="h1" variant="headline-lg" tone="strong">Lorem ipsum dolor sit amet</AyuText>
<AyuText as="p" variant="body-lg">Consectetur adipiscing elit.</AyuText>
<AyuSeparator />
<AyuText as="h2" variant="title-lg" tone="strong">Quis nostrud exercitation</AyuText>
<AyuText as="p" variant="body-md">
  Run <AyuCode>pnpm dev</AyuCode> and press <AyuKbd>R</AyuKbd> to reload.
</AyuText>
<AyuText as="p" variant="body-sm" tone="muted">Figure 1. A lazy brown dog.</AyuText>`),

  shortcuts: () =>
    sfc(`
<AyuText as="p" variant="body-md">
  Press <AyuKbd>⌘</AyuKbd> <AyuKbd>K</AyuKbd> to open the command palette.
</AyuText>
<AyuText as="p" variant="body-md">
  Close dialog <AyuKbd size="md">Esc</AyuKbd>
</AyuText>`),

  code: () =>
    sfc(
      `
<AyuText as="p" variant="body-md">
  Inline code such as <AyuCode>useAyuTheme()</AyuCode> sits in a sentence.
</AyuText>
<AyuCode block>{{ example }}</AyuCode>`,
      "const example = `const fox = 'quick'\nconst dog = 'lazy'`"
    ),

  callouts: () =>
    sfc(`
<AyuCallout tone="info" title="Lorem ipsum">
  Dolor sit amet. Press <AyuKbd>?</AyuKbd> for help.
</AyuCallout>
<AyuCallout tone="warning" title="Sed do eiusmod">
  Run <AyuCode>pnpm generate</AyuCode> before tempor incididunt.
</AyuCallout>`),

  details: () =>
    sfc(
      `<AyuDataList :items="details" />`,
      `
const details = [
  { label: 'Author', value: 'Lorem Ipsum' },
  { label: 'Revision', value: 'a1b2c3d', mono: true, copyable: true },
  { label: 'Status', value: 'Reviewed', badgeTone: 'success' as const },
]`
    ),
}
