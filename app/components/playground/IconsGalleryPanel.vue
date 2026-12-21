<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useToast } from '~/composables/useToast'
import {
  ICONIFY_CATEGORY_OPTIONS,
  ICONIFY_SETS,
  type IconifyCategory,
  type IconifySetMeta,
} from '~/data/iconifySets'

type FilterCategory = 'all' | IconifyCategory
type IconSizeKey = '18' | '24' | '32'
type IconToneKey = 'default' | 'strong' | 'primary' | 'secondary'

interface IconifyCollectionResponse {
  prefix?: string
  total?: number
  uncategorized?: string[]
  categories?: Record<string, string[]>
}

interface IconifySearchResponse {
  icons?: string[]
  total?: number
}

const PAGE_SIZE = 96
const SEARCH_LIMIT = 48
const SEARCH_DEBOUNCE_MS = 280

const collectionCache = new Map<string, string[]>()

const { push } = useToast()

// Overview mode state
const activeCategory = ref<FilterCategory>('all')
const overviewQuery = ref('')
const liveSearchIcons = ref<string[]>([])
const liveSearchLoading = ref(false)
const liveSearchSource = ref<'idle' | 'live' | 'offline'>('idle')

// Set browser mode state
const selectedSet = ref<IconifySetMeta | null>(null)
const setSearchQuery = ref('')
const previewSize = ref<IconSizeKey>('24')
const previewTone = ref<IconToneKey>('default')
const visibleLimit = ref(PAGE_SIZE)
const setIcons = ref<string[]>([])
const setCollectionLoading = ref(false)
const setCollectionSource = ref<'curated' | 'live' | 'offline'>('curated')

// Shared Inspector state (works from both Overview live search & Set browser)
const selectedIconId = ref<string | null>(null)

const sizeOptions = [
  { value: '18', label: '18px' },
  { value: '24', label: '24px' },
  { value: '32', label: '32px' },
]

const toneOptions = [
  { value: 'default', label: 'Default' },
  { value: 'strong', label: 'Strong' },
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
]

const TONE_COLOR_VARS: Record<IconToneKey, string> = {
  default: 'var(--text-primary)',
  strong: 'var(--text-strong)',
  primary: 'var(--accent-primary)',
  secondary: 'var(--accent-secondary)',
}

const activeToneColor = computed(() => TONE_COLOR_VARS[previewTone.value])

const previewIconStyle = computed(() => ({
  width: `calc(${previewSize.value}px * var(--ayu-scaling))`,
  height: `calc(${previewSize.value}px * var(--ayu-scaling))`,
  color: activeToneColor.value,
}))

const inspectorPreviewStyle = computed(() => ({
  color: activeToneColor.value,
}))

// Filtered curated sets in Overview mode
const filteredSets = computed(() => {
  const q = overviewQuery.value.trim().toLowerCase()
  return ICONIFY_SETS.filter((set) => {
    const matchCategory = activeCategory.value === 'all' || set.category === activeCategory.value
    if (!matchCategory) return false
    if (!q) return true
    return (
      set.name.toLowerCase().includes(q) ||
      set.prefix.toLowerCase().includes(q) ||
      set.description.toLowerCase().includes(q) ||
      set.author.toLowerCase().includes(q) ||
      set.sampleIcons.some((icon) => icon.toLowerCase().includes(q))
    )
  })
})

const isGlobalSearchActive = computed(() => overviewQuery.value.trim().length >= 2)

// Instant offline fallback search across all 12 curated sets' sampleIcons
const localFallbackIcons = computed<string[]>(() => {
  const q = overviewQuery.value.trim().toLowerCase()
  if (q.length < 2) return []

  const tokens = q.split(/[\s:_-]+/).filter(Boolean)
  const matches: string[] = []
  for (const set of ICONIFY_SETS) {
    if (activeCategory.value !== 'all' && set.category !== activeCategory.value) continue
    for (const icon of set.sampleIcons) {
      const fullId = `${set.prefix}:${icon}`
      const haystack = `${fullId} ${set.name}`.toLowerCase()
      if (tokens.every((t) => haystack.includes(t))) {
        matches.push(fullId)
      }
      if (matches.length >= SEARCH_LIMIT) return matches
    }
  }
  return matches
})

const globalSearchResults = computed<string[]>(() => {
  if (!isGlobalSearchActive.value) return []
  if (liveSearchSource.value === 'live' && liveSearchIcons.value.length > 0) {
    return liveSearchIcons.value
  }
  return localFallbackIcons.value
})

