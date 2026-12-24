<script setup lang="ts">
import { ref } from 'vue'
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

const mainTabs = [
  { id: 'playground', label: 'Playground', icon: 'dashboard' },
  { id: 'layouts', label: 'Layouts', icon: 'layout', badge: 4 },
  { id: 'gallery', label: 'Components', icon: 'grid', badge: 47 },
  { id: 'typography', label: 'Typography', icon: 'type' },
  { id: 'tokens', label: 'Variables', icon: 'palette' },
  { id: 'bundle', label: 'Bundle', icon: 'layers' },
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
  <div class="app-shell">
    <!-- Sticky Top Header -->
    <header class="app-header">
      <div class="app-container app-header__inner">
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

        <!-- Live Theme Controls -->
        <div class="app-controls">
          <AyuToggleGroup
            :model-value="appearance"
            :options="modeOptions"
            aria-label="Color palette mode"
            @update:model-value="appearance = $event as AyuAppearance"
          />

          <AyuToggleGroup
            :model-value="radius"
            :options="radiusOptions"
            size="sm"
            aria-label="Corner radius"
            @update:model-value="radius = $event as AyuRadius"
          />

          <!-- Radix-style Theme Customizer Popover -->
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

              <AyuSeparator />

              <AyuButton variant="ghost" size="sm" block @click="resetTheme">
                <AyuIcon name="rotateCcw" size="sm" />
                <span>Reset defaults</span>
              </AyuButton>
            </div>
          </AyuPopover>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="app-container app-main">
      <!-- Main Interactive Tabs (lazy-loaded on demand for minimal initial bundle) -->
      <AyuTabs
        v-model="activeTab"
        lazy
        :tabs="mainTabs"
        aria-label="Playground views"
      >
        <template #playground>
          <div class="playground-view">
            <!-- Hero & Live Theme Code Config -->
            <section class="hero-grid">
              <div class="hero-copy">
                <AyuText as="h2" variant="headline-lg" tone="strong" class="no-m">
                  Interactive Ayu × Radix UI Playground
                </AyuText>
                <AyuText as="p" variant="body-lg" class="hero-lead no-m">
                  Switch between Ayu Light, Mirage, and Dark palettes, accent roles, corner radii, and Radix scaling in real time. Every primitive uses pure semantic CSS variables for crisp contrast in every mode.
                </AyuText>
              </div>

              <AyuCard variant="panel" padding="sm" class="config-card">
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
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-container {
  width: 100%;
  max-width: var(--container-max);
  margin-inline: auto;
  padding-inline: var(--page-margin);
}

.app-header {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  background-color: var(--surface-card-bg);
  backdrop-filter: blur(12px);
  border-bottom: var(--border-width-thin) solid var(--border-default);
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    border-color var(--duration-theme-switch) var(--ease-out-expo);
}

.app-header__inner {
  padding-block: var(--space-3);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.app-brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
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

.app-brand__text {
  display: flex;
  flex-direction: column;
}

.app-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.app-main {
  padding-block: var(--space-6) var(--space-9);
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
  .hero-grid {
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
  min-width: 248px;
}

.customizer-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
}

.accent-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-1);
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
