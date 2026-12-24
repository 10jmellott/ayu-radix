<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AyuBentoLayout from '~/components/ayu/BentoLayout.vue'
import AyuDesktopLayout from '~/components/ayu/DesktopLayout.vue'
import AyuSidebarLayout from '~/components/ayu/SidebarLayout.vue'
import AyuSiteLayout from '~/components/ayu/SiteLayout.vue'
import AyuSplitLayout from '~/components/ayu/SplitLayout.vue'
import type { BottomNavItem } from '~/components/ayu/BottomNav.vue'
import type { MenubarSection } from '~/components/ayu/Menubar.vue'
import type { SelectOption } from '~/components/ayu/Select.vue'
import type { SidebarNavSection } from '~/components/ayu/SidebarNav.vue'
import {
  AYU_ACCENTS,
  AYU_APPEARANCES,
  AYU_PANEL_BACKGROUNDS,
  AYU_RADII,
  DEFAULT_THEME_CONFIG,
  type AyuAccentColor,
  type AyuAppearance,
  type AyuPanelBackground,
  type AyuRadius,
  type AyuScaling,
} from '~/design-system/tokens'
import { useAyuTheme } from '~/composables/useAyuTheme'
import { useToast } from '~/composables/useToast'

type SiteLayoutId = 'site' | 'sidebar' | 'desktop' | 'split' | 'bento'

const LAYOUT_STORAGE_KEY = 'ayu-radix-site-layout'
const FLOATING_STORAGE_KEY = 'ayu-radix-floating-menus'
const VALID_LAYOUTS: readonly SiteLayoutId[] = ['site', 'sidebar', 'desktop', 'split', 'bento']

const {
  appearance,
  accentColor,
  radius,
  scaling,
  panelBackground,
  themeCodeSnippet,
  resetTheme,
} = useAyuTheme()

const { push } = useToast()

const activeTab = ref('playground')
const pageLayout = ref<SiteLayoutId>('site')
const floatingMenus = ref(false)
const sidebarOpen = ref(false)
const sidebarCollapsed = ref(false)
const hamburgerOpen = ref(false)
const desktopInspector = ref(true)
const desktopPanel = ref(false)

onMounted(() => {
  try {
    const saved = window.localStorage.getItem(LAYOUT_STORAGE_KEY) as SiteLayoutId | null
    if (saved && VALID_LAYOUTS.includes(saved)) {
      pageLayout.value = saved
    }
    const savedFloating = window.localStorage.getItem(FLOATING_STORAGE_KEY)
    if (savedFloating === 'true' || savedFloating === 'false') {
      floatingMenus.value = savedFloating === 'true'
    }
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
})

watch(pageLayout, (next) => {
  sidebarOpen.value = false
  hamburgerOpen.value = false
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LAYOUT_STORAGE_KEY, next)
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
})

watch(floatingMenus, (next) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(FLOATING_STORAGE_KEY, String(next))
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
})

const menuStyleOptions = [
  { value: 'docked', label: 'Docked' },
  { value: 'floating', label: 'Floating' },
]

const layoutOptions: SelectOption[] = [
  { value: 'site', label: 'Site' },
  { value: 'sidebar', label: 'Sidebar' },
  { value: 'desktop', label: 'Desktop' },
  { value: 'split', label: 'Split' },
  { value: 'bento', label: 'Bento' },
]

const layoutLabel = computed(() =>
  layoutOptions.find((o) => o.value === pageLayout.value)?.label ?? 'Site'
)

const activeLayoutComponent = computed(() => {
  if (pageLayout.value === 'sidebar') return AyuSidebarLayout
  if (pageLayout.value === 'desktop') return AyuDesktopLayout
  if (pageLayout.value === 'split') return AyuSplitLayout
  if (pageLayout.value === 'bento') return AyuBentoLayout
  return AyuSiteLayout
})

