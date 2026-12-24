<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { AYU_APPEARANCES, AYU_PANEL_BACKGROUNDS, type AyuAppearance, type AyuPanelBackground } from '~/design-system/tokens'
import { useAyuTheme } from '~/composables/useAyuTheme'
import { useToast, type ToastVariant } from '~/composables/useToast'
import type { AyuAvatarTone } from '~/components/ayu/Avatar.vue'
import type { AyuBadgeTone } from '~/components/ayu/Badge.vue'
import type { DropdownMenuItem } from '~/components/ayu/DropdownMenu.vue'

type EnvStatus = 'Healthy' | 'Canary' | 'Deploying' | 'Paused' | 'Failed'
type StatusFilter = 'all' | 'healthy' | 'canary' | 'attention'
type Strategy = 'canary' | 'instant'

interface Environment {
  id: string
  name: string
  region: string
  version: string
  traffic: number
  status: EnvStatus
}

interface Release {
  version: string
  summary: string
  notes: { id: string; title: string; content: string }[]
}

interface ActivityEntry {
  id: number
  actor: string
  tone: AyuAvatarTone
  text: string
  time: string
}

const { appearance, panelBackground } = useAyuTheme()
const { push } = useToast()
const landscapeUrl = useAssetUrl('images/ayu-landscape.jpg')

// ---------------------------------------------------------------------------
// Seed data (functions, so "Reset demo" always starts from a fresh copy)
// ---------------------------------------------------------------------------
const seedEnvironments = (): Environment[] => [
  { id: 'prod-us', name: 'Production US', region: 'us-east-1', version: 'v2.4.0', traffic: 100, status: 'Healthy' },
  { id: 'prod-eu', name: 'Production EU', region: 'eu-west-1', version: 'v2.4.0', traffic: 100, status: 'Healthy' },
  { id: 'staging', name: 'Staging', region: 'us-east-1', version: 'v2.5.0', traffic: 25, status: 'Canary' },
  { id: 'preview', name: 'Preview', region: 'eu-west-1', version: 'v2.4.0', traffic: 100, status: 'Healthy' },
  { id: 'edge', name: 'Edge', region: 'ap-northeast-1', version: 'v2.3.2', traffic: 100, status: 'Paused' },
]

const seedReleases = (): Release[] => [
  {
    version: 'v2.5.0',
    summary: 'Soft variants by default',
    notes: [
      { id: 'soft', title: 'Soft is the default for most controls', content: 'Buttons, checkboxes, radios, and sliders all start soft. Inputs keep the surface default.' },
      { id: 'contrast', title: 'Contrast fixes in Light', content: 'Tone text on soft tints clears 4.5:1 on hovered rows and panels.' },
    ],
  },
  {
    version: 'v2.4.0',
    summary: 'Scrollable tabs',
    notes: [
      { id: 'tabs', title: 'Tabs scroll horizontally', content: 'Long tab lists scroll with faded edges instead of wrapping.' },
      { id: 'tooltip', title: 'Tooltip centering', content: 'Tooltips stay centered through the enter animation.' },
    ],
  },
]

const seedActivity = (): ActivityEntry[] => [
  { id: 2, actor: 'Zac Wight', tone: 'tertiary', text: 'Started a 25% canary of v2.5.0 on Staging', time: '09:42' },
  { id: 1, actor: 'Poppy Nicholls', tone: 'info', text: 'Paused Edge while the region recovers', time: '09:15' },
]

const environments = ref(seedEnvironments())
const releases = ref(seedReleases())
const activity = ref(seedActivity())
let activitySeq = 2

const releaseVersion = ref('v2.5.0')
const release = computed(
  () => releases.value.find((r) => r.version === releaseVersion.value) ?? releases.value[0]!
)

const toastsEnabled = ref(true)
function notify(title: string, description: string, variant: ToastVariant, undo?: () => void) {
  if (!toastsEnabled.value) return
  push({ title, description, variant, actionLabel: undo ? 'Undo' : undefined, onAction: undo })
}

function log(text: string) {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  activity.value = [{ id: ++activitySeq, actor: 'You', tone: 'primary' as const, text, time }, ...activity.value].slice(0, 30)
}

async function copyText(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text)
    notify(`${what} copied`, text.length > 80 ? `${text.slice(0, 80)}…` : text, 'success')
  } catch {
    notify('Copy failed', 'Clipboard access is unavailable here.', 'error')
  }
}

// ---------------------------------------------------------------------------
// Filtering & selection
// ---------------------------------------------------------------------------
const search = ref('')
const regionFilter = ref('all')
const statusFilter = ref<StatusFilter>('all')
const selectedIds = ref<string[]>(['preview'])

const regionOptions = [
  { value: 'all', label: 'All regions' },
  { value: 'us-east-1', label: 'us-east-1' },
  { value: 'eu-west-1', label: 'eu-west-1' },
  { value: 'ap-northeast-1', label: 'ap-northeast-1' },
]

const statusOptions = [
  { value: 'all', label: 'All' },
  { value: 'healthy', label: 'Healthy' },
  { value: 'canary', label: 'Canary' },
  { value: 'attention', label: 'Attention' },
]

const STATUS_TONE: Record<EnvStatus, AyuBadgeTone> = {
  Healthy: 'success',
  Canary: 'info',
  Deploying: 'primary',
  Paused: 'warning',
  Failed: 'error',
}