// Filtered icons in Set Browser mode
const filteredSetIcons = computed<string[]>(() => {
  const q = setSearchQuery.value.trim().toLowerCase()
  if (!q) return setIcons.value
  const tokens = q.split(/[\s_-]+/).filter(Boolean)
  return setIcons.value.filter((name) => {
    const lower = name.toLowerCase()
    return tokens.every((t) => lower.includes(t))
  })
})

const visibleSetIcons = computed<string[]>(() =>
  filteredSetIcons.value.slice(0, visibleLimit.value)
)

const remainingSetIcons = computed<number>(() =>
  Math.max(0, filteredSetIcons.value.length - visibleSetIcons.value.length)
)

// Inspector snippets
const selectedIconMeta = computed(() => {
  if (!selectedIconId.value) return null
  const [prefix, ...rest] = selectedIconId.value.split(':')
  const iconName = rest.join(':')
  const curatedSet = ICONIFY_SETS.find((s) => s.prefix === prefix) ?? null
  return {
    fullId: selectedIconId.value,
    prefix: prefix ?? '',
    iconName,
    curatedSet,
    nuxtIconSnippet: `<Icon name="${selectedIconId.value}" />`,
    ayuIconSnippet: `<AyuIcon name="${selectedIconId.value}" />`,
  }
})

// AbortControllers & timers
let searchTimer: ReturnType<typeof setTimeout> | null = null
let searchController: AbortController | null = null
let collectionController: AbortController | null = null

function cancelSearchFetch() {
  if (searchTimer) {
    clearTimeout(searchTimer)
    searchTimer = null
  }
  if (searchController) {
    searchController.abort()
    searchController = null
  }
}

function cancelCollectionFetch() {
  if (collectionController) {
    collectionController.abort()
    collectionController = null
  }
}

async function fetchGlobalSearch(query: string) {
  cancelSearchFetch()
  const trimmed = query.trim()
  if (trimmed.length < 2) {
    liveSearchIcons.value = []
    liveSearchLoading.value = false
    liveSearchSource.value = 'idle'
    return
  }

  liveSearchLoading.value = true
  searchController = new AbortController()
  const { signal } = searchController

  try {
    const url = `https://api.iconify.design/search?query=${encodeURIComponent(trimmed)}&limit=${SEARCH_LIMIT}`
    const response = await fetch(url, { signal })
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    const payload = (await response.json()) as IconifySearchResponse
    const icons = Array.isArray(payload.icons) ? payload.icons : []
    liveSearchIcons.value = icons
    liveSearchSource.value = 'live'
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') return
    liveSearchIcons.value = []
    liveSearchSource.value = 'offline'
  } finally {
    if (!signal.aborted) {
      liveSearchLoading.value = false
    }
  }
}

watch(overviewQuery, (nextQuery) => {
  cancelSearchFetch()
  const trimmed = nextQuery.trim()
  if (trimmed.length < 2) {
    liveSearchIcons.value = []
    liveSearchLoading.value = false
    liveSearchSource.value = 'idle'
    return
  }
  liveSearchLoading.value = true
  searchTimer = setTimeout(() => {
    void fetchGlobalSearch(trimmed)
  }, SEARCH_DEBOUNCE_MS)
})

watch(setSearchQuery, () => {
  visibleLimit.value = PAGE_SIZE
})

function extractCollectionIcons(set: IconifySetMeta, payload: IconifyCollectionResponse): string[] {
  const unique = new Set<string>(set.sampleIcons)
  if (Array.isArray(payload.uncategorized)) {
    for (const icon of payload.uncategorized) {
      if (icon) unique.add(icon)
    }
  }
  if (payload.categories && typeof payload.categories === 'object') {
    for (const list of Object.values(payload.categories)) {
      if (!Array.isArray(list)) continue
      for (const icon of list) {
        if (icon) unique.add(icon)
      }
    }
  }
  return Array.from(unique)
}