const activeLayoutProps = computed(() => {
  if (pageLayout.value === 'sidebar') {
    return {
      sidebarOpen: sidebarOpen.value,
      'onUpdate:sidebarOpen': (val: boolean) => { sidebarOpen.value = val },
      sidebarCollapsed: sidebarCollapsed.value,
      sidebarWidth: 'sm' as const,
      stickyHeader: true,
      floating: floatingMenus.value,
    }
  }
  if (pageLayout.value === 'desktop') {
    return {
      sidebarOpen: sidebarOpen.value,
      'onUpdate:sidebarOpen': (val: boolean) => { sidebarOpen.value = val },
      showInspector: desktopInspector.value,
      showPanel: desktopPanel.value,
      floating: floatingMenus.value,
    }
  }
  if (pageLayout.value === 'split') {
    return {
      ratio: '1:3' as const,
      divided: true,
      floating: floatingMenus.value,
      minHeight: '100dvh',
    }
  }
  if (pageLayout.value === 'bento') {
    return {
      preset: 'dashboard' as const,
      gap: 'md' as const,
      maxWidth: 'default' as const,
      stickyHeader: true,
      floating: floatingMenus.value,
      showBottomNav: 'mobile' as const,
      minHeight: '100dvh',
    }
  }
  return {
    maxWidth: 'default' as const,
    stickyHeader: true,
    floating: floatingMenus.value,
    showBottomNav: 'mobile' as const,
  }
})

const mainTabs = [
  { id: 'playground', label: 'Playground', icon: 'dashboard' },
  { id: 'layouts', label: 'Layouts', icon: 'layout', badge: 5 },
  { id: 'gallery', label: 'Components', icon: 'grid', badge: 48 },
  { id: 'typography', label: 'Typography', icon: 'type' },
  { id: 'tokens', label: 'Variables', icon: 'palette' },
  { id: 'bundle', label: 'Bundle', icon: 'layers' },
]

const activeTabLabel = computed(() =>
  mainTabs.find((t) => t.id === activeTab.value)?.label ?? 'Playground'
)

const sidebarSections: SidebarNavSection[] = [
  {
    id: 'explore',
    label: 'Explore',
    items: [
      { id: 'playground', label: 'Playground', icon: 'dashboard' },
      { id: 'layouts', label: 'Layouts', icon: 'layout', badge: 5 },
      { id: 'gallery', label: 'Components', icon: 'grid', badge: 48 },
    ],
  },
  {
    id: 'foundations',
    label: 'Foundations',
    items: [
      { id: 'typography', label: 'Typography', icon: 'type' },
      { id: 'tokens', label: 'Variables', icon: 'palette' },
      { id: 'bundle', label: 'Bundle', icon: 'layers' },
    ],
  },
]

const mobileBottomItems: BottomNavItem[] = [
  { id: 'playground', label: 'Play', icon: 'dashboard' },
  { id: 'layouts', label: 'Layouts', icon: 'layout', badge: 5 },
  { id: 'gallery', label: 'UI', icon: 'grid' },
  { id: 'tokens', label: 'Tokens', icon: 'palette' },
]

const desktopMenus: MenubarSection[] = [
  {
    id: 'file',
    label: 'File',
    items: [
      { id: 'copy', label: 'Copy Theme Config', shortcut: '⌘C' },
      { id: 'reset', label: 'Reset Defaults' },
    ],
  },
  {
    id: 'view',
    label: 'View',
    items: [
      { id: 'playground', label: 'Playground' },
      { id: 'layouts', label: 'Layouts' },
      { id: 'gallery', label: 'Components' },
      { id: 'inspector', label: 'Toggle Inspector', shortcut: '⌘I' },
      { id: 'panel', label: 'Toggle Panel', shortcut: '⌘J' },
    ],
  },
  {
    id: 'theme',
    label: 'Theme',
    items: [
      { id: 'light', label: 'Light' },
      { id: 'mirage', label: 'Mirage' },
      { id: 'dark', label: 'Dark' },
    ],
  },
]

const modeOptions = AYU_APPEARANCES.map((m) => ({
  value: m.id,
  label: m.label,
  icon: m.icon,
}))

const radiusOptions = AYU_RADII.map((r) => ({
  value: r.id,
  label: r.label,
}))

// The site offers fewer steps than the package's AyuScaling accepts
const SITE_SCALINGS: readonly AyuScaling[] = ['90%', '100%', '110%']

const scalingOptions = SITE_SCALINGS.map((s) => ({
  value: s,
  label: s,
}))

// A saved 95% or 105% has no button here, so fall back to the default
if (!SITE_SCALINGS.includes(scaling.value)) {
  scaling.value = DEFAULT_THEME_CONFIG.scaling
}

const panelBgOptions = AYU_PANEL_BACKGROUNDS.map((p) => ({
  value: p.id,
  label: p.label,
}))

