<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  BUNDLE_REPORT_FALLBACK,
  type BundleAssetKind,
  type BundleReport,
  type ProjectFileCategory,
} from '~/data/bundleReport.generated'
import type { AyuBadgeTone } from '~/components/ayu/Badge.vue'

const report = ref<BundleReport>(BUNDLE_REPORT_FALLBACK)
const reportSource = ref<'static' | 'live'>('static')
const reportUrl = useAssetUrl('bundle-report.json')

onMounted(async () => {
  try {
    const res = await fetch(reportUrl, { cache: 'no-store' })
    if (res.ok) {
      const json = (await res.json()) as BundleReport
      if (json && json.summary && Array.isArray(json.projectFiles)) {
        report.value = json
        reportSource.value = 'live'
      }
    }
  } catch {
    // Keep typed fallback snapshot
  }
})

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${bytes} B`
}

function pct(part: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((part / total) * 100)
}

const formattedDate = computed(() => {
  try {
    return new Date(report.value.generatedAt).toLocaleString()
  } catch {
    return report.value.generatedAt
  }
})

// Asset filter
type AssetFilter = 'all' | 'entry' | 'lazy' | 'css' | 'image'
const assetFilter = ref<AssetFilter>('all')
const assetFilterOptions = [
  { value: 'all', label: 'All' },
  { value: 'entry', label: 'Initial' },
  { value: 'lazy', label: 'Lazy' },
  { value: 'css', label: 'CSS' },
  { value: 'image', label: 'Images' },
]

const filteredAssets = computed(() => {
  return report.value.assets.filter((a) => {
    if (assetFilter.value === 'all') return true
    if (assetFilter.value === 'entry') return a.initial
    if (assetFilter.value === 'lazy') return a.kind === 'lazy-js' || a.kind === 'lazy-css'
    if (assetFilter.value === 'css') return a.kind === 'entry-css' || a.kind === 'lazy-css'
    if (assetFilter.value === 'image') return a.kind === 'image'
    return true
  })
})

const assetRows = computed(() =>
  filteredAssets.value.map((a) => ({
    id: a.path,
    path: a.path,
    kind: a.kind,
    raw: formatBytes(a.rawBytes),
    gzip: formatBytes(a.gzipBytes),
    brotli: formatBytes(a.brotliBytes),
    share: pct(a.gzipBytes, report.value.summary.totalGzipBytes),
  }))
)

const assetColumns = [
  { key: 'path', label: 'Output Asset', mono: true },
  { key: 'kind', label: 'Chunk Type' },
  { key: 'raw', label: 'Raw', mono: true },
  { key: 'gzip', label: 'Gzip', mono: true },
  { key: 'brotli', label: 'Brotli', mono: true },
  { key: 'share', label: 'Share' },
]

function kindBadgeTone(kind: BundleAssetKind): AyuBadgeTone {
  switch (kind) {
    case 'entry-js': return 'primary'
    case 'lazy-js': return 'success'
    case 'entry-css': return 'secondary'
    case 'lazy-css': return 'tertiary'
    case 'image': return 'warning'
    default: return 'neutral'
  }
}

function kindLabel(kind: BundleAssetKind): string {
  switch (kind) {
    case 'entry-js': return 'Entry JS'
    case 'lazy-js': return 'Lazy JS'
    case 'entry-css': return 'Entry CSS'
    case 'lazy-css': return 'Lazy CSS'
    case 'image': return 'Image'
    case 'html': return 'HTML'
    default: return 'Asset'
  }
}

// Breakdown bars
const breakdownBars = computed(() => {
  const s = report.value.summary
  const total = Math.max(1, s.totalGzipBytes)
  return [
    { label: 'Initial JS (entry chunks)', bytes: s.initialJsGzipBytes, pct: pct(s.initialJsGzipBytes, total), tone: 'primary' as const },
    { label: 'Lazy JS (on-demand tabs)', bytes: s.lazyJsGzipBytes, pct: pct(s.lazyJsGzipBytes, total), tone: 'success' as const },
    { label: 'Entry CSS (tokens & shell)', bytes: s.entryCssGzipBytes, pct: pct(s.entryCssGzipBytes, total), tone: 'secondary' as const },
    { label: 'Lazy CSS (deferred tabs)', bytes: s.lazyCssGzipBytes, pct: pct(s.lazyCssGzipBytes, total), tone: 'primary' as const },
    { label: 'Static Images & Icons', bytes: s.imageGzipBytes, pct: pct(s.imageGzipBytes, total), tone: 'warning' as const },
  ]
})

// Project files filter
type FileFilter = 'all' | ProjectFileCategory
const fileCategory = ref<FileFilter>('all')
const fileSearch = ref('')

const CATEGORY_LABELS: Record<ProjectFileCategory, string> = {
  'design-system': 'Design System',
  primitives: 'UI Primitives',
  playground: 'Playground',
  composables: 'Composables',
  'tauri-backend': 'Tauri Rust',
  'tooling-tests': 'Tooling & Tests',
}

const fileCategoryOptions = computed(() => [
  { value: 'all', label: `All (${report.value.projectFiles.length})` },
  { value: 'design-system', label: 'Design System' },
  { value: 'primitives', label: 'Primitives' },
  { value: 'playground', label: 'Playground' },
  { value: 'composables', label: 'Composables' },
  { value: 'tauri-backend', label: 'Tauri Rust' },
  { value: 'tooling-tests', label: 'Tooling & Tests' },
])

const filteredProjectFiles = computed(() => {
  const q = fileSearch.value.trim().toLowerCase()
  return report.value.projectFiles.filter((f) => {
    const matchCat = fileCategory.value === 'all' || f.category === fileCategory.value
    const matchQ =
      !q ||
      f.path.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q)
    return matchCat && matchQ
  })
})

const fileRows = computed(() =>
  filteredProjectFiles.value.map((f) => ({
    id: f.path,
    path: f.path,
    category: f.category,
    description: f.description,
    lines: `${f.lines}`,
    size: formatBytes(f.bytes),
  }))
)

const fileColumns = [
  { key: 'path', label: 'File Path', mono: true },
  { key: 'category', label: 'Area' },
  { key: 'description', label: 'Role' },
  { key: 'lines', label: 'Lines', mono: true },
  { key: 'size', label: 'Size', mono: true },
]

function categoryBadgeTone(cat: ProjectFileCategory): AyuBadgeTone {
  switch (cat) {
    case 'design-system': return 'primary'
    case 'primitives': return 'secondary'
    case 'playground': return 'tertiary'
    case 'composables': return 'info'
    case 'tauri-backend': return 'warning'
    default: return 'neutral'
  }
}

const tauriDataItems = computed(() =>
  report.value.tauriArtifacts.map((item) => ({
    label: item.label,
    value: `${formatBytes(item.bytes)} (${item.path.split('/').pop()})`,
    mono: true,
    badgeTone: item.kind === 'binary' ? ('primary' as const) : ('success' as const),
  }))
)
</script>

<template>
  <div class="br-root">
    <!-- Auto-generation callout -->
    <AyuCallout tone="info" variant="surface" title="Auto-Generated Build & Architecture Telemetry">
      Metrics below are computed directly from <AyuCode>.output/public</AyuCode>, <AyuCode>src-tauri/target/release</AyuCode>, and the live source tree via <AyuCode>scripts/generate-bundle-report.mjs</AyuCode> (runs automatically on <AyuCode>pnpm generate</AyuCode> / <AyuCode>pnpm build</AyuCode> or on demand via <AyuCode>pnpm report:bundle</AyuCode>). Last generated: <AyuText variant="code-sm" tone="strong">{{ formattedDate }}</AyuText>.
    </AyuCallout>

    <!-- KPI Strip -->
    <div class="br-kpi-grid">
      <AyuCard variant="elevated" padding="sm">
        <div class="br-kpi">
          <div class="br-kpi__top">
            <AyuText variant="label-sm" tone="muted">INITIAL LOAD (GZIP)</AyuText>
            <AyuBadge tone="primary" pill>First Paint</AyuBadge>
          </div>
          <AyuText variant="headline-md" tone="strong" tabular>
            {{ formatBytes(report.summary.initialGzipBytes) }}
          </AyuText>
          <AyuText variant="code-sm" tone="muted" tabular>
            {{ formatBytes(report.summary.initialJsGzipBytes) }} JS · {{ formatBytes(report.summary.entryCssGzipBytes) }} CSS
          </AyuText>
        </div>
      </AyuCard>

      <AyuCard variant="elevated" padding="sm">
        <div class="br-kpi">
          <div class="br-kpi__top">
            <AyuText variant="label-sm" tone="muted">DEFERRED LAZY CHUNKS</AyuText>
            <AyuBadge tone="success" pill>On Demand</AyuBadge>
          </div>
          <AyuText variant="headline-md" tone="strong" tabular>
            {{ formatBytes(report.summary.lazyJsGzipBytes + report.summary.lazyCssGzipBytes) }}
          </AyuText>
          <AyuText variant="code-sm" tone="muted" tabular>
            {{ formatBytes(report.summary.lazyJsGzipBytes) }} JS · {{ formatBytes(report.summary.lazyCssGzipBytes) }} CSS
          </AyuText>
        </div>
      </AyuCard>

      <AyuCard variant="elevated" padding="sm">
        <div class="br-kpi">
          <div class="br-kpi__top">
            <AyuText variant="label-sm" tone="muted">TOTAL WEB BUNDLE</AyuText>
            <AyuBadge tone="info" mono>{{ report.summary.totalAssets }} files</AyuBadge>
          </div>
          <AyuText variant="headline-md" tone="strong" tabular>
            {{ formatBytes(report.summary.totalGzipBytes) }}
          </AyuText>
          <AyuText variant="code-sm" tone="muted" tabular>
            {{ formatBytes(report.summary.totalBrotliBytes) }} Brotli · {{ formatBytes(report.summary.totalRawBytes) }} Raw
          </AyuText>
        </div>
      </AyuCard>

      <AyuCard variant="elevated" padding="sm">
        <div class="br-kpi">
          <div class="br-kpi__top">
            <AyuText variant="label-sm" tone="muted">SOURCE FOOTPRINT</AyuText>
            <AyuBadge tone="neutral" mono>{{ reportSource }}</AyuBadge>
          </div>
          <AyuText variant="headline-md" tone="strong" tabular>
            {{ report.summary.totalSourceFiles }} files
          </AyuText>
          <AyuText variant="code-sm" tone="muted" tabular>
            {{ report.summary.totalSourceLines.toLocaleString() }} lines · {{ formatBytes(report.summary.totalSourceBytes) }}
          </AyuText>
        </div>
      </AyuCard>
    </div>

    <!-- Breakdown + Optimizations / Tauri -->
    <div class="br-two-col">
      <AyuCard variant="elevated">
        <header class="br-head">
          <div class="br-titles">
            <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">
              Gzip Bundle Breakdown
            </AyuText>
            <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
              Proportional share across entry JS, lazy-loaded tabs, CSS, and static media.
            </AyuText>
          </div>
          <AyuBadge tone="neutral" mono>{{ formatBytes(report.summary.imageRawBytes) }} media</AyuBadge>
        </header>

        <div class="br-bars">
          <div v-for="bar in breakdownBars" :key="bar.label" class="br-bar-row">
            <div class="br-bar-meta">
              <AyuText variant="label-md" tone="strong">{{ bar.label }}</AyuText>
              <AyuText variant="code-sm" tone="muted" tabular>
                {{ formatBytes(bar.bytes) }} ({{ bar.pct }}%)
              </AyuText>
            </div>
            <AyuProgress :value="bar.pct" :tone="bar.tone" />
          </div>
        </div>
      </AyuCard>

      <div class="br-side-stack">
        <AyuCard variant="elevated">
          <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">
            Performance &amp; Size Optimizations
          </AyuText>
          <div class="br-opt-list">
            <div v-for="opt in report.optimizations" :key="opt.title" class="br-opt-item">
              <AyuText variant="label-md" tone="strong">{{ opt.title }}</AyuText>
              <AyuText variant="body-sm" tone="muted">{{ opt.detail }}</AyuText>
            </div>
          </div>
        </AyuCard>

        <AyuCard v-if="tauriDataItems.length > 0" variant="elevated">
          <header class="br-head">
            <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">
              Tauri v2 Release Artifacts
            </AyuText>
            <AyuBadge tone="warning" mono>LTO · strip · opt-s</AyuBadge>
          </header>
          <AyuDataList :items="tauriDataItems" size="1" />
        </AyuCard>
      </div>
    </div>

    <!-- Production Assets Table -->
    <AyuCard variant="elevated">
      <header class="br-head">
        <div class="br-titles">
          <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">
            Production Output Assets
          </AyuText>
          <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
            Exact raw, gzip (level 9), and brotli sizes measured from .output/public.
          </AyuText>
        </div>
        <AyuToggleGroup
          v-model="assetFilter"
          size="sm"
          :options="assetFilterOptions"
          aria-label="Filter build assets"
        />
      </header>

      <AyuTable
        compact
        striped
        :columns="assetColumns"
        :rows="assetRows"
      >
        <template #cell-kind="{ value }">
          <AyuBadge :tone="kindBadgeTone(value as BundleAssetKind)" variant="soft">
            {{ kindLabel(value as BundleAssetKind) }}
          </AyuBadge>
        </template>
        <template #cell-share="{ value }">
          <AyuText variant="code-sm" tone="muted" tabular>{{ value }}%</AyuText>
        </template>
      </AyuTable>
    </AyuCard>

    <!-- Key Project Files Explorer -->
    <AyuCard variant="elevated">
      <header class="br-head">
        <div class="br-titles">
          <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">
            Key Project Files
          </AyuText>
          <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
            Auto-indexed source inventory across design tokens, primitives, playground views, Tauri Rust, and tests.
          </AyuText>
        </div>
        <div class="br-file-search">
          <AyuInput
            v-model="fileSearch"
            type="search"
            size="sm"
            icon="search"
            placeholder="Filter files or roles..."
            aria-label="Filter project files"
          />
        </div>
      </header>

      <AyuToggleGroup
        v-model="fileCategory"
        size="sm"
        :options="fileCategoryOptions"
        aria-label="Filter files by architectural area"
      />

      <AyuTable
        compact
        striped
        :columns="fileColumns"
        :rows="fileRows"
      >
        <template #cell-category="{ value }">
          <AyuBadge :tone="categoryBadgeTone(value as ProjectFileCategory)" variant="soft">
            {{ CATEGORY_LABELS[value as ProjectFileCategory] }}
          </AyuBadge>
        </template>
      </AyuTable>
    </AyuCard>
  </div>
</template>

<style scoped>
.br-root {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.no-m {
  margin: 0;
}

.br-kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-4);
}

.br-kpi {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.br-kpi__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.br-two-col {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-5);
  align-items: start;
}

@media (min-width: 1024px) {
  .br-two-col {
    grid-template-columns: 7fr 5fr;
  }
}

.br-side-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.br-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.br-titles {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  flex: 1;
  min-width: 220px;
}

.br-bars {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.br-bar-row {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.br-bar-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.br-opt-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.br-opt-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-subtle);
}

.br-file-search {
  width: min(260px, 100%);
}
</style>