async function openSet(set: IconifySetMeta) {
  cancelCollectionFetch()
  selectedSet.value = set
  setSearchQuery.value = ''
  visibleLimit.value = PAGE_SIZE

  const cached = collectionCache.get(set.prefix)
  if (cached) {
    setIcons.value = cached
    setCollectionSource.value = 'live'
    setCollectionLoading.value = false
    return
  }

  // Instant offline-first curated render while live collection loads
  setIcons.value = [...set.sampleIcons]
  setCollectionSource.value = 'curated'
  setCollectionLoading.value = true

  collectionController = new AbortController()
  const { signal } = collectionController

  try {
    const url = `https://api.iconify.design/collection?prefix=${encodeURIComponent(set.prefix)}`
    const response = await fetch(url, { signal })
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    const payload = (await response.json()) as IconifyCollectionResponse
    const merged = extractCollectionIcons(set, payload)
    collectionCache.set(set.prefix, merged)
    if (selectedSet.value?.prefix === set.prefix) {
      setIcons.value = merged
      setCollectionSource.value = 'live'
    }
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') return
    if (selectedSet.value?.prefix === set.prefix) {
      setIcons.value = [...set.sampleIcons]
      setCollectionSource.value = 'offline'
    }
  } finally {
    if (!signal.aborted) {
      setCollectionLoading.value = false
    }
  }
}

function closeSet() {
  cancelCollectionFetch()
  selectedSet.value = null
  setSearchQuery.value = ''
  visibleLimit.value = PAGE_SIZE
}

function loadMoreIcons() {
  visibleLimit.value += PAGE_SIZE
}

function selectIcon(fullId: string) {
  selectedIconId.value = fullId
}

function shortIconName(fullId: string): string {
  const idx = fullId.indexOf(':')
  return idx >= 0 ? fullId.slice(idx + 1) : fullId
}

function iconPrefix(fullId: string): string {
  const idx = fullId.indexOf(':')
  return idx >= 0 ? fullId.slice(0, idx) : ''
}

function onCategoryChange(val: string | string[]) {
  if (typeof val === 'string') {
    activeCategory.value = val as FilterCategory
  }
}

function onSizeChange(val: string | string[]) {
  if (typeof val === 'string') {
    previewSize.value = val as IconSizeKey
  }
}

function onToneChange(val: string | string[]) {
  if (typeof val === 'string') {
    previewTone.value = val as IconToneKey
  }
}

async function copySnippet(label: string, text: string) {
  let copied = false
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      copied = true
    } catch {
      copied = false
    }
  }

  if (!copied && typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      copied = document.execCommand('copy')
      document.body.removeChild(textarea)
    } catch {
      copied = false
    }
  }

  push({
    title: copied ? `Copied ${label}` : `Snippet ready (${label})`,
    description: text,
    variant: copied ? 'success' : 'info',
    durationMs: 2600,
  })
}

function resetOverviewFilters() {
  overviewQuery.value = ''
  activeCategory.value = 'all'
}

onBeforeUnmount(() => {
  cancelSearchFetch()
  cancelCollectionFetch()
})
</script>

