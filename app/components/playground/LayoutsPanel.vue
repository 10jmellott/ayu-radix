<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { AyuBentoGap, AyuBentoPreset, AyuLayoutWidth, AyuSplitRatio } from '~/components/ayu/Layout.vue'
import type { BottomNavItem } from '~/components/ayu/BottomNav.vue'
import type { MenubarSection } from '~/components/ayu/Menubar.vue'
import type { NavMenuItem } from '~/components/ayu/NavigationMenu.vue'
import type { SidebarNavSection } from '~/components/ayu/SidebarNav.vue'
import GalleryCode from './GalleryCode.vue'

type ViewportMode = 'desktop' | 'tablet' | 'mobile'
type MenuStyle = 'docked' | 'floating'

const props = withDefaults(defineProps<{ active?: boolean }>(), {
  active: true,
})

const siteDrawerHost = ref<HTMLElement | null>(null)
const activeLayoutTab = ref('site')
const viewport = ref<ViewportMode>('desktop')
const menuStyle = ref<MenuStyle>('docked')
const isFloating = computed(() => menuStyle.value === 'floating')

const layoutTabs = [
  { id: 'site', label: 'Site', icon: 'globe' },
  { id: 'sidebar', label: 'Sidebar', icon: 'panelLeft' },
  { id: 'desktop', label: 'Desktop', icon: 'desktop' },
  { id: 'split', label: 'Split', icon: 'layout' },
  { id: 'bento', label: 'Bento', icon: 'dashboard' },
]

const menuStyleOptions = [
  { value: 'docked', label: 'Docked' },
  { value: 'floating', label: 'Floating' },
]

const viewportOptions = [
  { value: 'desktop', label: 'Desktop', icon: 'desktop' },
  { value: 'tablet', label: 'Tablet', icon: 'tablet' },
  { value: 'mobile', label: 'Mobile', icon: 'smartphone' },
]

const frameStyle = computed(() => {
  if (viewport.value === 'mobile') return { width: '390px', maxWidth: '100%' }
  if (viewport.value === 'tablet') return { width: '820px', maxWidth: '100%' }
  return { width: '100%', maxWidth: '100%' }
})

const viewportLabel = computed(() => {
  if (viewport.value === 'mobile') return '390px · Mobile'
  if (viewport.value === 'tablet') return '820px · Tablet'
  return 'Fluid · Desktop'
})

// Show/hide code per layout section
const showCode = ref<Record<string, boolean>>({
  site: false,
  sidebar: false,
  desktop: false,
  split: false,
  bento: false,
})

const bentoPreset = ref<AyuBentoPreset>('featured')
const bentoGap = ref<AyuBentoGap>('md')

function toggleCode(key: string) {
  showCode.value[key] = !showCode.value[key]
}

// ---------------------------------------------------------------------------
// 1. Site (AyuLayout) demo state
// ---------------------------------------------------------------------------
const siteWidth = ref<AyuLayoutWidth>('default')
const siteMenuOpen = ref(false)
const siteBottomActive = ref('home')

const siteNavItems: NavMenuItem[] = [
  {
    id: 'product',
    label: 'Product',
    panelTitle: 'Platform',
    panelDescription: 'Everything needed to ship accessible Vue interfaces.',
    links: [
      { label: 'Primitives', description: 'Zero-dependency UI building blocks', href: '#primitives' },
      { label: 'Tokens', description: 'Semantic colors, type & spacing', href: '#tokens' },
    ],
  },
  { id: 'docs', label: 'Docs', href: '#docs' },
  { id: 'pricing', label: 'Pricing', href: '#pricing' },
]

const siteBottomItems: BottomNavItem[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'explore', label: 'Explore', icon: 'compass' },
  { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 3 },
  { id: 'profile', label: 'Profile', icon: 'user' },
]

const siteDrawerSections: SidebarNavSection[] = [
  {
    id: 'site-main',
    label: 'Navigation',
    items: [
      { id: 'home', label: 'Home', icon: 'home' },
      { id: 'explore', label: 'Product', icon: 'compass' },
      { id: 'docs', label: 'Documentation', icon: 'fileText' },
      { id: 'pricing', label: 'Pricing', icon: 'creditCard' },
    ],
  },
]

// ---------------------------------------------------------------------------
// 2. Sidebar (AyuLayout) demo state
// ---------------------------------------------------------------------------
const sidebarActive = ref('overview')
const sidebarCollapsed = ref(false)
const sidebarOpen = ref(false)