const needsAttention = (env: Environment) => env.status === 'Paused' || env.status === 'Failed'

function matchesStatus(env: Environment, filter: StatusFilter) {
  if (filter === 'healthy') return env.status === 'Healthy'
  if (filter === 'canary') return env.status === 'Canary'
  if (filter === 'attention') return needsAttention(env)
  return true
}

const visibleEnvironments = computed(() => {
  const q = search.value.trim().toLowerCase()
  return environments.value.filter(
    (env) =>
      (!q || `${env.name} ${env.version}`.toLowerCase().includes(q))
      && (regionFilter.value === 'all' || env.region === regionFilter.value)
      // Keep in-flight rows on screen so a status filter can't hide a running deploy
      && (env.status === 'Deploying' || matchesStatus(env, statusFilter.value))
  )
})

// Actions only ever touch rows that are selected *and* visible
const selection = computed(() => visibleEnvironments.value.filter((env) => selectedIds.value.includes(env.id)))

const tableRows = computed(() => visibleEnvironments.value.map((env) => ({ ...env })))
const tableColumns = [
  { key: 'name', label: 'Environment' },
  { key: 'region', label: 'Region', mono: true },
  { key: 'version', label: 'Release', mono: true },
  { key: 'status', label: 'Status' },
]

const stats = computed(() => {
  const count = (filter: StatusFilter) => environments.value.filter((env) => matchesStatus(env, filter)).length
  return [
    { id: 'healthy' as const, label: 'Healthy', icon: 'success', value: count('healthy') },
    { id: 'canary' as const, label: 'In canary', icon: 'contrast', value: count('canary') },
    { id: 'attention' as const, label: 'Need attention', icon: 'warning', value: count('attention') },
  ]
})

function toggleStat(id: StatusFilter) {
  statusFilter.value = statusFilter.value === id ? 'all' : id
}

function clearFilters() {
  search.value = ''
  regionFilter.value = 'all'
  statusFilter.value = 'all'
}

const refreshing = ref(false)
let refreshTimer: ReturnType<typeof setTimeout> | null = null
function refresh() {
  if (refreshing.value) return
  refreshing.value = true
  refreshTimer = setTimeout(() => {
    refreshing.value = false
    notify('Status refreshed', `${environments.value.length} environments checked.`, 'info')
  }, 1100)
}

// ---------------------------------------------------------------------------
// Rollout configuration & approval
// ---------------------------------------------------------------------------
const consoleTab = ref('rollout')
const consoleTabs = [
  { id: 'rollout', label: 'Rollout' },
  { id: 'approval', label: 'Approval' },
  { id: 'preview', label: 'Preview' },
]

const strategy = ref<Strategy>('canary')
const canaryTraffic = ref(25)
const traffic = computed(() => (strategy.value === 'canary' ? canaryTraffic.value : 100))
const autoRollback = ref(true)
const simulateFailure = ref(false)

const strategyOptions = [
  { value: 'canary', label: 'Canary', description: 'Send a slice of traffic first' },
  { value: 'instant', label: 'All at once', description: 'Move 100% immediately' },
]

const checks = ref([
  { id: 'tests', label: 'Unit tests', done: true },
  { id: 'contrast', label: 'Contrast audit', done: true },
  { id: 'smoke', label: 'Smoke test', done: false },
])
const allChecks = computed(() => checks.value.every((c) => c.done))
const someChecks = computed(() => !allChecks.value && checks.value.some((c) => c.done))
function toggleAllChecks(done: boolean) {
  checks.value = checks.value.map((c) => ({ ...c, done }))
}

const deployToken = ref('')
const otp = ref('')
const approved = ref(false)
const canApprove = computed(() => deployToken.value.length > 0 && otp.value.length === 6)

const reviewers = computed(() => [
  { name: 'Emmeline Labrie', tone: 'secondary' as const },
  { name: 'Zac Wight', tone: 'tertiary' as const },
  { name: 'Poppy Nicholls', tone: 'info' as const },
  { name: 'Da-Xia Wu', tone: 'warning' as const },
  ...(approved.value ? [{ name: 'You', tone: 'primary' as const }] : []),
])

function approve() {
  if (!canApprove.value) return
  approved.value = true
  deployToken.value = ''
  otp.value = ''
  log(`Approved ${releaseVersion.value} for production`)
  notify('Release approved', `${releaseVersion.value} can now go to production.`, 'success')
}

function selectRelease(version: string) {
  if (version === releaseVersion.value) return
  releaseVersion.value = version
  approved.value = false
  log(`Switched the target release to ${version}`)
}

const command = computed(() => {
  const targets = selection.value.map((env) => env.id).join(',') || '<select environments>'
  const lines = [`ayu deploy ${releaseVersion.value}`, `--env ${targets}`, `--traffic ${traffic.value}`]
  if (autoRollback.value) lines.push('--auto-rollback')
  return lines.join(' \\\n  ')
})

const summaryItems = computed(() => [
  { label: 'Release', value: releaseVersion.value, mono: true, copyable: true },
  { label: 'Targets', value: selection.value.length ? selection.value.map((e) => e.name).join(', ') : 'None selected' },
  { label: 'Traffic', value: `${traffic.value}%`, mono: true },
  {
    label: 'Approval',
    value: approved.value ? 'Approved' : 'Not approved',
    badgeTone: approved.value ? ('success' as const) : ('neutral' as const),
  },
])

