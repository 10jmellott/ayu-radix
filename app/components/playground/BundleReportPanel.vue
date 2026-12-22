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

const ASSET_FILTERS: Record<AssetFilter, (asset: BundleReport['assets'][number]) => boolean> = {
  all: () => true,
  entry: (a) => a.initial,
  lazy: (a) => a.kind.startsWith('lazy-'),
  css: (a) => a.kind.endsWith('-css'),
  image: (a) => a.kind === 'image',
}

const assetRows = computed(() =>
  report.value.assets.filter(ASSET_FILTERS[assetFilter.value]).map((a) => ({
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

const KIND_BADGES: Partial<Record<BundleAssetKind, { label: string; tone: AyuBadgeTone }>> = {
  'entry-js': { label: 'Entry JS', tone: 'primary' },
  'lazy-js': { label: 'Lazy JS', tone: 'success' },
  'entry-css': { label: 'Entry CSS', tone: 'secondary' },
  'lazy-css': { label: 'Lazy CSS', tone: 'tertiary' },
  image: { label: 'Image', tone: 'warning' },
  html: { label: 'HTML', tone: 'neutral' },
}

function kindBadge(kind: unknown) {
  return KIND_BADGES[kind as BundleAssetKind] ?? { label: 'Asset', tone: 'neutral' as const }
}

const kpis = computed(() => {
  const s = report.value.summary
  return [
    {
      label: 'INITIAL LOAD (GZIP)',
      badge: { text: 'First Paint', tone: 'primary' as const, pill: true },
      value: formatBytes(s.initialGzipBytes),
      detail: `${formatBytes(s.initialJsGzipBytes)} JS · ${formatBytes(s.entryCssGzipBytes)} CSS`,
    },
    {
      label: 'DEFERRED LAZY CHUNKS',
      badge: { text: 'On Demand', tone: 'success' as const, pill: true },
      value: formatBytes(s.lazyJsGzipBytes + s.lazyCssGzipBytes),
      detail: `${formatBytes(s.lazyJsGzipBytes)} JS · ${formatBytes(s.lazyCssGzipBytes)} CSS`,
    },
    {
      label: 'TOTAL WEB BUNDLE',
      badge: { text: `${s.totalAssets} files`, tone: 'info' as const, mono: true },
      value: formatBytes(s.totalGzipBytes),
      detail: `${formatBytes(s.totalBrotliBytes)} Brotli · ${formatBytes(s.totalRawBytes)} Raw`,
    },
    {
      label: 'SOURCE FOOTPRINT',
      badge: { text: reportSource.value, tone: 'neutral' as const, mono: true },
      value: `${s.totalSourceFiles} files`,
      detail: `${s.totalSourceLines.toLocaleString()} lines · ${formatBytes(s.totalSourceBytes)}`,
    },
  ]
})

// Breakdown bars
const breakdownBars = computed(() => {
  const s = report.value.summary
  return [
    { label: 'Initial JS (entry chunks)', bytes: s.initialJsGzipBytes, tone: 'primary' as const },
    { label: 'Lazy JS (on-demand tabs)', bytes: s.lazyJsGzipBytes, tone: 'success' as const },
    { label: 'Entry CSS (tokens & shell)', bytes: s.entryCssGzipBytes, tone: 'secondary' as const },
    { label: 'Lazy CSS (deferred tabs)', bytes: s.lazyCssGzipBytes, tone: 'primary' as const },
    { label: 'Static Images & Icons', bytes: s.imageGzipBytes, tone: 'warning' as const },
  ].map((bar) => ({ ...bar, pct: pct(bar.bytes, s.totalGzipBytes) }))
})

// Project files filter
type FileFilter = 'all' | ProjectFileCategory
const fileCategory = ref<FileFilter>('all')
const fileSearch = ref('')

const CATEGORY_BADGES: Record<ProjectFileCategory, { label: string; tone: AyuBadgeTone }> = {
  'design-system': { label: 'Design System', tone: 'primary' },
  primitives: { label: 'UI Primitives', tone: 'secondary' },
  playground: { label: 'Playground', tone: 'tertiary' },
  composables: { label: 'Composables', tone: 'info' },
  'tooling-tests': { label: 'Tooling & Tests', tone: 'neutral' },
}

const fileCategoryOptions = computed(() => [
  { value: 'all', label: `All (${report.value.projectFiles.length})` },
  { value: 'design-system', label: 'Design System' },
  { value: 'primitives', label: 'Primitives' },
  { value: 'playground', label: 'Playground' },
  { value: 'composables', label: 'Composables' },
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
</script>

<template>
  <div class="br-root">
    <!-- Auto-generation callout -->
    <AyuCallout tone="info" variant="surface" title="Auto-Generated Build & Architecture Telemetry">
      Metrics below are computed directly from <AyuCode>.output/public</AyuCode> and the live source tree via <AyuCode>scripts/generate-bundle-report.mjs</AyuCode> (runs automatically on <AyuCode>pnpm generate</AyuCode> / <AyuCode>pnpm build</AyuCode> or on demand via <AyuCode>pnpm report:bundle</AyuCode>). Last generated: <AyuText variant="code-sm" tone="strong">{{ formattedDate }}</AyuText>.
    </AyuCallout>

    <!-- KPI Strip -->
    <div class="br-kpi-grid">
      <AyuCard v-for="kpi in kpis" :key="kpi.label" variant="elevated" padding="sm">
        <div class="br-kpi">
          <div class="br-kpi__top">
            <AyuText variant="label-sm" tone="muted">{{ kpi.label }}</AyuText>
            <AyuBadge :tone="kpi.badge.tone" :pill="kpi.badge.pill" :mono="kpi.badge.mono">
              {{ kpi.badge.text }}
            </AyuBadge>
          </div>
          <AyuText variant="headline-md" tone="strong" tabular>{{ kpi.value }}</AyuText>
          <AyuText variant="code-sm" tone="muted" tabular>{{ kpi.detail }}</AyuText>
        </div>
      </AyuCard>
    </div>

    <!-- Breakdown + Optimizations -->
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
          <AyuBadge :tone="kindBadge(value).tone">
            {{ kindBadge(value).label }}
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
            Auto-indexed source inventory across design tokens, primitives, playground views, and tests.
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
          <AyuBadge :tone="CATEGORY_BADGES[value as ProjectFileCategory].tone">
            {{ CATEGORY_BADGES[value as ProjectFileCategory].label }}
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