<template>
  <section class="icons-root" aria-label="Iconify Icon Explorer">
    <!-- ==================== OVERVIEW MODE ==================== -->
    <template v-if="!selectedSet">
      <!-- Top Filter & Live Search Bar -->
      <AyuCard variant="elevated" class="icons-toolbar-card">
        <div class="icons-toolbar-top">
          <div class="icons-intro">
            <div class="icons-title-row">
              <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">
                Iconify Explorer
              </AyuText>
              <AyuBadge tone="primary" variant="soft" mono>@nuxt/icon</AyuBadge>
            </div>
            <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
              Browse 12 curated open-source icon sets or live-search 200,000+ vector icons across Iconify.
            </AyuText>
          </div>

          <div class="icons-search-wrap">
            <AyuInput
              v-model="overviewQuery"
              type="search"
              icon="search"
              placeholder="Search sets or icons across Iconify..."
              aria-label="Search sets or icons across Iconify"
            />
          </div>
        </div>

        <div class="icons-toolbar-bottom">
          <AyuToggleGroup
            :model-value="activeCategory"
            :options="ICONIFY_CATEGORY_OPTIONS"
            aria-label="Filter icon sets by category"
            @update:model-value="onCategoryChange"
          />

          <div class="icons-status-pills">
            <AyuBadge tone="neutral" variant="outline" mono>
              {{ filteredSets.length }} / {{ ICONIFY_SETS.length }} sets
            </AyuBadge>
          </div>
        </div>
      </AyuCard>

      <!-- Global Live Search Results (when query >= 2 chars) -->
      <AyuCard v-if="isGlobalSearchActive" variant="elevated" class="icons-search-results">
        <header class="icons-section-head">
          <div class="icons-section-title">
            <AyuText as="h3" variant="title-md" tone="strong" class="no-m">
              Icons matching “{{ overviewQuery.trim() }}”
            </AyuText>
            <AyuSpinner v-if="liveSearchLoading" size="sm" label="Searching Iconify API" />
            <AyuBadge
              v-else-if="liveSearchSource === 'live'"
              tone="success"
              variant="soft"
              mono
            >
              Live API · {{ globalSearchResults.length }}
            </AyuBadge>
            <AyuBadge v-else tone="neutral" variant="soft" mono>
              Curated offline · {{ globalSearchResults.length }}
            </AyuBadge>
          </div>

          <AyuButton variant="ghost" size="sm" @click="overviewQuery = ''">
            Clear search
          </AyuButton>
        </header>

        <div v-if="globalSearchResults.length === 0 && !liveSearchLoading" class="icons-empty-inline">
          <AyuText variant="body-sm" tone="muted">
            No matching icons found for “{{ overviewQuery.trim() }}”. Try a broader term like
            <AyuCode>arrow</AyuCode>, <AyuCode>cloud</AyuCode>, or <AyuCode>code</AyuCode>.
          </AyuText>
        </div>

        <div v-else class="icons-grid icons-grid--compact">
          <button
            v-for="fullId in globalSearchResults"
            :key="fullId"
            type="button"
            class="icon-tile"
            :class="{ 'icon-tile--selected': selectedIconId === fullId }"
            :title="fullId"
            :aria-pressed="selectedIconId === fullId ? 'true' : 'false'"
            @click="selectIcon(fullId)"
          >
            <span class="icon-tile__glyph">
              <Icon :name="fullId" class="icon-tile__svg" />
            </span>
            <span class="icon-tile__name ayu-text-code-sm">{{ shortIconName(fullId) }}</span>
            <span class="icon-tile__prefix ayu-text-label-sm">{{ iconPrefix(fullId) }}</span>
          </button>
        </div>
      </AyuCard>

      <!-- Curated Icon Sets Grid -->
      <div v-if="filteredSets.length === 0" class="icons-empty">
        <AyuText variant="title-md" tone="strong">No matching icon sets</AyuText>
        <AyuText variant="body-sm" tone="muted">
          No curated sets match your current category and search filters.
        </AyuText>
        <AyuButton variant="secondary" size="sm" @click="resetOverviewFilters">
          Reset filters
        </AyuButton>
      </div>

      <div v-else class="sets-grid">
        <AyuCard
          v-for="set in filteredSets"
          :key="set.prefix"
          variant="interactive"
          class="set-card"
          @activate="openSet(set)"
        >
          <header class="set-card__head">
            <div class="set-card__title-group">
              <AyuText as="h3" variant="title-md" tone="strong" class="no-m">
                {{ set.name }}
              </AyuText>
              <AyuText as="span" variant="body-sm" tone="muted" class="set-card__author">
                by {{ set.author }}
              </AyuText>
            </div>
            <AyuBadge tone="primary" variant="soft" mono>{{ set.prefix }}</AyuBadge>
          </header>

          <AyuText as="p" variant="body-sm" tone="muted" class="no-m set-card__desc">
            {{ set.description }}
          </AyuText>

          <!-- 5-Icon Live Preview Strip -->
          <div class="set-preview-strip" :aria-label="`${set.name} preview icons`">
            <div
              v-for="iconName in set.previewIcons"
              :key="iconName"
              class="set-preview-cell"
              :title="`${set.prefix}:${iconName}`"
            >
              <Icon :name="`${set.prefix}:${iconName}`" class="set-preview-icon" />
            </div>
          </div>

          <footer class="set-card__foot">
            <div class="set-card__meta">
              <AyuText variant="label-sm" tone="strong" tabular>
                {{ set.totalLabel }}
              </AyuText>
              <AyuBadge tone="neutral" variant="outline">{{ set.license }}</AyuBadge>
            </div>
            <span class="set-card__browse ayu-text-label-sm">
              Browse
              <AyuIcon name="chevronRight" size="sm" />
            </span>
          </footer>
        </AyuCard>
      </div>
    </template>

    <!-- ==================== SET BROWSER MODE ==================== -->
    <template v-else>
      <AyuCard variant="elevated" class="set-browser-header">
        <div class="set-browser-top">
          <div class="set-browser-nav">
            <AyuButton variant="secondary" size="sm" @click="closeSet">
              <AyuIcon name="arrowRight" size="sm" class="icon-flip-x" />
              All icon sets
            </AyuButton>

            <div class="set-browser-identity">
              <div class="set-browser-title-row">
                <AyuText as="h2" variant="headline-sm" tone="strong" class="no-m">
                  {{ selectedSet.name }}
                </AyuText>
                <AyuBadge tone="primary" variant="soft" mono>{{ selectedSet.prefix }}</AyuBadge>
                <AyuBadge tone="neutral" variant="outline">{{ selectedSet.license }}</AyuBadge>
              </div>
              <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
                {{ selectedSet.description }} · {{ selectedSet.author }}
              </AyuText>
            </div>
          </div>

          <div class="set-browser-status">
            <AyuSpinner
              v-if="setCollectionLoading"
              size="sm"
              label="Loading full collection"
            />
            <AyuBadge
              v-if="setCollectionSource === 'live'"
              tone="success"
              variant="soft"
              mono
            >
              {{ setIcons.length.toLocaleString() }} icons · Live
            </AyuBadge>
            <AyuBadge
              v-else-if="setCollectionSource === 'offline'"
              tone="warning"
              variant="soft"
              mono
            >
              {{ setIcons.length }} curated · Offline
            </AyuBadge>
            <AyuBadge v-else tone="neutral" variant="soft" mono>
              {{ selectedSet.totalLabel }}
            </AyuBadge>
          </div>
        </div>

        <AyuSeparator />

        <div class="set-browser-controls">
          <div class="set-browser-search">
            <AyuInput
              v-model="setSearchQuery"
              type="search"
              icon="search"
              :placeholder="`Search ${selectedSet.name} icons...`"
              :aria-label="`Search inside ${selectedSet.name}`"
            />
          </div>

          <div class="set-browser-toggles">
            <div class="toggle-cluster">
              <AyuText variant="label-sm" tone="muted">Size</AyuText>
              <AyuToggleGroup
                :model-value="previewSize"
                :options="sizeOptions"
                size="sm"
                aria-label="Preview icon size"
                @update:model-value="onSizeChange"
              />
            </div>

            <div class="toggle-cluster">
              <AyuText variant="label-sm" tone="muted">Tone</AyuText>
              <AyuToggleGroup
                :model-value="previewTone"
                :options="toneOptions"
                size="sm"
                aria-label="Preview icon color tone"
                @update:model-value="onToneChange"
              />
            </div>
          </div>
        </div>
      </AyuCard>

      <!-- Icon Grid Result Count -->
      <div class="set-results-meta">
        <AyuText variant="body-sm" tone="muted" tabular>
          Showing {{ visibleSetIcons.length.toLocaleString() }} of
          {{ filteredSetIcons.length.toLocaleString() }}
          {{ setSearchQuery.trim() ? 'matching ' : '' }}icons
        </AyuText>
        <AyuButton
          v-if="setSearchQuery.trim()"
          variant="ghost"
          size="sm"
          @click="setSearchQuery = ''"
        >
          Clear filter
        </AyuButton>
      </div>

      <!-- Empty Search State inside Set -->
      <div v-if="visibleSetIcons.length === 0" class="icons-empty">
        <AyuText variant="title-md" tone="strong">No matching icons in {{ selectedSet.name }}</AyuText>
        <AyuText variant="body-sm" tone="muted">
          No icons matched “{{ setSearchQuery.trim() }}”. Try another keyword or clear your search.
        </AyuText>
        <AyuButton variant="secondary" size="sm" @click="setSearchQuery = ''">
          Clear search
        </AyuButton>
      </div>

      <!-- Icon Tiles Grid -->
      <template v-else>
        <div class="icons-grid">
          <button
            v-for="iconName in visibleSetIcons"
            :key="iconName"
            type="button"
            class="icon-tile"
            :class="{
              'icon-tile--selected': selectedIconId === `${selectedSet.prefix}:${iconName}`,
            }"
            :title="`${selectedSet.prefix}:${iconName}`"
            :aria-pressed="
              selectedIconId === `${selectedSet.prefix}:${iconName}` ? 'true' : 'false'
            "
            @click="selectIcon(`${selectedSet.prefix}:${iconName}`)"
          >
            <span class="icon-tile__glyph">
              <Icon
                :name="`${selectedSet.prefix}:${iconName}`"
                class="icon-tile__svg"
                :style="previewIconStyle"
              />
            </span>
            <span class="icon-tile__name ayu-text-code-sm">{{ iconName }}</span>
          </button>
        </div>

        <div v-if="remainingSetIcons > 0" class="load-more-row">
          <AyuButton variant="secondary" size="md" @click="loadMoreIcons">
            Load more ({{ Math.min(PAGE_SIZE, remainingSetIcons) }} of
            {{ remainingSetIcons.toLocaleString() }} remaining)
          </AyuButton>
        </div>
      </template>
    </template>

    <!-- ==================== INSPECTOR & COPY BAR ==================== -->
    <Transition name="inspector-fade">
      <div
        v-if="selectedIconMeta"
        class="inspector-bar"
        role="region"
        aria-label="Selected icon inspector"
      >
        <div class="inspector-main">
          <div class="inspector-preview" :style="inspectorPreviewStyle">
            <Icon :name="selectedIconMeta.fullId" class="inspector-preview-svg" />
          </div>

          <div class="inspector-info">
            <div class="inspector-id-row">
              <AyuCode size="md">{{ selectedIconMeta.fullId }}</AyuCode>
              <AyuButton
                v-if="!selectedSet && selectedIconMeta.curatedSet"
                variant="ghost"
                size="sm"
                @click="openSet(selectedIconMeta.curatedSet)"
              >
                Open {{ selectedIconMeta.curatedSet.name }}
                <AyuIcon name="chevronRight" size="sm" />
              </AyuButton>
            </div>
            <AyuText variant="body-sm" tone="muted">
              Click any snippet to copy directly to your clipboard.
            </AyuText>
          </div>
        </div>

        <div class="inspector-actions">
          <AyuButton
            variant="primary"
            size="sm"
            @click="copySnippet('<Icon /> snippet', selectedIconMeta.nuxtIconSnippet)"
          >
            <AyuIcon name="copy" size="sm" />
            &lt;Icon /&gt;
          </AyuButton>

          <AyuButton
            variant="soft"
            size="sm"
            @click="copySnippet('<AyuIcon /> snippet', selectedIconMeta.ayuIconSnippet)"
          >
            <AyuIcon name="copy" size="sm" />
            &lt;AyuIcon /&gt;
          </AyuButton>

          <AyuButton
            variant="secondary"
            size="sm"
            @click="copySnippet('Iconify ID', selectedIconMeta.fullId)"
          >
            <AyuIcon name="copy" size="sm" />
            Raw ID
          </AyuButton>

          <AyuIconButton
            variant="ghost"
            size="sm"
            aria-label="Close icon inspector"
            @click="selectedIconId = null"
          >
            <AyuIcon name="close" size="sm" />
          </AyuIconButton>
        </div>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.icons-root {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  position: relative;
}