// ---------------------------------------------------------------------------
// Deploying
// ---------------------------------------------------------------------------
interface Run {
  ids: string[]
  version: string
  traffic: number
  willFail: boolean
  autoRollback: boolean
  before: Environment[]
}

const run = ref<Run | null>(null)
const progress = ref(0)
const result = ref<{ tone: 'success' | 'warning' | 'error'; text: string } | null>(null)
let runTimer: ReturnType<typeof setInterval> | null = null
let changeId = 0

const blocker = computed<{ text: string; tab?: string } | null>(() => {
  if (!selection.value.length) return { text: 'Select at least one environment in the table.' }
  if (selection.value.every((e) => e.version === releaseVersion.value && e.traffic === traffic.value && e.status !== 'Failed')) {
    return { text: `The selection already runs ${releaseVersion.value} at ${traffic.value}%.` }
  }
  if (!allChecks.value) return { text: 'Finish the preflight checks.', tab: 'rollout' }
  if (!approved.value && selection.value.some((e) => e.id.startsWith('prod'))) {
    return { text: 'Production needs an approval for this release.', tab: 'approval' }
  }
  return null
})

// A new target makes the last result stale, so show the readiness message again
watch([selectedIds, releaseVersion, traffic], () => {
  result.value = null
})

function patchEnvironments(ids: string[], patch: Partial<Environment>) {
  environments.value = environments.value.map((env) => (ids.includes(env.id) ? { ...env, ...patch } : env))
}

function restore(before: Environment[]) {
  environments.value = environments.value.map((env) => before.find((b) => b.id === env.id) ?? env)
}

/** Undo handler that goes stale as soon as another change lands. */
function undoTo(before: Environment[], label: string) {
  const id = ++changeId
  return () => {
    if (id !== changeId || run.value) {
      notify('Nothing to undo', 'The environments changed since then.', 'info')
      return
    }
    restore(before)
    result.value = null
    log(`Undid: ${label}`)
  }
}

function deploy() {
  if (run.value) return
  if (blocker.value) {
    if (blocker.value.tab) consoleTab.value = blocker.value.tab
    notify('Not ready to deploy', blocker.value.text, 'warning')
    return
  }
  const before = selection.value.map((env) => ({ ...env }))
  const ids = before.map((env) => env.id)
  changeId++
  result.value = null
  progress.value = 0
  run.value = {
    ids,
    version: releaseVersion.value,
    traffic: traffic.value,
    willFail: simulateFailure.value,
    autoRollback: autoRollback.value,
    before,
  }
  patchEnvironments(ids, { status: 'Deploying' })
  log(`Started ${releaseVersion.value} on ${before.map((e) => e.name).join(', ')}`)
  runTimer = setInterval(tick, 100)
}

function tick() {
  progress.value = Math.min(100, progress.value + 4)
  if (run.value?.willFail && progress.value >= 60) finishRun(false)
  else if (progress.value >= 100) finishRun(true)
}

function stopRunTimer() {
  if (runTimer) clearInterval(runTimer)
  runTimer = null
}

function finishRun(ok: boolean) {
  const current = run.value
  stopRunTimer()
  if (!current) return
  run.value = null
  const names = current.before.map((e) => e.name).join(', ')

  if (ok) {
    patchEnvironments(current.ids, {
      version: current.version,
      traffic: current.traffic,
      status: current.traffic < 100 ? 'Canary' : 'Healthy',
    })
    const text = `${current.version} is live on ${names} at ${current.traffic}% traffic.`
    result.value = { tone: 'success', text }
    log(text)
    notify('Deploy finished', text, 'success', undoTo(current.before, `deploy of ${current.version}`))
  } else if (current.autoRollback) {
    restore(current.before)
    result.value = { tone: 'warning', text: `Health check failed. ${names} rolled back automatically.` }
    log(`Rolled back ${current.version} on ${names}`)
    notify('Rolled back', 'The previous release is serving traffic again.', 'warning')
  } else {
    patchEnvironments(current.ids, { version: current.version, traffic: current.traffic, status: 'Failed' })
    result.value = { tone: 'error', text: `Health check failed on ${names}. Auto-rollback was off.` }
    log(`${current.version} failed on ${names}`)
    notify('Deploy failed', `${names} needs attention.`, 'error', undoTo(current.before, `failed deploy of ${current.version}`))
  }
}

// ---------------------------------------------------------------------------
// Menus
// ---------------------------------------------------------------------------
const bulkItems = computed<DropdownMenuItem[]>(() => {
  const idle = !run.value && selection.value.length > 0
  return [
    { id: 'promote', label: 'Promote to 100%', icon: 'arrowRight', disabled: !idle || !selection.value.some((e) => e.status === 'Canary') },
    { id: 'pause', label: 'Pause', icon: 'minus', disabled: !idle || selection.value.every((e) => e.status === 'Paused') },
    { id: 'resume', label: 'Resume', icon: 'check', disabled: !idle || !selection.value.some((e) => e.status === 'Paused') },
    {
      id: 'export',
      label: 'Copy as',
      icon: 'copy',
      children: [
        { id: 'export-json', label: 'JSON' },
        { id: 'export-csv', label: 'CSV' },
      ],
    },
    { id: 'sep', separator: true },
    { id: 'remove', label: 'Decommission', icon: 'trash', danger: true, disabled: !idle },
  ]
})