const sidebarSections: SidebarNavSection[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: 'home' },
      { id: 'projects', label: 'Projects', icon: 'folder', badge: 4 },
      { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 2 },
    ],
  },
  {
    id: 'system',
    label: 'System',
    items: [
      { id: 'docs', label: 'Guides', icon: 'fileText' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
]

// ---------------------------------------------------------------------------
// 3. DesktopLayout demo state
// ---------------------------------------------------------------------------
const desktopToolbar = ref(true)
const desktopInspector = ref(true)
const desktopPanel = ref(true)
const desktopSidebarOpen = ref(false)
const desktopActiveFile = ref('theme')

function closePreviewDrawers() {
  siteMenuOpen.value = false
  sidebarOpen.value = false
  desktopSidebarOpen.value = false
}

watch(activeLayoutTab, closePreviewDrawers)
watch(
  () => props.active,
  (isActive) => {
    if (!isActive) closePreviewDrawers()
  }
)

const desktopMenus: MenubarSection[] = [
  {
    id: 'file',
    label: 'File',
    items: [
      { id: 'new', label: 'New File', shortcut: '⌘N' },
      { id: 'save', label: 'Save', shortcut: '⌘S' },
    ],
  },
  {
    id: 'view',
    label: 'View',
    items: [
      { id: 'toolbar', label: 'Toggle Toolbar', shortcut: '⌘T' },
      { id: 'inspector', label: 'Toggle Inspector', shortcut: '⌘I' },
      { id: 'panel', label: 'Toggle Terminal', shortcut: '⌘J' },
    ],
  },
]

const desktopExplorer: SidebarNavSection[] = [
  {
    id: 'src',
    label: 'Explorer',
    items: [
      { id: 'theme', label: 'theme.css', icon: 'palette' },
      { id: 'tokens', label: 'tokens.css', icon: 'fileText' },
      { id: 'header', label: 'Header.vue', icon: 'code' },
      { id: 'status', label: 'StatusBar.vue', icon: 'code' },
    ],
  },
]

function onDesktopMenu(_menu: string, itemId: string) {
  if (itemId === 'toolbar') desktopToolbar.value = !desktopToolbar.value
  if (itemId === 'inspector') desktopInspector.value = !desktopInspector.value
  if (itemId === 'panel') desktopPanel.value = !desktopPanel.value
}

// ---------------------------------------------------------------------------
// 4. Split (AyuLayout) demo state
// ---------------------------------------------------------------------------
const splitRatio = ref<AyuSplitRatio>('1:2')
const splitReverse = ref(false)
const splitSelected = ref('release')

const splitItems = [
  {
    id: 'release',
    title: 'v2.4.0 Release Notes',
    meta: 'Updated 12m ago',
    summary: 'Adds responsive layout shells, header chrome, slide-over hamburger navigation, and a desktop status bar.',
  },
  {
    id: 'tokens',
    title: 'Token Contrast Audit',
    meta: 'Updated 2h ago',
    summary: 'All new navigation and chrome primitives pass WCAG AA contrast across Light, Mirage, and Dark modes.',
  },
  {
    id: 'mobile',
    title: 'Mobile Bottom Nav Spec',
    meta: 'Updated 1d ago',
    summary: 'Supports safe-area insets, non-color active indicator bars, and badge counts for compact viewports.',
  },
]

const activeSplitItem = computed(
  () => splitItems.find((i) => i.id === splitSelected.value) ?? splitItems[0]!
)

// Snippets
const siteSnippet = `<template>
  <AyuLayout variant="site" max-width="default" show-bottom-nav="mobile">
    <template #header>
      <AyuHeader sticky bordered variant="surface">
        <template #brand>
          <AyuText variant="title-md" tone="strong">Acme</AyuText>
        </template>
        <AyuNavigationMenu :items="navItems" />
        <template #actions>
          <AyuButton variant="primary" size="sm">Sign in</AyuButton>
          <AyuHamburgerMenu title="Menu" side="right">
            <AyuSidebarNav v-model="active" :sections="sections" />
          </AyuHamburgerMenu>
        </template>
      </AyuHeader>
    </template>

    <template #hero>
      <!-- Full-width hero band -->
    </template>

    <!-- Main page content -->

    <template #footer>
      <!-- Site footer -->
    </template>

    <template #bottom-nav>
      <AyuBottomNav v-model="active" :items="bottomItems" />
    </template>
  </AyuLayout>
</template>`

const sidebarSnippet = `<template>
  <AyuLayout variant="sidebar" v-model:sidebar-open="sidebarOpen" :sidebar-collapsed="collapsed">
    <template #header="{ toggleSidebar, isMobile }">
      <AyuHeader bordered>
        <template #brand>
          <AyuText variant="title-md" tone="strong">Dashboard</AyuText>
        </template>
        <template #actions>
          <AyuIconButton v-if="isMobile" variant="ghost" aria-label="Toggle sidebar" @click="toggleSidebar">
            <AyuIcon name="menu" size="sm" />
          </AyuIconButton>
        </template>
      </AyuHeader>
    </template>

    <template #sidebar="{ closeSidebar, collapsed: isCollapsed, isMobile }">
      <AyuSidebarNav v-model="active" :sections="sections" :collapsed="isCollapsed" @select="closeSidebar">
        <template v-if="!isMobile" #footer>
          <AyuIconButton
            variant="ghost"
            size="sm"
            :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
            @click="collapsed = !collapsed"
          >
            <AyuIcon name="panelLeft" size="sm" />
          </AyuIconButton>
        </template>
      </AyuSidebarNav>
    </template>

    <!-- Main workspace -->

    <template #aside>
      <!-- Complementary panel (stacks on tablet/mobile) -->
    </template>
  </AyuLayout>
</template>`

const desktopSnippet = `<template>
  <AyuDesktopLayout framed :show-toolbar="showToolbar" :show-inspector="showInspector" :show-panel="showPanel">
    <template #menubar="{ toggleSidebar }">
      <AyuIconButton variant="ghost" size="sm" aria-label="Toggle explorer" @click="toggleSidebar">
        <AyuIcon name="panelLeft" size="sm" />
      </AyuIconButton>
      <AyuMenubar :menus="menus" />
    </template>

    <template #toolbar>
      <AyuToolbar aria-label="Editor actions">...</AyuToolbar>
    </template>

    <template #activity-bar>
      <!-- Vertical icon rail -->
    </template>

    <template #sidebar="{ closeSidebar }">
      <AyuSidebarNav v-model="file" :sections="explorer" density="compact" @select="closeSidebar" />
    </template>

    <!-- Main editor/workspace -->

    <template #panel>
      <!-- Optional bottom terminal/output panel -->
    </template>

    <template #inspector>
      <!-- Optional right inspector -->
    </template>

    <template #status-bar>
      <AyuStatusBar variant="surface">
        <template #left>main · UTF-8</template>
        <template #right>Ln 14, Col 8</template>
      </AyuStatusBar>
    </template>
  </AyuDesktopLayout>
</template>`

const splitSnippet = `<template>
  <AyuLayout variant="split" ratio="1:2" :reverse-on-mobile="false" divided>
    <template #header>
      <AyuHeader density="compact" bordered>
        <template #brand>
          <AyuText variant="label-lg" tone="strong">Messages</AyuText>
        </template>
      </AyuHeader>
    </template>

    <template #sidebar>
      <!-- Master list pane -->
    </template>

    <!-- Detail view pane (default slot) -->
  </AyuLayout>
</template>`

const bentoSnippet = `<template>
  <AyuLayout variant="bento" preset="featured" gap="md">
    <template #header>
      <AyuHeader density="compact" bordered>
        <template #brand>
          <AyuText variant="label-lg" tone="strong">Overview</AyuText>
        </template>
      </AyuHeader>
    </template>

    <template #hero>
      <!-- Primary featured tile -->
    </template>

    <template #aside>
      <!-- Secondary metric or preview tile -->
    </template>

    <template #accent>
      <!-- Subtle accent highlight tile -->
    </template>

    <template #sidebar>
      <!-- Compact side tile (tall rail in asymmetric/dashboard) -->
    </template>

    <template #wide>
      <!-- Wide summary or activity strip -->
    </template>
  </AyuLayout>
</template>`
</script>

<template>
  <div class="layouts-panel">
    <!-- Top Intro + Global Responsive Viewport Switcher -->
    <AyuCard variant="panel" padding="sm" class="layouts-toolbar">
      <div class="layouts-toolbar__row">
        <div class="layouts-toolbar__copy">
          <AyuText as="h2" variant="title-md" tone="strong" class="no-m">
            Responsive Layouts &amp; App Chrome
          </AyuText>
          <AyuText variant="body-sm" tone="muted" class="no-m">
            Built with CSS Container Queries so every layout adapts to both viewport resizes and embedded frames.
          </AyuText>
        </div>
        <div class="layouts-toolbar__controls">
          <AyuBadge tone="info" mono>{{ viewportLabel }}</AyuBadge>
          <AyuToggleGroup
            :model-value="menuStyle"
            :options="menuStyleOptions"
            size="sm"
            aria-label="Preview menu style"
            @update:model-value="menuStyle = $event as MenuStyle"
          />
          <AyuToggleGroup
            :model-value="viewport"
            :options="viewportOptions"
            size="sm"
            aria-label="Preview viewport size"
            @update:model-value="viewport = $event as ViewportMode"
          />
        </div>
      </div>
    </AyuCard>

    <AyuTabs v-model="activeLayoutTab" :tabs="layoutTabs" compact aria-label="Layout previews">
      <!-- 1. Site (AyuLayout) -->
      <template #site>
        <section class="layout-section" aria-labelledby="layout-site-heading">
      <div class="layout-section__head">
        <div>
          <AyuText id="layout-site-heading" as="h3" variant="title-lg" tone="strong" class="no-m">
            Site Layout
          </AyuText>
          <AyuText variant="body-sm" tone="muted" class="no-m">
            Marketing, docs, or web app shell with <AyuCode>header</AyuCode>, <AyuCode>hero</AyuCode>, <AyuCode>default</AyuCode>, <AyuCode>footer</AyuCode>, and mobile <AyuCode>bottom-nav</AyuCode> slots.
          </AyuText>
        </div>
        <div class="layout-section__actions">
          <AyuToggleGroup
            :model-value="siteWidth"
            :options="[
              { value: 'narrow', label: 'Narrow' },
              { value: 'default', label: 'Default' },
              { value: 'full', label: 'Full' },
            ]"
            size="sm"
            aria-label="Site max width"
            @update:model-value="siteWidth = $event as AyuLayoutWidth"
          />
          <AyuButton variant="ghost" size="sm" @click="toggleCode('site')">
            <AyuIcon name="code" size="sm" />
            <span>{{ showCode.site ? 'Hide code' : 'Code' }}</span>
          </AyuButton>
        </div>
      </div>

      <div class="preview-frame-wrap">
        <div class="preview-frame" :style="frameStyle">
          <AyuLayout
            variant="site"
            :max-width="siteWidth"
            :sticky-header="false"
            :floating="isFloating"
            show-bottom-nav="mobile"
            min-height="380px"
          >
            <template #header>
              <AyuHeader variant="surface" density="compact" bordered :floating="isFloating">
                <template #brand>
                  <AyuText variant="label-lg" tone="strong">Acme</AyuText>
                </template>
                <div v-if="viewport !== 'mobile'">
                  <AyuNavigationMenu :items="siteNavItems" />
                </div>
                <template #actions>
                  <AyuButton variant="primary" size="sm">Get started</AyuButton>
                  <AyuHamburgerMenu
                    v-model="siteMenuOpen"
                    side="right"
                    title="Acme Site"
                    size="sm"
                    :floating="isFloating"
                    contained
                    :teleport-to="siteDrawerHost"
                  >
                    <AyuSidebarNav
                      v-model="siteBottomActive"
                      :sections="siteDrawerSections"
                      density="compact"
                      @select="siteMenuOpen = false"
                    />
                  </AyuHamburgerMenu>
                </template>
              </AyuHeader>
            </template>

            <template #hero>
              <div class="demo-hero">
                <AyuBadge tone="primary" size="sm">Website Shell</AyuBadge>
                <AyuText as="h4" variant="headline-sm" tone="strong" class="no-m">
                  Ship responsive sites in minutes
                </AyuText>
                <AyuText variant="body-sm" tone="muted" class="no-m">
                  Switch to Mobile above to see the bottom navigation bar appear automatically.
                </AyuText>
              </div>
            </template>

            <div class="demo-site-grid">
              <AyuCard variant="elevated" padding="sm">
                <AyuText variant="label-lg" tone="strong">Header Chrome</AyuText>
                <AyuText variant="body-sm" tone="muted" class="no-m">Sticky top bar with brand, nav, and action slots.</AyuText>
              </AyuCard>
              <AyuCard variant="elevated" padding="sm">
                <AyuText variant="label-lg" tone="strong">Hamburger Drawer</AyuText>
                <AyuText variant="body-sm" tone="muted" class="no-m">Accessible slide-over menu with Escape and backdrop dismiss.</AyuText>
              </AyuCard>
              <AyuCard variant="elevated" padding="sm">
                <AyuText variant="label-lg" tone="strong">Mobile Bottom Nav</AyuText>
                <AyuText variant="body-sm" tone="muted" class="no-m">Appears under 768px with safe-area padding and badges.</AyuText>
              </AyuCard>
            </div>

            <template #footer>
              <div class="demo-footer">
                <AyuText variant="body-sm" tone="muted">© 2026 Acme Inc.</AyuText>
                <AyuText variant="code-sm" tone="muted">AyuLayout · site</AyuText>
              </div>
            </template>

            <template #bottom-nav>
              <AyuBottomNav v-model="siteBottomActive" :items="siteBottomItems" :sticky="false" :floating="isFloating" />
            </template>
          </AyuLayout>
          <div ref="siteDrawerHost" class="preview-drawer-host" />
        </div>
      </div>

      <GalleryCode v-if="showCode.site" :code="siteSnippet" label="AyuLayout (site) example" />
        </section>
      </template>

      <!-- 2. Sidebar (AyuLayout) -->
      <template #sidebar>
        <section class="layout-section" aria-labelledby="layout-sidebar-heading">
      <div class="layout-section__head">
        <div>
          <AyuText id="layout-sidebar-heading" as="h3" variant="title-lg" tone="strong" class="no-m">
            Sidebar Layout
          </AyuText>
          <AyuText variant="body-sm" tone="muted" class="no-m">
            Dashboard &amp; documentation shell with persistent sidebar on desktop, stacked <AyuCode>aside</AyuCode> on tablet, and off-canvas drawer on mobile.
          </AyuText>
        </div>
        <div class="layout-section__actions">
          <AyuButton variant="soft" size="sm" @click="sidebarCollapsed = !sidebarCollapsed">
            <AyuIcon name="panelLeft" size="sm" />
            <span>{{ sidebarCollapsed ? 'Expand rail' : 'Collapse rail' }}</span>
          </AyuButton>
          <AyuButton variant="ghost" size="sm" @click="toggleCode('sidebar')">
            <AyuIcon name="code" size="sm" />
            <span>{{ showCode.sidebar ? 'Hide code' : 'Code' }}</span>
          </AyuButton>
        </div>
      </div>

      <div class="preview-frame-wrap">
        <div class="preview-frame" :style="frameStyle">
          <AyuLayout
            variant="sidebar"
            v-model:sidebar-open="sidebarOpen"
            :sidebar-collapsed="sidebarCollapsed"
            :sticky-header="false"
            :floating="isFloating"
            sidebar-width="sm"
            contained
            min-height="390px"
          >
            <template #header="{ toggleSidebar, isMobile }">
              <AyuHeader variant="surface" density="compact" bordered :floating="isFloating">
                <template #brand>
                  <AyuText variant="label-lg" tone="strong">Console</AyuText>
                </template>
                <template #actions>
                  <AyuBadge tone="success" dot>Healthy</AyuBadge>
                  <AyuAvatar name="Jordan Lee" size="sm" tone="primary" />
                  <AyuIconButton
                    v-if="isMobile"
                    variant="ghost"
                    size="sm"
                    aria-label="Toggle sidebar menu"
                    @click="toggleSidebar"
                  >
                    <AyuIcon name="menu" size="sm" />
                  </AyuIconButton>
                </template>
              </AyuHeader>
            </template>

            <template #sidebar="{ closeSidebar, collapsed, isMobile }">
              <AyuSidebarNav
                v-model="sidebarActive"
                :sections="sidebarSections"
                :collapsed="collapsed"
                density="compact"
                @select="closeSidebar"
              >
                <template v-if="!isMobile" #footer>
                  <div class="demo-sidebar-collapse" :class="{ 'demo-sidebar-collapse--collapsed': collapsed }">
                    <AyuIconButton
                      variant="ghost"
                      size="sm"
                      :aria-label="sidebarCollapsed ? 'Expand sidebar rail' : 'Collapse sidebar rail'"
                      @click="sidebarCollapsed = !sidebarCollapsed"
                    >
                      <AyuIcon name="panelLeft" size="sm" />
                    </AyuIconButton>
                  </div>
                </template>
              </AyuSidebarNav>
            </template>

            <div class="demo-stack">
              <div class="demo-row-between">
                <AyuText as="h4" variant="title-md" tone="strong" class="no-m">
                  {{ sidebarActive.charAt(0).toUpperCase() + sidebarActive.slice(1) }}
                </AyuText>
                <AyuBadge tone="neutral" mono>active</AyuBadge>
              </div>
              <div class="demo-kpi-grid">
                <AyuCard variant="elevated" padding="sm">
                  <AyuText variant="label-sm" tone="muted">Requests / min</AyuText>
                  <AyuText variant="title-lg" tone="strong" tabular>14.2k</AyuText>
                </AyuCard>
                <AyuCard variant="elevated" padding="sm">
                  <AyuText variant="label-sm" tone="muted">p95 Latency</AyuText>
                  <AyuText variant="title-lg" tone="strong" tabular>42 ms</AyuText>
                </AyuCard>
              </div>
              <AyuCallout tone="info" size="sm">
                Resize between Desktop, Tablet, and Mobile to see the aside stack and the sidebar fold into an off-canvas drawer.
              </AyuCallout>
            </div>

            <template #aside>
              <div class="demo-stack">
                <AyuText variant="label-sm" tone="muted">ACTIVITY</AyuText>
                <AyuText variant="body-sm" class="no-m">Build #482 succeeded in 18s.</AyuText>
                <AyuSeparator />
                <AyuText variant="body-sm" tone="muted" class="no-m">Schema diff approved by Maya.</AyuText>
              </div>
            </template>
          </AyuLayout>
        </div>
      </div>

      <GalleryCode v-if="showCode.sidebar" :code="sidebarSnippet" label="AyuLayout (sidebar) example" />
        </section>
      </template>

      <!-- 3. DesktopLayout -->
      <template #desktop>
        <section class="layout-section" aria-labelledby="layout-desktop-heading">
      <div class="layout-section__head">
        <div>
          <AyuText id="layout-desktop-heading" as="h3" variant="title-lg" tone="strong" class="no-m">
            Desktop App Layout
          </AyuText>
          <AyuText variant="body-sm" tone="muted" class="no-m">
            Traditional IDE / desktop shell with <AyuCode>menubar</AyuCode>, <AyuCode>toolbar</AyuCode>, <AyuCode>activity-bar</AyuCode>, <AyuCode>sidebar</AyuCode>, <AyuCode>panel</AyuCode>, <AyuCode>inspector</AyuCode>, and pinned <AyuCode>status-bar</AyuCode>.
          </AyuText>
        </div>
        <div class="layout-section__actions">
          <AyuButton
            :variant="desktopToolbar ? 'soft' : 'ghost'"
            size="sm"
            :aria-pressed="desktopToolbar"
            @click="desktopToolbar = !desktopToolbar"
          >
            <AyuIcon name="tune" size="sm" />
            <span>Toolbar</span>
          </AyuButton>
          <AyuButton
            :variant="desktopInspector ? 'soft' : 'ghost'"
            size="sm"
            :aria-pressed="desktopInspector"
            @click="desktopInspector = !desktopInspector"
          >
            <AyuIcon name="panelRight" size="sm" />
            <span>Inspector</span>
          </AyuButton>
          <AyuButton
            :variant="desktopPanel ? 'soft' : 'ghost'"
            size="sm"
            :aria-pressed="desktopPanel"
            @click="desktopPanel = !desktopPanel"
          >
            <AyuIcon name="terminal" size="sm" />
            <span>Panel</span>
          </AyuButton>
          <AyuButton variant="ghost" size="sm" @click="toggleCode('desktop')">
            <AyuIcon name="code" size="sm" />
            <span>{{ showCode.desktop ? 'Hide code' : 'Code' }}</span>
          </AyuButton>
        </div>
      </div>

      <div class="preview-frame-wrap">
        <div class="preview-frame" :style="frameStyle">
          <AyuDesktopLayout
            v-model:sidebar-open="desktopSidebarOpen"
            framed
            contained
            :floating="isFloating"
            :show-toolbar="desktopToolbar"
            :show-inspector="desktopInspector"
            :show-panel="desktopPanel"
            min-height="420px"
          >
            <template #menubar="{ toggleSidebar, isMobile }">
              <div class="demo-menubar-row">
                <AyuIconButton
                  v-if="isMobile"
                  variant="ghost"
                  size="sm"
                  aria-label="Toggle explorer"
                  @click="toggleSidebar"
                >
                  <AyuIcon name="menu" size="sm" />
                </AyuIconButton>
                <AyuMenubar :menus="desktopMenus" @select="onDesktopMenu" />
              </div>
              <AyuText variant="code-sm" tone="muted" class="demo-window-title">ayu-radix — Studio</AyuText>
            </template>

            <template #toolbar>
              <AyuToolbar aria-label="Editor toolbar">
                <AyuIconButton variant="ghost" size="sm" aria-label="Bold"><AyuIcon name="bold" size="sm" /></AyuIconButton>
                <AyuIconButton variant="ghost" size="sm" aria-label="Italic"><AyuIcon name="italic" size="sm" /></AyuIconButton>
                <AyuSeparator orientation="vertical" />
                <AyuButton variant="soft" size="sm">Run tests</AyuButton>
              </AyuToolbar>
            </template>

            <template #activity-bar>
              <AyuIconButton variant="soft" size="sm" aria-label="Files"><AyuIcon name="folder" size="sm" /></AyuIconButton>
              <AyuIconButton variant="ghost" size="sm" aria-label="Search"><AyuIcon name="search" size="sm" /></AyuIconButton>
              <AyuIconButton variant="ghost" size="sm" aria-label="Source control"><AyuIcon name="gitBranch" size="sm" /></AyuIconButton>
              <AyuIconButton variant="ghost" size="sm" aria-label="Settings"><AyuIcon name="settings" size="sm" /></AyuIconButton>
            </template>

            <template #sidebar="{ closeSidebar }">
              <AyuSidebarNav
                v-model="desktopActiveFile"
                :sections="desktopExplorer"
                density="compact"
                aria-label="Project explorer"
                @select="closeSidebar"
              />
            </template>

            <div class="demo-stack">
              <AyuText variant="label-sm" tone="muted">{{ desktopActiveFile }}.{{ desktopActiveFile === 'theme' || desktopActiveFile === 'tokens' ? 'css' : 'vue' }}</AyuText>
              <AyuCode block>{{ `:root {\n  --bg-canvas: var(--ayu-canvas);\n  --accent-primary: var(--ayu-accent);\n}` }}</AyuCode>
            </div>

            <template #panel>
              <div class="demo-terminal">
                <div class="demo-row-between">
                  <AyuText variant="label-sm" tone="muted">TERMINAL</AyuText>
                  <AyuBadge tone="success" size="sm">0 errors</AyuBadge>
                </div>
                <AyuText variant="code-sm" tone="success" class="no-m">$ pnpm test — 11 passed (11 files)</AyuText>
              </div>
            </template>

            <template #inspector>
              <div class="demo-stack">
                <AyuText variant="label-sm" tone="muted">INSPECTOR</AyuText>
                <AyuDataList
                  size="sm"
                  orientation="vertical"
                  :items="[
                    { label: 'Mode', value: 'Tri-mode' },
                    { label: 'Tokens', value: 'Semantic' },
                    { label: 'Encoding', value: 'UTF-8', mono: true },
                  ]"
                />
              </div>
            </template>

            <template #status-bar>
              <AyuStatusBar variant="accent" density="compact" :floating="isFloating">
                <template #left>
                  <span class="demo-status-item">
                    <AyuIcon name="gitBranch" size="sm" />
                    <span>feat/layouts</span>
                  </span>
                  <span>0 errors · 0 warnings</span>
                </template>
                <template #right>
                  <span>Ln 14, Col 8</span>
                  <span>UTF-8</span>
                </template>
              </AyuStatusBar>
            </template>
          </AyuDesktopLayout>
        </div>
      </div>

      <GalleryCode v-if="showCode.desktop" :code="desktopSnippet" label="DesktopLayout example" />
        </section>
      </template>

      <!-- 4. Split (AyuLayout) -->
      <template #split>
        <section class="layout-section" aria-labelledby="layout-split-heading">
      <div class="layout-section__head">
        <div>
          <AyuText id="layout-split-heading" as="h3" variant="title-lg" tone="strong" class="no-m">
            Split Layout
          </AyuText>
          <AyuText variant="body-sm" tone="muted" class="no-m">
            Two-pane master-detail or settings split with <AyuCode>header</AyuCode>, <AyuCode>sidebar</AyuCode>, <AyuCode>default</AyuCode>, and <AyuCode>footer</AyuCode> slots.
          </AyuText>
        </div>
        <div class="layout-section__actions">
          <AyuToggleGroup
            :model-value="splitRatio"
            :options="[
              { value: '1:2', label: '1:2' },
              { value: '1:1', label: '1:1' },
              { value: '2:1', label: '2:1' },
            ]"
            size="sm"
            aria-label="Split ratio"
            @update:model-value="splitRatio = $event as AyuSplitRatio"
          />
          <AyuButton variant="soft" size="sm" @click="splitReverse = !splitReverse">
            <span>{{ splitReverse ? 'Reversed mobile' : 'Normal mobile' }}</span>
          </AyuButton>
          <AyuButton variant="ghost" size="sm" @click="toggleCode('split')">
            <AyuIcon name="code" size="sm" />
            <span>{{ showCode.split ? 'Hide code' : 'Code' }}</span>
          </AyuButton>
        </div>
      </div>

      <div class="preview-frame-wrap">
        <div class="preview-frame" :style="frameStyle">
          <AyuCard variant="elevated" padding="none" class="demo-split-card">
            <AyuLayout variant="split" :ratio="splitRatio" :reverse-on-mobile="splitReverse" divided :floating="isFloating" min-height="280px">
              <template #header>
                <AyuHeader variant="surface" density="compact" :bordered="false" :floating="isFloating">
                  <template #brand>
                    <AyuText variant="label-lg" tone="strong">Inbox</AyuText>
                  </template>
                  <template #actions>
                    <AyuBadge tone="primary" pill>{{ splitItems.length }}</AyuBadge>
                  </template>
                </AyuHeader>
              </template>

              <template #sidebar>
                <div class="demo-split-list">
                  <button
                    v-for="item in splitItems"
                    :key="item.id"
                    type="button"
                    class="demo-split-item"
                    :class="{ 'demo-split-item--active': splitSelected === item.id }"
                    @click="splitSelected = item.id"
                  >
                    <span class="ayu-text-label-lg">{{ item.title }}</span>
                    <span class="ayu-text-body-sm ayu-muted">{{ item.meta }}</span>
                  </button>
                </div>
              </template>

              <div class="demo-stack">
                <AyuBadge tone="info" size="sm">Detail Pane</AyuBadge>
                <AyuText as="h4" variant="title-lg" tone="strong" class="no-m">
                  {{ activeSplitItem.title }}
                </AyuText>
                <AyuText variant="body-md" class="no-m">
                  {{ activeSplitItem.summary }}
                </AyuText>
                <AyuText variant="code-sm" tone="muted">{{ activeSplitItem.meta }}</AyuText>
              </div>
            </AyuLayout>
          </AyuCard>
        </div>
      </div>

      <GalleryCode v-if="showCode.split" :code="splitSnippet" label="AyuLayout (split) example" />
        </section>
      </template>

      <!-- 5. Bento (AyuLayout) -->
      <template #bento>
        <section class="layout-section" aria-labelledby="layout-bento-heading">
      <div class="layout-section__head">
        <div>
          <AyuText id="layout-bento-heading" as="h3" variant="title-lg" tone="strong" class="no-m">
            Bento Box Layout
          </AyuText>
          <AyuText variant="body-sm" tone="muted" class="no-m">
            Asymmetric modular tile grid with <AyuCode>hero</AyuCode>, <AyuCode>aside</AyuCode>, <AyuCode>accent</AyuCode>, <AyuCode>sidebar</AyuCode>, and <AyuCode>wide</AyuCode> slots. Collapses cleanly from 4 columns to 2 (tablet) to 1 (mobile).
          </AyuText>
        </div>
        <div class="layout-section__actions">
          <AyuToggleGroup
            :model-value="bentoPreset"
            :options="[
              { value: 'featured', label: 'Featured' },
              { value: 'balanced', label: 'Balanced' },
              { value: 'asymmetric', label: 'Asymmetric' },
              { value: 'dashboard', label: 'Dashboard' },
            ]"
            size="sm"
            aria-label="Bento preset"
            @update:model-value="bentoPreset = $event as AyuBentoPreset"
          />
          <AyuToggleGroup
            :model-value="bentoGap"
            :options="[
              { value: 'sm', label: 'S' },
              { value: 'md', label: 'M' },
              { value: 'lg', label: 'L' },
            ]"
            size="sm"
            aria-label="Bento grid gap"
            @update:model-value="bentoGap = $event as AyuBentoGap"
          />
          <AyuButton variant="ghost" size="sm" @click="toggleCode('bento')">
            <AyuIcon name="code" size="sm" />
            <span>{{ showCode.bento ? 'Hide code' : 'Code' }}</span>
          </AyuButton>
        </div>
      </div>

      <div class="preview-frame-wrap">
        <div class="preview-frame" :style="frameStyle">
          <AyuLayout
            variant="bento"
            :preset="bentoPreset"
            :gap="bentoGap"
            max-width="full"
            :sticky-header="false"
            :floating="isFloating"
            show-bottom-nav="never"
            min-height="320px"
          >
            <template #header>
              <AyuHeader variant="surface" density="compact" bordered :floating="isFloating">
                <template #brand>
                  <AyuText variant="label-lg" tone="strong">Studio Pulse</AyuText>
                </template>
                <template #actions>
                  <AyuBadge tone="primary" mono>{{ bentoPreset }}</AyuBadge>
                  <AyuButton variant="primary" size="sm">Share</AyuButton>
                </template>
              </AyuHeader>
            </template>

            <template #sidebar>
              <div class="demo-stack">
                <AyuText variant="label-sm" tone="muted">QUICK NAV</AyuText>
                <AyuSidebarNav
                  v-model="sidebarActive"
                  :sections="[sidebarSections[0]!]"
                  density="compact"
                  aria-label="Bento quick navigation"
                />
              </div>
            </template>

            <template #hero>
              <div class="demo-bento-hero">
                <AyuBadge tone="info" size="sm" mono>Featured Tile</AyuBadge>
                <AyuText as="h4" variant="headline-md" tone="strong" class="no-m">
                  Ship modular dashboards with zero layout shift
                </AyuText>
                <AyuText variant="body-sm" tone="muted" class="no-m">
                  CSS Grid dense auto-placement keeps omitted slots gap-free while container queries adapt every tile to desktop, tablet, and mobile frames.
                </AyuText>
              </div>
            </template>

            <template #aside>
              <div class="demo-stack">
                <AyuText variant="label-sm" tone="muted">WEEKLY THROUGHPUT</AyuText>
                <AyuText variant="headline-lg" tone="strong" tabular class="no-m">1,428</AyuText>
                <AyuProgress :value="74" size="sm" label="Sprint progress" />
              </div>
            </template>

            <template #accent>
              <div class="demo-stack">
                <AyuText variant="label-sm" tone="accent">UPTIME</AyuText>
                <AyuText variant="title-lg" tone="strong" tabular class="no-m">99.98%</AyuText>
                <AyuBadge tone="success" dot size="sm">Healthy</AyuBadge>
              </div>
            </template>

            <template #wide>
              <div class="demo-row-between demo-wrap">
                <div class="demo-bento-wide-copy">
                  <AyuText variant="label-lg" tone="strong" class="no-m">Recent Activity</AyuText>
                  <AyuText variant="body-sm" tone="muted" class="no-m">
                    Design tokens v2.4 synced across Light, Mirage, and Dark modes.
                  </AyuText>
                </div>
                <div class="demo-inline-badges">
                  <AyuBadge tone="neutral" mono>45 primitives</AyuBadge>
                  <AyuBadge tone="primary" mono>{{ isFloating ? 'floating' : 'docked' }}</AyuBadge>
                </div>
              </div>
            </template>
          </AyuLayout>
        </div>
      </div>

      <GalleryCode v-if="showCode.bento" :code="bentoSnippet" label="AyuLayout (bento) example" />
        </section>
      </template>
    </AyuTabs>
  </div>