.no-m {
  margin: 0;
}

.icon-flip-x {
  transform: scaleX(-1);
}

/* ==================== Overview Toolbar ==================== */
.icons-toolbar-card {
  gap: var(--space-4);
}

.icons-toolbar-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.icons-intro {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.icons-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.icons-search-wrap {
  width: 100%;
  max-width: 360px;
}

.icons-toolbar-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.icons-status-pills {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

/* ==================== Global Live Search Card ==================== */
.icons-search-results {
  gap: var(--space-4);
}

.icons-section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.icons-section-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.icons-empty-inline {
  padding: var(--space-4);
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) dashed var(--border-default);
}

/* ==================== Set Cards Grid ==================== */
.sets-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
}

@media (min-width: 680px) {
  .sets-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1080px) {
  .sets-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.set-card {
  gap: var(--space-3);
  height: 100%;
  justify-content: space-between;
}

/* Opt out of the interactive card's hover lift */
.set-card.ayu-card--interactive:hover {
  transform: none;
}

.set-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.set-card__title-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
  min-width: 0;
}

.set-card__author {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.set-card__desc {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.set-preview-strip {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--space-2);
  padding: var(--space-2);
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-subtle);
  transition:
    border-color var(--duration-hover) var(--ease-out-expo),
    background-color var(--duration-hover) var(--ease-out-expo);
}