const settledStatus = (env: Environment): EnvStatus => (env.traffic < 100 ? 'Canary' : 'Healthy')

function applyBulk(label: string, targets: Environment[], change: (env: Environment) => Environment) {
  const before = targets.map((env) => ({ ...env }))
  restore(before.map(change))
  const names = before.map((e) => e.name).join(', ')
  log(`${label} ${names}`)
  notify(`${label} ${names}`, 'Applied to the selected environments.', 'success', undoTo(before, `${label.toLowerCase()} ${names}`))
}

function onBulkAction(id: string) {
  const targets = selection.value
  if (id === 'promote') {
    applyBulk('Promoted', targets.filter((e) => e.status === 'Canary'), (e) => ({ ...e, traffic: 100, status: 'Healthy' }))
  } else if (id === 'pause') {
    applyBulk('Paused', targets.filter((e) => e.status !== 'Paused'), (e) => ({ ...e, status: 'Paused' }))
  } else if (id === 'resume') {
    applyBulk('Resumed', targets.filter((e) => e.status === 'Paused'), (e) => ({ ...e, status: settledStatus(e) }))
  } else if (id === 'remove') {
    removeOpen.value = true
  } else {
    const rows = targets.length ? targets : visibleEnvironments.value
    if (id === 'export-json') void copyText(JSON.stringify(rows, null, 2), 'JSON')
    if (id === 'export-csv') {
      const csv = rows.map((e) => [e.name, e.region, e.version, e.traffic, e.status].join(','))
      void copyText(['name,region,version,traffic,status', ...csv].join('\n'), 'CSV')
    }
  }
}

const menus = [
  {
    id: 'release',
    label: 'Release',
    items: [
      { id: 'new', label: 'New release…', shortcut: 'N' },
      { id: 'deploy', label: 'Deploy selection', shortcut: 'D' },
    ],
  },
  {
    id: 'view',
    label: 'View',
    items: [
      { id: 'refresh', label: 'Refresh status', shortcut: 'R' },
      { id: 'filters', label: 'Clear filters' },
      { id: 'reset', label: 'Reset demo' },
    ],
  },
  { id: 'help', label: 'Help', items: [{ id: 'shortcuts', label: 'Keyboard shortcuts', shortcut: '?' }] },
]

const navItems = computed(() => [
  {
    id: 'releases',
    label: 'Releases',
    panelTitle: 'Target release',
    panelDescription: 'Pick which release the console deploys.',
    links: releases.value.map((r) => ({ label: r.version, description: r.summary, href: '#' })),
  },
  { id: 'approval', label: 'Approval', href: '#' },
  { id: 'preview', label: 'Preview', href: '#' },
])

function onNavigate(target: string) {
  if (consoleTabs.some((t) => t.id === target)) consoleTab.value = target
  else selectRelease(target)
}

const artifactName = computed(() => `ayu-radix-${releaseVersion.value.slice(1)}.tgz`)
const artifactItems = [
  { id: 'name', label: 'Copy file name' },
  { id: 'command', label: 'Copy deploy command' },
  { id: 'clear', label: 'Clear activity', danger: true },
]
function onArtifactAction(id: string) {
  if (id === 'name') void copyText(artifactName.value, 'File name')
  else if (id === 'command') void copyText(command.value, 'Command')
  else activity.value = []
}

function runCommand(id: string) {
  if (id === 'new') openNewRelease()
  else if (id === 'deploy') deploy()
  else if (id === 'refresh') refresh()
  else if (id === 'filters') clearFilters()
  else if (id === 'reset') resetDemo()
  else if (id === 'shortcuts') helpOpen.value = true
}

const SHORTCUTS: Record<string, string> = { n: 'new', d: 'deploy', r: 'refresh', '?': 'shortcuts' }
const shortcutHelp = [
  { key: 'N', label: 'Create a release' },
  { key: 'D', label: 'Deploy the selection' },
  { key: 'R', label: 'Refresh status' },
  { key: '?', label: 'Open this drawer' },
]

function onShortcut(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if ((event.target as HTMLElement).closest('input, textarea, select')) return
  const id = SHORTCUTS[event.key.toLowerCase()]
  if (!id) return
  event.preventDefault()
  runCommand(id)
}

// ---------------------------------------------------------------------------
// Dialogs
// ---------------------------------------------------------------------------
const newOpen = ref(false)
const removeOpen = ref(false)
const helpOpen = ref(false)

const newVersion = ref('')
const newSummary = ref('')
const newVersionError = computed(() => {
  const value = newVersion.value.trim()
  if (!/^\d+\.\d+\.\d+$/.test(value)) return 'Use major.minor.patch, like 2.6.0'
  if (releases.value.some((r) => r.version === `v${value}`)) return `v${value} already exists`
  return ''
})

function openNewRelease() {
  newVersion.value = '2.6.0'
  newSummary.value = ''
  newOpen.value = true
}