function onDesktopMenuSelect(menuId: string, itemId: string) {
  if (menuId === 'file') {
    if (itemId === 'copy') void copyThemeConfig()
    else if (itemId === 'reset') resetAll()
    return
  }
  if (menuId === 'view') {
    if (itemId === 'inspector') desktopInspector.value = !desktopInspector.value
    else if (itemId === 'panel') desktopPanel.value = !desktopPanel.value
    else activeTab.value = itemId
    return
  }
  if (menuId === 'theme') {
    appearance.value = itemId as AyuAppearance
  }
}

function resetAll() {
  resetTheme()
  pageLayout.value = 'site'
  floatingMenus.value = false
}

async function copyThemeConfig() {
  try {
    await navigator.clipboard.writeText(themeCodeSnippet.value)
  } catch {
    push({ title: 'Copy failed', description: 'Clipboard access is unavailable here.', variant: 'error' })
    return
  }
  push({
    title: 'Theme config copied',
    description: `${appearance.value} · ${accentColor.value} · radius=${radius.value} · ${scaling.value}`,
    variant: 'success',
  })
}
</script>

<template>
  <component :is="activeLayoutComponent" v-bind="activeLayoutProps">
    <!-- Header (Site, Sidebar, Split) -->
    <template v-if="pageLayout !== 'desktop'" #header="slotProps">
      <AyuHeader
        variant="surface"
        :density="pageLayout === 'split' ? 'compact' : 'default'"
        bordered
        :floating="floatingMenus"
        :contained="pageLayout === 'site' || pageLayout === 'bento'"
      >
        <template #brand>
          <div class="app-brand">
            <div class="app-brand__mark" aria-hidden="true">
              <AyuIcon name="layers" size="md" />
            </div>
            <div class="app-brand__text">
              <AyuText as="h1" variant="title-md" tone="strong" class="no-m">Ayu Radix</AyuText>
              <AyuText variant="code-sm" tone="muted">
                Design System
              </AyuText>
            </div>
          </div>
        </template>

        <template #actions>
          <div class="app-controls">
            <AyuToggleGroup
              :model-value="appearance"
              :options="modeOptions"
              aria-label="Color palette mode"
              @update:model-value="appearance = $event as AyuAppearance"
            />

            <AyuPopover label="Customize" icon="palette" title="Theme Provider" align="right">
              <div class="customizer-stack">
                <div class="customizer-group">
                  <AyuText variant="label-sm" tone="muted">ACCENT COLOR</AyuText>
                  <div class="accent-grid" role="group" aria-label="Accent color">
                    <button
                      v-for="acc in AYU_ACCENTS"
                      :key="acc.id"
                      type="button"
                      class="accent-chip"
                      :aria-pressed="accentColor === acc.id"
                      @click="accentColor = acc.id as AyuAccentColor"
                    >
                      <span class="accent-dot" :style="{ backgroundColor: `var(${acc.cssVar})` }" />
                      <span class="ayu-text-label-sm">{{ acc.label }}</span>
                    </button>
                  </div>
                </div>

                <div class="customizer-group">
                  <AyuText variant="label-sm" tone="muted">RADIUS</AyuText>
                  <AyuToggleGroup
                    :model-value="radius"
                    :options="radiusOptions"
                    size="sm"
                    aria-label="Corner radius"
                    @update:model-value="radius = $event as AyuRadius"
                  />
                </div>

                <div class="customizer-group">
                  <AyuText variant="label-sm" tone="muted">SCALING</AyuText>
                  <AyuToggleGroup
                    :model-value="scaling"
                    :options="scalingOptions"
                    size="sm"
                    aria-label="UI scaling"
                    @update:model-value="scaling = $event as AyuScaling"
                  />
                </div>

                <div class="customizer-group">
                  <AyuText variant="label-sm" tone="muted">PANEL BACKGROUND</AyuText>
                  <AyuToggleGroup
                    :model-value="panelBackground"
                    :options="panelBgOptions"
                    size="sm"
                    aria-label="Panel background"
                    @update:model-value="panelBackground = $event as AyuPanelBackground"
                  />
                </div>

                <div class="customizer-group customizer-group--stretch">
                  <AyuSelect
                    :model-value="pageLayout"
                    :options="layoutOptions"
                    label="Page layout"
                    @update:model-value="pageLayout = $event as SiteLayoutId"
                  />
                </div>

                <div class="customizer-group">
                  <AyuText variant="label-sm" tone="muted">MENU STYLE</AyuText>
                  <AyuToggleGroup
                    :model-value="floatingMenus ? 'floating' : 'docked'"
                    :options="menuStyleOptions"
                    size="sm"
                    aria-label="Menu style"
                    @update:model-value="floatingMenus = $event === 'floating'"
                  />
                </div>

                <AyuSeparator />

                <AyuButton variant="ghost" size="sm" block @click="resetAll">
                  <AyuIcon name="rotateCcw" size="sm" />
                  <span>Reset defaults</span>
                </AyuButton>
              </div>
            </AyuPopover>

            <AyuHamburgerMenu
              v-if="pageLayout === 'site' || pageLayout === 'bento'"
              v-model="hamburgerOpen"
              side="right"
              title="Ayu Radix"
              size="sm"
              :floating="floatingMenus"
            >
              <AyuSidebarNav
                v-model="activeTab"
                :sections="sidebarSections"
                aria-label="Site navigation"
                @select="hamburgerOpen = false"
              />
            </AyuHamburgerMenu>

            <AyuIconButton
              v-else-if="pageLayout === 'sidebar' && slotProps?.isMobile"
              variant="ghost"
              size="sm"
              aria-label="Toggle sidebar navigation"
              @click="slotProps?.toggleSidebar?.()"
            >
              <AyuIcon name="menu" size="sm" />
            </AyuIconButton>
          </div>
        </template>
      </AyuHeader>
    </template>

    <!-- Desktop Layout Menubar -->
    <template v-if="pageLayout === 'desktop'" #menubar="slotProps">
      <div class="desktop-menubar-start">
        <AyuIconButton
          v-if="slotProps?.isMobile"
          variant="ghost"
          size="sm"
          aria-label="Toggle explorer sidebar"
          @click="slotProps?.toggleSidebar?.()"
        >
          <AyuIcon name="menu" size="sm" />
        </AyuIconButton>
        <div class="app-brand app-brand--compact">
          <div class="app-brand__mark app-brand__mark--sm" aria-hidden="true">
            <AyuIcon name="layers" size="sm" />
          </div>
          <AyuText as="h1" variant="label-lg" tone="strong" class="no-m">Ayu Radix</AyuText>
        </div>
        <AyuMenubar :menus="desktopMenus" @select="onDesktopMenuSelect" />
      </div>

      <div class="app-controls">
        <AyuToggleGroup
          :model-value="appearance"
          :options="modeOptions"
          size="sm"
          aria-label="Color palette mode"
          @update:model-value="appearance = $event as AyuAppearance"
        />

        <AyuPopover label="Customize" icon="palette" title="Theme Provider" align="right">
          <div class="customizer-stack">
            <div class="customizer-group">
              <AyuText variant="label-sm" tone="muted">ACCENT COLOR</AyuText>
              <div class="accent-grid" role="group" aria-label="Accent color">
                <button
                  v-for="acc in AYU_ACCENTS"
                  :key="acc.id"
                  type="button"
                  class="accent-chip"
                  :aria-pressed="accentColor === acc.id"
                  @click="accentColor = acc.id as AyuAccentColor"
                >
                  <span class="accent-dot" :style="{ backgroundColor: `var(${acc.cssVar})` }" />
                  <span class="ayu-text-label-sm">{{ acc.label }}</span>
                </button>
              </div>
            </div>

            <div class="customizer-group">
              <AyuText variant="label-sm" tone="muted">RADIUS</AyuText>
              <AyuToggleGroup
                :model-value="radius"
                :options="radiusOptions"
                size="sm"
                aria-label="Corner radius"
                @update:model-value="radius = $event as AyuRadius"
              />
            </div>

            <div class="customizer-group">
              <AyuText variant="label-sm" tone="muted">SCALING</AyuText>
              <AyuToggleGroup
                :model-value="scaling"
                :options="scalingOptions"
                size="sm"
                aria-label="UI scaling"
                @update:model-value="scaling = $event as AyuScaling"
              />
            </div>

            <div class="customizer-group">
              <AyuText variant="label-sm" tone="muted">PANEL BACKGROUND</AyuText>
              <AyuToggleGroup
                :model-value="panelBackground"
                :options="panelBgOptions"
                size="sm"
                aria-label="Panel background"
                @update:model-value="panelBackground = $event as AyuPanelBackground"
              />
            </div>

            <div class="customizer-group customizer-group--stretch">
              <AyuSelect
                :model-value="pageLayout"
                :options="layoutOptions"
                label="Page layout"
                @update:model-value="pageLayout = $event as SiteLayoutId"
              />
            </div>

            <div class="customizer-group">
              <AyuText variant="label-sm" tone="muted">MENU STYLE</AyuText>
              <AyuToggleGroup
                :model-value="floatingMenus ? 'floating' : 'docked'"
                :options="menuStyleOptions"
                size="sm"
                aria-label="Menu style"
                @update:model-value="floatingMenus = $event === 'floating'"
              />
            </div>

            <AyuSeparator />

            <AyuButton variant="ghost" size="sm" block @click="resetAll">
              <AyuIcon name="rotateCcw" size="sm" />
              <span>Reset defaults</span>
            </AyuButton>
          </div>
        </AyuPopover>
      </div>
    </template>

    <!-- Desktop Layout Toolbar -->
    <template v-if="pageLayout === 'desktop'" #toolbar>
      <AyuToolbar aria-label="Workbench controls">
        <AyuButton variant="ghost" size="sm" @click="desktopInspector = !desktopInspector">
          <AyuIcon name="panelRight" size="sm" />
          <span>Inspector</span>
        </AyuButton>
        <AyuButton variant="ghost" size="sm" @click="desktopPanel = !desktopPanel">
          <AyuIcon name="terminal" size="sm" />
          <span>Panel</span>
        </AyuButton>
        <AyuButton variant="soft" size="sm" @click="copyThemeConfig">
          <AyuIcon name="copy" size="sm" />
          <span>Copy config</span>
        </AyuButton>
      </AyuToolbar>
    </template>

    <!-- Desktop Layout Activity Bar -->
    <template v-if="pageLayout === 'desktop'" #activity-bar>
      <AyuIconButton
        v-for="tab in mainTabs"
        :key="tab.id"
        :variant="activeTab === tab.id ? 'soft' : 'ghost'"
        size="sm"
        :aria-label="tab.label"
        :aria-pressed="activeTab === tab.id"
        :title="tab.label"
        @click="activeTab = tab.id"
      >
        <AyuIcon :name="tab.icon" size="sm" />
      </AyuIconButton>
    </template>

    <!-- Sidebar (Sidebar & Desktop) -->
    <template v-if="pageLayout === 'sidebar' || pageLayout === 'desktop'" #sidebar="slotProps">
      <AyuSidebarNav
        v-model="activeTab"
        :sections="sidebarSections"
        :collapsed="pageLayout === 'sidebar' && Boolean(slotProps?.collapsed)"
        :density="pageLayout === 'desktop' ? 'compact' : 'default'"
        aria-label="Playground navigation"
        @select="slotProps?.closeSidebar?.()"
      >
        <template v-if="pageLayout === 'sidebar' && !slotProps?.isMobile" #header="{ collapsed }">
          <div class="sidebar-collapse-row" :class="{ 'sidebar-collapse-row--collapsed': collapsed }">
            <AyuIconButton
              variant="ghost"
              size="sm"
              :aria-label="sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
              :title="sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
              @click="sidebarCollapsed = !sidebarCollapsed"
            >
              <AyuIcon name="panelLeft" size="sm" />
            </AyuIconButton>
          </div>
        </template>
      </AyuSidebarNav>
    </template>

    <!-- Sidebar Layout Right Aside -->
    <template v-if="pageLayout === 'sidebar'" #aside>
      <div class="shell-side-stack">
        <div class="config-card__head">
          <AyuText variant="label-sm" tone="muted" class="config-card__eyebrow">
            ACTIVE CONFIG
          </AyuText>
          <AyuIconButton
            variant="ghost"
            size="sm"
            aria-label="Copy theme configuration"
            @click="copyThemeConfig"
          >
            <AyuIcon name="copy" size="sm" />
          </AyuIconButton>
        </div>
        <pre class="config-code ayu-text-code-sm"><code>{{ themeCodeSnippet }}</code></pre>
        <AyuSeparator />
        <div class="shell-meta-row">
          <AyuText variant="label-sm" tone="muted">Layout</AyuText>
          <AyuBadge tone="info" mono>{{ pageLayout }}</AyuBadge>
        </div>
        <div class="shell-meta-row">
          <AyuText variant="label-sm" tone="muted">Accent</AyuText>
          <AyuBadge tone="primary" mono>{{ accentColor }}</AyuBadge>
        </div>
        <div class="shell-meta-row">
          <AyuText variant="label-sm" tone="muted">Scaling</AyuText>
          <AyuBadge tone="neutral" mono>{{ scaling }}</AyuBadge>
        </div>
      </div>
    </template>

    <!-- Desktop Layout Inspector -->
    <template v-if="pageLayout === 'desktop'" #inspector>
      <div class="shell-side-stack">
        <div class="config-card__head">
          <AyuText variant="label-sm" tone="muted" class="config-card__eyebrow">
            INSPECTOR
          </AyuText>
          <AyuBadge tone="primary" mono>{{ appearance }}</AyuBadge>
        </div>
        <pre class="config-code ayu-text-code-sm"><code>{{ themeCodeSnippet }}</code></pre>
        <AyuSeparator />
        <AyuText variant="label-sm" tone="muted">ACCENT</AyuText>
        <div class="accent-grid accent-grid--compact" role="group" aria-label="Inspector accent color">
          <button
            v-for="acc in AYU_ACCENTS"
            :key="acc.id"
            type="button"
            class="accent-chip"
            :aria-pressed="accentColor === acc.id"
            @click="accentColor = acc.id as AyuAccentColor"
          >
            <span class="accent-dot" :style="{ backgroundColor: `var(${acc.cssVar})` }" />
            <span class="ayu-text-label-sm">{{ acc.label }}</span>
          </button>
        </div>
      </div>
    </template>

    <!-- Desktop Layout Output Panel -->
    <template v-if="pageLayout === 'desktop'" #panel>
      <div class="desktop-panel-output">
        <div class="config-card__head">
          <AyuText variant="label-sm" tone="muted">OUTPUT</AyuText>
          <AyuBadge tone="success" size="sm">Ready</AyuBadge>
        </div>
        <AyuText variant="code-sm" tone="muted" class="no-m">
          layout={{ pageLayout }} · view={{ activeTab }} · theme={{ appearance }} · accent={{ accentColor }} · radius={{ radius }} · scaling={{ scaling }}
        </AyuText>
      </div>
    </template>

    <!-- Desktop Layout Status Bar -->
    <template v-if="pageLayout === 'desktop'" #status-bar>
      <AyuStatusBar variant="accent" density="compact" :floating="floatingMenus">
        <template #left>
          <span class="status-inline">
            <AyuIcon name="layout" size="sm" />
            <span>{{ layoutLabel }}</span>
          </span>
          <span>{{ activeTabLabel }}</span>
        </template>
        <template #right>
          <span>{{ appearance }} · {{ accentColor }}</span>
          <span>radius={{ radius }} · {{ scaling }}</span>
        </template>
      </AyuStatusBar>
    </template>

    <!-- Split Layout Primary Pane -->
    <template v-if="pageLayout === 'split'" #primary>
      <div class="shell-side-stack">
        <AyuSidebarNav
          v-model="activeTab"
          :sections="sidebarSections"
          aria-label="Split layout navigation"
        />
        <AyuSeparator />
        <AyuCard variant="elevated" padding="sm" class="config-card">
          <div class="config-card__head">
            <AyuText variant="label-sm" tone="muted" class="config-card__eyebrow">
              ACTIVE THEME CONFIG
            </AyuText>
            <AyuIconButton
              variant="ghost"
              size="sm"
              aria-label="Copy theme configuration"
              @click="copyThemeConfig"
            >
              <AyuIcon name="copy" size="sm" />
            </AyuIconButton>
          </div>
          <pre class="config-code ayu-text-code-sm"><code>{{ themeCodeSnippet }}</code></pre>
        </AyuCard>
      </div>
    </template>

    <!-- Bento Layout Named Tile Slots -->
    <template v-if="pageLayout === 'bento'" #side>
      <div class="shell-side-stack">
        <AyuSidebarNav
          v-model="activeTab"
          :sections="sidebarSections"
          density="compact"
          aria-label="Bento layout navigation"
        />
      </div>
    </template>

    <template v-if="pageLayout === 'bento'" #hero>
      <div class="bento-hero-tile">
        <div class="bento-hero-tile__badges">
          <AyuBadge tone="primary" mono>Bento Grid</AyuBadge>
          <AyuBadge tone="neutral" mono>{{ floatingMenus ? 'floating' : 'docked' }}</AyuBadge>
        </div>
        <AyuText as="h2" variant="headline-lg" tone="strong" class="no-m">
          Interactive Ayu × Radix UI Playground
        </AyuText>
        <AyuText as="p" variant="body-md" class="hero-lead no-m">
          Switch between Ayu Light, Mirage, and Dark palettes, accent roles, corner radii, scaling, and page layouts in real time.
        </AyuText>
      </div>
    </template>

    <template v-if="pageLayout === 'bento'" #secondary>
      <div class="shell-side-stack bento-stat-tile">
        <AyuText variant="label-sm" tone="muted">SYSTEM INVENTORY</AyuText>
        <div class="bento-stat-tile__row">
          <div class="bento-stat-tile__metric">
            <AyuText variant="headline-lg" tone="strong" tabular class="no-m">48</AyuText>
            <AyuText variant="label-sm" tone="muted">Components</AyuText>
          </div>
          <div class="bento-stat-tile__metric">
            <AyuText variant="headline-lg" tone="strong" tabular class="no-m">5</AyuText>
            <AyuText variant="label-sm" tone="muted">Layouts</AyuText>
          </div>
        </div>
        <AyuBadge tone="success" dot>Tri-mode AA</AyuBadge>
      </div>
    </template>

    <template v-if="pageLayout === 'bento'" #accent>
      <div class="shell-side-stack">
        <AyuText variant="label-sm" tone="muted">ACCENT</AyuText>
        <div class="accent-grid accent-grid--compact" role="group" aria-label="Bento accent color">
          <button
            v-for="acc in AYU_ACCENTS"
            :key="acc.id"
            type="button"
            class="accent-chip"
            :aria-pressed="accentColor === acc.id"
            @click="accentColor = acc.id as AyuAccentColor"
          >
            <span class="accent-dot" :style="{ backgroundColor: `var(${acc.cssVar})` }" />
            <span class="ayu-text-label-sm">{{ acc.label }}</span>
          </button>
        </div>
      </div>
    </template>

    <template v-if="pageLayout === 'bento'" #wide>
      <div class="shell-side-stack">
        <div class="config-card__head">
          <AyuText variant="label-sm" tone="muted" class="config-card__eyebrow">
            ACTIVE THEME CONFIG
          </AyuText>
          <div class="config-card__actions">
            <AyuBadge tone="primary" mono>{{ appearance }}</AyuBadge>
            <AyuIconButton
              variant="ghost"
              size="sm"
              aria-label="Copy theme configuration"
              @click="copyThemeConfig"
            >
              <AyuIcon name="copy" size="sm" />
            </AyuIconButton>
          </div>
        </div>
        <pre class="config-code ayu-text-code-sm"><code>{{ themeCodeSnippet }}</code></pre>
      </div>
    </template>

    <!-- Main Interactive Tabs (single lazy instance shared by all 5 layouts) -->
    <AyuTabs
      v-model="activeTab"
      lazy
      :tabs="mainTabs"
      aria-label="Playground views"
    >
      <template #playground>
        <div class="playground-view">
          <section
            v-if="pageLayout !== 'bento'"
            class="hero-grid"
            :class="{ 'hero-grid--single': pageLayout !== 'site' }"
          >
            <div class="hero-copy">
              <AyuText as="h2" variant="headline-lg" tone="strong" class="no-m">
                Interactive Ayu × Radix UI Playground
              </AyuText>
              <AyuText as="p" variant="body-lg" class="hero-lead no-m">
                Switch between Ayu Light, Mirage, and Dark palettes, accent roles, corner radii, scaling, and page layouts in real time. Every primitive uses pure semantic CSS variables for crisp contrast in every mode.
              </AyuText>
            </div>

            <AyuCard v-if="pageLayout === 'site'" variant="panel" padding="sm" class="config-card">
              <div class="config-card__head">
                <AyuText variant="label-sm" tone="muted" class="config-card__eyebrow">
                  ACTIVE THEME CONFIG
                </AyuText>
                <div class="config-card__actions">
                  <AyuBadge tone="primary" mono>{{ appearance }}</AyuBadge>
                  <AyuIconButton
                    variant="ghost"
                    size="sm"
                    aria-label="Copy theme configuration"
                    @click="copyThemeConfig"
                  >
                    <AyuIcon name="copy" size="sm" />
                  </AyuIconButton>
                </div>
              </div>
              <pre class="config-code ayu-text-code-sm"><code>{{ themeCodeSnippet }}</code></pre>
            </AyuCard>
          </section>

          <LazyPlaygroundPanel />
        </div>
      </template>

      <template #layouts>
        <LazyLayoutsPanel />
      </template>

      <template #gallery>
        <LazyComponentGalleryPanel />
      </template>

      <template #typography>
        <LazyTypographyPanel />
      </template>

      <template #tokens>
        <LazyPaletteScalePanel />
      </template>

      <template #bundle>
        <LazyBundleReportPanel />
      </template>
    </AyuTabs>

    <!-- Footer (Site, Sidebar, Split, Bento) -->
    <template v-if="pageLayout === 'site' || pageLayout === 'sidebar' || pageLayout === 'bento'" #footer>
      <div class="app-footer" :class="{ 'app-footer--padded': pageLayout === 'sidebar' }">
        <AyuText variant="body-sm" tone="muted" class="no-m">
          Ayu Radix Design System · Tri-mode semantic primitives
        </AyuText>
        <div class="app-footer__meta">
          <AyuBadge tone="neutral" mono>{{ layoutLabel }}</AyuBadge>
          <AyuBadge tone="primary" mono>{{ appearance }}</AyuBadge>
        </div>
      </div>
    </template>

    <template v-else-if="pageLayout === 'split'" #footer>
      <AyuStatusBar variant="surface" density="compact" :floating="floatingMenus">
        <template #left>{{ layoutLabel }} · {{ activeTabLabel }}</template>
        <template #right>{{ appearance }} · {{ accentColor }} · radius={{ radius }}</template>
      </AyuStatusBar>
    </template>

    <!-- Mobile Bottom Navigation (Site & Bento layouts) -->
    <template v-if="pageLayout === 'site' || pageLayout === 'bento'" #bottom-nav>
      <AyuBottomNav
        v-model="activeTab"
        :items="mobileBottomItems"
        :sticky="false"
        :floating="floatingMenus"
        aria-label="Mobile site navigation"
      />
    </template>
  </component>