.set-card:hover .set-preview-strip {
  border-color: var(--border-default);
}

.set-preview-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(40px * var(--ayu-scaling));
  border-radius: var(--radius-control);
  color: var(--text-strong);
  transition:
    color var(--duration-hover) var(--ease-out-expo),
    transform var(--duration-hover) var(--ease-out-expo);
}

.set-card:hover .set-preview-cell {
  color: var(--accent-primary);
}

.set-preview-icon {
  width: calc(22px * var(--ayu-scaling));
  height: calc(22px * var(--ayu-scaling));
  flex-shrink: 0;
}

.set-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding-top: var(--space-2);
  border-top: var(--border-width-thin) solid var(--border-subtle);
}

.set-card__meta {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.set-card__browse {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--text-muted);
  font-weight: var(--font-weight-medium);
  transition:
    color var(--duration-hover) var(--ease-out-expo),
    transform var(--duration-hover) var(--ease-out-expo);
}

.set-card:hover .set-card__browse {
  color: var(--accent-primary);
  transform: translateX(2px);
}

/* ==================== Set Browser Mode ==================== */
.set-browser-header {
  gap: var(--space-4);
}

.set-browser-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.set-browser-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-4);
  min-width: 0;
}

.set-browser-identity {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.set-browser-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.set-browser-status {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.set-browser-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.set-browser-search {
  flex: 1 1 240px;
  max-width: 380px;
}

.set-browser-toggles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4);
}