function createRelease() {
  if (newVersionError.value) return
  const version = `v${newVersion.value.trim()}`
  const summary = newSummary.value.trim() || 'Untitled release'
  releases.value = [
    { version, summary, notes: [{ id: 'summary', title: summary, content: `Drafted in the playground as ${version}.` }] },
    ...releases.value,
  ]
  newOpen.value = false
  selectRelease(version)
  notify('Release created', `${version} is now the target release.`, 'success')
}

function removeSelection() {
  const removed = selection.value
  const ids = removed.map((e) => e.id)
  const names = removed.map((e) => e.name).join(', ')
  const before = environments.value
  environments.value = before.filter((e) => !ids.includes(e.id))
  selectedIds.value = []
  removeOpen.value = false
  log(`Decommissioned ${names}`)
  const id = ++changeId
  notify('Environments removed', names, 'error', () => {
    if (id !== changeId || run.value) {
      notify('Nothing to undo', 'The environments changed since then.', 'info')
      return
    }
    environments.value = before
    log(`Restored ${names}`)
  })
}

function resetDemo() {
  stopRunTimer()
  changeId++
  run.value = null
  progress.value = 0
  result.value = null
  environments.value = seedEnvironments()
  releases.value = seedReleases()
  activity.value = seedActivity()
  releaseVersion.value = 'v2.5.0'
  selectedIds.value = ['preview']
  strategy.value = 'canary'
  canaryTraffic.value = 25
  autoRollback.value = true
  simulateFailure.value = false
  checks.value = checks.value.map((c) => ({ ...c, done: c.id !== 'smoke' }))
  approved.value = false
  deployToken.value = ''
  otp.value = ''
  consoleTab.value = 'rollout'
  clearFilters()
}

// ---------------------------------------------------------------------------
// Scoped theme preview
// ---------------------------------------------------------------------------
const previewAppearance = ref<AyuAppearance>(appearance.value === 'light' ? 'mirage' : 'light')
const previewPanel = ref<AyuPanelBackground>(panelBackground.value === 'solid' ? 'translucent' : 'solid')
const appearanceOptions = AYU_APPEARANCES.map((m) => ({ value: m.id, label: m.label, icon: m.icon }))
const panelOptions = AYU_PANEL_BACKGROUNDS.map((p) => ({ value: p.id, label: p.label }))

// ---------------------------------------------------------------------------
// Navigation & layout chrome demo state
// ---------------------------------------------------------------------------
const pgDrawerOpen = ref(false)
const pgNavActive = ref('overview')
const pgBottomItems = [
  { id: 'overview', label: 'Overview', icon: 'home' },
  { id: 'envs', label: 'Envs', icon: 'layers' },
  { id: 'logs', label: 'Activity', icon: 'inbox' },
]
const pgSidebarSections = [
  {
    id: 'console',
    label: 'Console',
    items: [
      { id: 'overview', label: 'Overview', icon: 'home' },
      { id: 'envs', label: 'Environments', icon: 'layers', badge: 3 },
      { id: 'logs', label: 'Activity', icon: 'inbox' },
    ],
  },
]

onBeforeUnmount(() => {
  stopRunTimer()
  if (refreshTimer) clearTimeout(refreshTimer)
})
</script>