</template>

<style scoped>
.app-brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.app-brand--compact {
  gap: var(--space-2);
}

.app-brand__mark {
  width: var(--space-6);
  height: var(--space-6);
  border-radius: var(--radius-control);
  background-color: var(--accent-primary);
  color: var(--text-on-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.app-brand__mark--sm {
  width: calc(24px * var(--ayu-scaling));
  height: calc(24px * var(--ayu-scaling));
}

.app-brand__text {
  display: flex;
  flex-direction: column;
}

.app-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  max-width: 100%;
  min-width: 0;
}

.desktop-menubar-start {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.shell-side-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.sidebar-collapse-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-inline: var(--space-1);
}

.sidebar-collapse-row--collapsed {
  justify-content: center;
  padding-inline: 0;
}

.shell-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.bento-hero-tile {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-3);
  height: 100%;
}

.bento-hero-tile__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.bento-stat-tile {
  justify-content: space-between;
  align-items: flex-start;
  height: 100%;
}

.bento-stat-tile__row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-5);
}

.bento-stat-tile__metric {
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
}

.desktop-panel-output {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.status-inline {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}

.app-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.app-footer--padded {
  padding: var(--space-3) var(--page-margin);
}

.app-footer__meta {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.playground-view {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.hero-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-5);
  align-items: center;
}

@media (min-width: 1024px) {
  .hero-grid:not(.hero-grid--single) {
    grid-template-columns: 7fr 5fr;
  }
}

.hero-copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.hero-lead {
  max-width: 64ch;
  color: var(--text-primary);
}

.no-m {
  margin: 0;
}

.config-card {
  gap: var(--space-2);
}

.config-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.config-card__eyebrow {
  letter-spacing: 0.06em;
}

.config-card__actions {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.config-code {
  margin: 0;
  overflow-x: auto;
  line-height: 1.6;
  color: var(--text-strong);
}

.customizer-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: min(304px, calc(100vw - 48px));
}

.customizer-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
}

.customizer-group--stretch {
  align-items: stretch;
}

.accent-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-1);
}

.accent-grid--compact {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.accent-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--surface-panel-bg);
  color: var(--text-primary);
  cursor: pointer;
  transition: background-color var(--duration-hover) var(--ease-out-expo), border-color var(--duration-hover) var(--ease-out-expo);
}

@media (hover: hover) {
  .accent-chip:hover {
    background-color: var(--bg-hover);
    color: var(--text-strong);
  }
}

.accent-chip[aria-pressed='true'] {
  border-color: var(--accent-primary);
  background-color: var(--accent-primary-soft);
  color: var(--text-strong);
}

.accent-dot {
  width: calc(10px * var(--ayu-scaling));
  height: calc(10px * var(--ayu-scaling));
  border-radius: var(--radius-full);
  flex-shrink: 0;
}
</style>