.toggle-cluster {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.set-results-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding-inline: var(--space-1);
}

/* ==================== Icon Tiles Grid ==================== */
.icons-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
  gap: var(--space-2);
}

.icons-grid--compact {
  grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
}

.icon-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: calc(92px * var(--ayu-scaling));
  padding: var(--space-3) var(--space-2);
  border-radius: var(--radius-panel);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--surface-card-bg);
  color: var(--text-primary);
  cursor: pointer;
  text-align: center;
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    transform var(--duration-state-change) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

.icon-tile:hover {
  background-color: var(--bg-hover);
  border-color: var(--border-hover);
  color: var(--text-strong);
  transform: translateY(-1px);
  box-shadow: var(--shadow-1);
}

.icon-tile:active {
  transform: translateY(0);
}

.icon-tile--selected {
  background-color: var(--accent-primary-soft);
  border-color: var(--accent-primary);
  color: var(--text-strong);
  box-shadow: var(--shadow-2);
}

.icon-tile--selected:hover {
  background-color: var(--accent-primary-soft);
  border-color: var(--accent-primary);
}

.icon-tile__glyph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: calc(32px * var(--ayu-scaling));
}

.icon-tile__svg {
  width: calc(24px * var(--ayu-scaling));
  height: calc(24px * var(--ayu-scaling));
  flex-shrink: 0;
  transition:
    width var(--duration-state-change) var(--ease-out-expo),
    height var(--duration-state-change) var(--ease-out-expo),
    color var(--duration-state-change) var(--ease-out-expo);
}

.icon-tile__name {
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-primary);
}

.icon-tile--selected .icon-tile__name {
  color: var(--text-strong);
  font-weight: var(--font-weight-medium);
}

.icon-tile__prefix {
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}

.load-more-row {
  display: flex;
  justify-content: center;
  padding-top: var(--space-2);
}

/* ==================== Empty State ==================== */
.icons-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-8) var(--space-4);
  border-radius: var(--radius-card);
  border: var(--border-width-thin) dashed var(--border-default);
  background-color: var(--surface-panel-bg);
  text-align: center;
}

/* ==================== Sticky Inspector & Copy Bar ==================== */
.inspector-bar {
  position: sticky;
  bottom: var(--space-4);
  z-index: var(--z-sticky);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-card);
  border: var(--border-width-thin) solid var(--accent-primary);
  background-color: var(--bg-elevated-translucent);
  backdrop-filter: blur(16px) saturate(1.25);
  box-shadow: var(--shadow-3);
}

.inspector-main {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.inspector-preview {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: calc(48px * var(--ayu-scaling));
  height: calc(48px * var(--ayu-scaling));
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
  flex-shrink: 0;
}

.inspector-preview-svg {
  width: calc(28px * var(--ayu-scaling));
  height: calc(28px * var(--ayu-scaling));
}

.inspector-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.inspector-id-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.inspector-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.inspector-fade-enter-active,
.inspector-fade-leave-active {
  transition:
    opacity var(--duration-surface-enter) var(--ease-out-expo),
    transform var(--duration-surface-enter) var(--ease-out-expo);
}

.inspector-fade-enter-from,
.inspector-fade-leave-to {
  opacity: 0;
  transform: translateY(var(--space-2));
}
</style>