<template>
  <section class="pg" aria-label="Release console example" @keydown="onShortcut">
    <!-- App bar -->
    <AyuCard variant="elevated" padding="none" class="pg-bar">
      <AyuHeader variant="transparent" density="compact" :bordered="false">
        <template #leading>
          <AyuHamburgerMenu v-model="pgDrawerOpen" side="left" title="Console" size="sm">
            <AyuSidebarNav v-model="pgNavActive" :sections="pgSidebarSections" @select="pgDrawerOpen = false" />
          </AyuHamburgerMenu>
        </template>
        <div class="pg-row">
          <AyuMenubar :menus="menus" @select="(_menu, item) => runCommand(item)" />
          <AyuNavigationMenu :items="navItems" @navigate="onNavigate" />
        </div>
        <template #actions>
          <AyuPopover label="Preferences" icon="tune" title="Preferences" align="right">
            <AyuSwitch v-model="toastsEnabled" label="Toasts" description="Notify me about changes" />
            <AyuSwitch v-model="autoRollback" label="Auto-rollback" description="Restore on failed checks" />
          </AyuPopover>
        </template>
      </AyuHeader>
    </AyuCard>

    <!-- Clickable status summary -->
    <div class="pg-stats">
      <AyuCard
        v-for="stat in stats"
        :key="stat.id"
        variant="interactive"
        padding="sm"
        :aria-pressed="statusFilter === stat.id"
        class="pg-stat"
        :class="{ 'pg-stat--active': statusFilter === stat.id }"
        @activate="toggleStat(stat.id)"
      >
        <div class="pg-row">
          <AyuIcon :name="stat.icon" size="sm" />
          <AyuText variant="label-md">{{ stat.label }}</AyuText>
        </div>
        <div>
          <AyuSkeleton :loading="refreshing">
            <AyuText variant="headline-sm" tone="strong" tabular>{{ stat.value }}</AyuText>
          </AyuSkeleton>
        </div>
      </AyuCard>
    </div>

    <div class="pg-grid">
      <!-- Environments -->
      <div class="pg-col">
        <AyuCard variant="elevated">
          <header class="pg-head">
            <AyuText as="h2" variant="title-lg" tone="strong" class="pg-no-m">Environments</AyuText>
            <AyuBadge tone="neutral" mono>{{ selection.length }} / {{ visibleEnvironments.length }} selected</AyuBadge>
          </header>

          <div class="pg-filters">
            <AyuInput v-model="search" label="Search" type="search" icon="search" placeholder="Name or release" />
            <AyuSelect v-model="regionFilter" label="Region" :options="regionOptions" />
          </div>

          <AyuToolbar aria-label="Environment actions" class="pg-toolbar">
            <AyuToggleGroup
              :model-value="statusFilter"
              :options="statusOptions"
              size="sm"
              aria-label="Filter by status"
              @update:model-value="statusFilter = $event as StatusFilter"
            />
            <AyuSeparator orientation="vertical" />
            <AyuTooltip content="Refresh status">
              <AyuIconButton variant="ghost" aria-label="Refresh status" :loading="refreshing" @click="refresh">
                <AyuIcon name="rotateCcw" size="sm" />
              </AyuIconButton>
            </AyuTooltip>
            <AyuDropdownMenu label="Actions" :items="bulkItems" @select="onBulkAction" />
          </AyuToolbar>

          <AyuTable
            v-if="tableRows.length"
            :selected-ids="selection.map((e) => e.id)"
            selectable
            :columns="tableColumns"
            :rows="tableRows"
            @update:selected-ids="selectedIds = $event"
          >
            <template #cell-name="{ value }">
              <AyuText variant="label-lg" tone="strong">{{ value }}</AyuText>
            </template>
            <template #cell-status="{ row }">
              <AyuBadge :tone="STATUS_TONE[row.status as EnvStatus]" dot>
                {{ row.status }}{{ row.status === 'Canary' ? ` ${row.traffic}%` : '' }}
              </AyuBadge>
            </template>
          </AyuTable>
          <div v-else class="pg-empty">
            <AyuText variant="body-md">No environments match these filters.</AyuText>
            <AyuButton size="sm" @click="clearFilters">Clear filters</AyuButton>
          </div>
        </AyuCard>

        <AyuCard variant="elevated">
          <header class="pg-head">
            <AyuText as="h2" variant="title-lg" tone="strong" class="pg-no-m">Activity</AyuText>
            <AyuBadge tone="neutral" mono>{{ activity.length }}</AyuBadge>
          </header>
          <AyuScrollArea max-height="208px" aria-label="Activity log">
            <ul v-if="activity.length" class="pg-log">
              <li v-for="entry in activity" :key="entry.id" class="pg-log__row">
                <AyuAvatar :name="entry.actor" :tone="entry.tone" size="sm" />
                <AyuText variant="body-sm" class="pg-log__text">{{ entry.text }}</AyuText>
                <AyuText variant="code-sm" tone="muted" tabular>{{ entry.time }}</AyuText>
              </li>
            </ul>
            <div v-else class="pg-log__empty">
              <AyuText variant="body-sm" tone="muted">Nothing yet. Deploy something to fill this in.</AyuText>
            </div>
          </AyuScrollArea>
          <AyuContextMenu :items="artifactItems" @select="onArtifactAction">
            <AyuText variant="code-sm" tone="strong">{{ artifactName }}</AyuText>
            <br>
            Right-click or press Shift+F10 for artifact actions
          </AyuContextMenu>
        </AyuCard>

        <AyuCard variant="elevated">
          <AyuText as="h2" variant="title-lg" tone="strong" class="pg-no-m">Release notes</AyuText>
          <div class="pg-row">
            <AyuHoverCard>
              <template #trigger>
                <button type="button" class="pg-owner ayu-text-label-md">Emmeline Labrie</button>
              </template>
              <div class="pg-stack-sm">
                <div class="pg-row">
                  <AyuAvatar name="Emmeline Labrie" tone="secondary" size="sm" />
                  <AyuText variant="label-md" tone="strong">Release owner</AyuText>
                </div>
                <AyuText variant="body-sm" tone="muted">{{ releaseVersion }}: {{ release.summary }}</AyuText>
              </div>
            </AyuHoverCard>
            <AyuText variant="body-sm" tone="muted">owns {{ releaseVersion }}</AyuText>
          </div>
          <AyuBlockquote variant="soft" size="sm" tone="primary" :citation="`${releaseVersion} highlight`">
            {{ release.summary }}
          </AyuBlockquote>
          <AyuAccordion :key="releaseVersion" :items="release.notes" :default-open="[release.notes[0]!.id]" />
        </AyuCard>
      </div>

      <!-- Release console -->
      <div class="pg-col">
        <AyuCard variant="elevated">
          <header class="pg-head">
            <AyuText as="h2" variant="title-lg" tone="strong" class="pg-no-m">Deploy {{ releaseVersion }}</AyuText>
            <AyuTooltip content="Create a release">
              <AyuButton size="sm" @click="openNewRelease">New release</AyuButton>
            </AyuTooltip>
          </header>

          <AyuTabs v-model="consoleTab" compact :tabs="consoleTabs" aria-label="Deploy settings">
            <template #rollout>
              <div class="pg-stack">
                <AyuRadioGroup v-model="strategy" legend="Strategy" :options="strategyOptions" />
                <AyuSlider
                  :model-value="traffic"
                  label="Traffic"
                  :min="5"
                  :max="100"
                  :step="5"
                  unit="%"
                  :disabled="strategy === 'instant'"
                  @update:model-value="canaryTraffic = $event as number"
                />
                <AyuSeparator />
                <div class="pg-stack-sm">
                  <AyuCheckbox
                    :model-value="allChecks"
                    :indeterminate="someChecks"
                    label="Preflight checks"
                    @update:model-value="toggleAllChecks"
                  />
                  <div class="pg-indent">
                    <AyuCheckbox v-for="check in checks" :key="check.id" v-model="check.done" :label="check.label" />
                  </div>
                </div>
                <AyuCollapsible title="Failure handling" :default-open="false">
                  <AyuSwitch v-model="autoRollback" label="Auto-rollback" description="Restore the previous release if a check fails" />
                  <AyuCheckbox v-model="simulateFailure" label="Simulate a failed health check" />
                </AyuCollapsible>
              </div>
            </template>

            <template #approval>
              <div class="pg-stack">
                <div class="pg-head">
                  <AyuText variant="label-md" tone="strong">Reviewers</AyuText>
                  <AyuAvatarGroup :items="reviewers" :max="5" size="sm" />
                </div>
                <AyuCallout v-if="approved" tone="success" size="sm" title="Approved">
                  {{ releaseVersion }} can go to production.
                </AyuCallout>
                <form v-else class="pg-stack" @submit.prevent="approve">
                  <AyuPasswordField v-model="deployToken" label="Deploy token" placeholder="Any value works here" />
                  <div class="pg-stack-sm">
                    <AyuText variant="label-md" tone="strong">One-time code</AyuText>
                    <AyuOtpField v-model="otp" label="One-time code" />
                    <AyuText variant="body-sm" tone="muted">Any six digits work in this demo.</AyuText>
                  </div>
                  <AyuButton type="submit" variant="primary" :disabled="!canApprove">Approve release</AyuButton>
                </form>
              </div>
            </template>

            <template #preview>
              <div class="pg-stack">
                <div class="pg-row">
                  <AyuToggleGroup
                    :model-value="previewAppearance"
                    :options="appearanceOptions"
                    size="sm"
                    aria-label="Preview appearance"
                    @update:model-value="previewAppearance = $event as AyuAppearance"
                  />
                  <AyuToggleGroup
                    :model-value="previewPanel"
                    :options="panelOptions"
                    size="sm"
                    aria-label="Preview panel background"
                    @update:model-value="previewPanel = $event as AyuPanelBackground"
                  />
                </div>
                <AyuTheme :appearance="previewAppearance" :panel-background="previewPanel" :has-background="false">
                  <AyuAspectRatio :ratio="16 / 10">
                    <div class="pg-stage" :style="{ backgroundImage: `url('${landscapeUrl}')` }">
                      <AyuCard variant="elevated" padding="sm">
                        <div class="pg-head">
                          <AyuText variant="title-md" tone="strong">{{ releaseVersion }}</AyuText>
                          <AyuBadge tone="primary" mono>{{ previewAppearance }}</AyuBadge>
                        </div>
                        <AyuText variant="body-sm">{{ release.summary }}</AyuText>
                      </AyuCard>
                    </div>
                  </AyuAspectRatio>
                </AyuTheme>
                <AyuText variant="body-sm" tone="muted">
                  A nested AyuTheme, independent of the page theme.
                </AyuText>
              </div>
            </template>
          </AyuTabs>

          <AyuSeparator />

          <AyuDataList :items="summaryItems" size="sm" @copy="(value) => notify('Copied', value, 'success')" />

          <div class="pg-command">
            <AyuCode block>{{ command }}</AyuCode>
            <AyuIconButton variant="ghost" size="sm" aria-label="Copy deploy command" class="pg-command__copy" @click="copyText(command, 'Command')">
              <AyuIcon name="copy" size="sm" />
            </AyuIconButton>
          </div>

          <div v-if="run" class="pg-run">
            <AyuSpinner size="sm" label="Deploying" />
            <AyuProgress :value="progress" :label="`Rolling out ${run.version}`" show-value />
          </div>
          <AyuAlert v-else-if="result" :tone="result.tone" dismissible @dismiss="result = null">
            {{ result.text }}
          </AyuAlert>
          <AyuCallout v-else :tone="blocker ? 'neutral' : 'success'" size="sm">
            {{ blocker ? blocker.text : `Ready to deploy to ${selection.length} environment${selection.length === 1 ? '' : 's'}.` }}
          </AyuCallout>

          <AyuButton variant="primary" block :loading="run !== null" @click="deploy">
            Deploy
          </AyuButton>
        </AyuCard>
      </div>
    </div>

    <!-- Responsive shells & desktop status bar -->
    <AyuCard variant="elevated" padding="none" class="pg-shell-card">
      <AyuCollapsible title="Layout shell previews (Site · Sidebar · Desktop · Split · Bento)" :default-open="false">
        <div class="pg-shells">
          <AyuSplitLayout ratio="1:1" divided min-height="100px">
            <template #primary>
              <AyuSiteLayout min-height="100px" show-bottom-nav="always">
                <AyuText variant="body-sm" tone="muted">SiteLayout content</AyuText>
                <template #bottom-nav>
                  <AyuBottomNav v-model="pgNavActive" :items="pgBottomItems" :sticky="false" />
                </template>
              </AyuSiteLayout>
            </template>
            <template #secondary>
              <AyuSidebarLayout sidebar-width="sm" contained min-height="100px">
                <template #sidebar>
                  <AyuText variant="label-sm" tone="muted">Sidebar</AyuText>
                </template>
                <AyuDesktopLayout framed contained min-height="96px">
                  <AyuText variant="body-sm" tone="muted">DesktopLayout workspace</AyuText>
                </AyuDesktopLayout>
              </AyuSidebarLayout>
            </template>
          </AyuSplitLayout>
          <AyuBentoLayout preset="balanced" gap="sm" :sticky-header="false" show-bottom-nav="never" min-height="80px">
            <template #hero>
              <AyuText variant="label-sm" tone="strong">BentoLayout hero</AyuText>
            </template>
            <template #secondary>
              <AyuText variant="label-sm" tone="muted">BentoLayout tile</AyuText>
            </template>
          </AyuBentoLayout>
        </div>
      </AyuCollapsible>
      <AyuStatusBar variant="surface" density="compact">
        <template #left>
          <AyuText variant="code-sm" tone="muted">{{ releaseVersion }}</AyuText>
          <AyuText variant="label-sm" tone="muted">{{ selection.length }} env selected</AyuText>
        </template>
        <template #right>
          <AyuText variant="label-sm" tone="muted">Ayu Radix Ready</AyuText>
        </template>
      </AyuStatusBar>
    </AyuCard>

    <!-- New release -->
    <AyuDialog v-model="newOpen" title="New release" description="It becomes the target release for the console.">
      <form id="pg-new-release" class="pg-stack" @submit.prevent="createRelease">
        <AyuInput v-model="newVersion" label="Version" mono :error="newVersionError" helper-text="Semantic version, without the v" />
        <AyuInput v-model="newSummary" label="Summary" placeholder="What changed?" />
      </form>
      <template #footer="{ close }">
        <AyuButton variant="secondary" @click="close">Cancel</AyuButton>
        <AyuButton type="submit" form="pg-new-release" variant="primary" :disabled="Boolean(newVersionError)">Create release</AyuButton>
      </template>
    </AyuDialog>

    <!-- Decommission confirmation -->
    <AyuDialog
      v-model="removeOpen"
      variant="alert"
      title="Decommission environments?"
      :description="`This removes ${selection.map((e) => e.name).join(', ')} from the console.`"
    >
      <template #footer="{ close }">
        <AyuButton variant="secondary" @click="close">Cancel</AyuButton>
        <AyuButton variant="destructive" @click="removeSelection">Decommission</AyuButton>
      </template>
    </AyuDialog>

    <!-- Shortcuts drawer -->
    <AyuDialog
      v-model="helpOpen"
      variant="drawer"
      title="Keyboard shortcuts"
      description="They work while focus is inside the console and outside a text field."
    >
      <div class="pg-stack">
        <div v-for="item in shortcutHelp" :key="item.key" class="pg-head">
          <AyuText variant="body-md">{{ item.label }}</AyuText>
          <AyuKbd size="md">{{ item.key }}</AyuKbd>
        </div>
      </div>
    </AyuDialog>
  </section>