</template>

<style scoped>
.layouts-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.no-m {
  margin: 0;
}

.layouts-toolbar__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  width: 100%;
  text-align: left;
}

.layouts-toolbar__copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
}

.layouts-toolbar__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.layout-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.layout-section__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-3);
}

.layout-section__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.preview-frame-wrap {
  display: flex;
  justify-content: center;
  padding: var(--space-3);
  border-radius: var(--radius-card);
  background-color: var(--bg-panel);
  border: var(--border-width-thin) dashed var(--border-control);
  overflow-x: auto;
}

.preview-frame {
  position: relative;
  isolation: isolate;
  z-index: 0;
  margin-inline: auto;
  border-radius: var(--radius-card);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--bg-canvas);
  overflow: hidden;
  box-shadow: var(--shadow-2);
  transition: width 260ms var(--ease-out-expo);
}

.preview-drawer-host {
  position: absolute;
  inset: 0;
  z-index: var(--z-popover);
  pointer-events: none;
}

.demo-hero {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
}

.demo-site-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-3);
}

.demo-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.demo-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.demo-stack > .ayu-badge {
  align-self: flex-start;
}

.demo-row-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.demo-kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: var(--space-3);
}

.demo-menubar-row {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.demo-window-title {
  white-space: nowrap;
}

.demo-terminal {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.demo-status-item {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}

.demo-split-card {
  overflow: hidden;
}

.demo-split-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.demo-split-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border: var(--border-width-thin) solid transparent;
  border-radius: var(--radius-menu-item);
  background: transparent;
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  transition:
    background-color var(--duration-state-change) var(--ease-out-expo),
    border-color var(--duration-state-change) var(--ease-out-expo);
}

@media (hover: hover) {
  .demo-split-item:hover:not(.demo-split-item--active) {
    background-color: var(--bg-hover);
    color: var(--text-strong);
  }
}

.demo-split-item--active {
  background-color: var(--accent-primary-soft);
  border-color: var(--accent-primary);
  color: var(--accent-text);
}

.demo-bento-hero {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: var(--space-2);
  height: 100%;
}

.demo-bento-wide-copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
}

.demo-wrap {
  flex-wrap: wrap;
}

.demo-inline-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.demo-sidebar-collapse {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-inline: var(--space-1);
  opacity: 0.55;
  transition: opacity var(--duration-state-change) var(--ease-out-expo);
}

.demo-sidebar-collapse:focus-within {
  opacity: 1;
}

@media (hover: hover) {
  .demo-sidebar-collapse:hover {
    opacity: 1;
  }
}

.demo-sidebar-collapse--collapsed {
  justify-content: center;
  padding-inline: 0;
}
</style>