</template>

<style scoped>
.pg {
  container-type: inline-size;
}

.pg,
.pg-col {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  min-width: 0;
}

.pg-no-m {
  margin: 0;
}

.pg-bar {
  overflow: visible;
}

.pg-shell-card {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.pg-shells {
  padding-top: var(--space-2);
}

/* Keep open menus above the cards below. The extra classes outrank the z-index
   Card sets on hover and focus, which would otherwise tie with a hovered card. */
.pg .pg-bar.ayu-card {
  z-index: 16;
}

.pg-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.pg-bar__end {
  margin-left: auto;
}

.pg-owner {
  padding: 0;
  border: none;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--text-strong);
  text-decoration: underline dotted;
  text-underline-offset: 4px;
  cursor: pointer;
}

.pg-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-3);
}

.pg-stat {
  gap: var(--space-2);
}

.pg-stat--active {
  border-color: var(--accent-primary);
}

.pg-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
  align-items: start;
}

@container (min-width: 900px) {
  .pg-grid {
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  }
}

.pg-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.pg-filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-3);
}

.pg-toolbar {
  align-self: flex-start;
  max-width: 100%;
}

.pg-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-6);
  border-radius: var(--radius-panel);
  border: var(--border-width-thin) dashed var(--border-default);
}

.pg-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.pg-stack-sm {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.pg-indent {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-left: var(--space-5);
}

.pg-log {
  list-style: none;
  margin: 0;
  padding: var(--space-1) var(--space-3);
}

.pg-log__row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding-block: var(--space-2);
  border-top: var(--border-width-thin) solid var(--border-subtle);
}

.pg-log__row:first-child {
  border-top: none;
}

.pg-log__text {
  flex: 1;
  min-width: 0;
}

.pg-log__empty {
  padding: var(--space-5);
  text-align: center;
}

.pg-stage {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  height: 100%;
  padding: var(--space-4);
  background-size: cover;
  background-position: center;
}

.pg-command {
  position: relative;
}

.pg-command__copy {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
}

.pg-run {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.pg-run > :last-child {
  flex: 1;
}
</style>
