<script setup lang="ts">
import { onMounted, ref, watch, nextTick } from 'vue'
import {
  AYU_ACCENTS,
  AYU_APPEARANCES,
  type AyuAccentColor,
  type AyuAppearance,
} from '~/design-system/tokens'
import { useAyuTheme } from '~/composables/useAyuTheme'
import { useToast } from '~/composables/useToast'

interface ColorTokenEntry {
  name: string
  cssVar: string
  description: string
}

interface ColorGroup {
  id: string
  title: string
  description: string
  tokens: readonly ColorTokenEntry[]
}

interface RolePalette {
  id: string
  label: string
  description: string
  baseVar: string
  hoverVar: string
  softVar: string
  textVar: string
  onSolidVar: string
}

const { appearance, accentColor } = useAyuTheme()
const { push } = useToast()

const accentTextVarMap: Record<AyuAccentColor, string> = {
  amber: '--text-accent-orange',
  blue: '--text-accent-blue',
  purple: '--text-accent-purple',
  green: '--text-accent-green',
  cyan: '--text-accent-cyan',
  red: '--text-accent-red',
}

const accentDescriptions: Record<AyuAccentColor, string> = {
  amber: 'Default Ayu accent & highlights',
  blue: 'Links, focus & entity tones',
  purple: 'Constants & tertiary accents',
  green: 'Success & positive states',
  cyan: 'Info, tags & secondary UI',
  red: 'Errors & destructive actions',
}

const rolePalettes: readonly RolePalette[] = [
  {
    id: 'primary',
    label: 'Primary',
    description: 'Active theme accent (responds to Accent picker)',
    baseVar: '--accent-primary',
    hoverVar: '--accent-primary-hover',
    softVar: '--accent-primary-soft',
    textVar: '--accent-text',
    onSolidVar: '--text-on-primary',
  },
  {
    id: 'secondary',
    label: 'Secondary',
    description: 'Links, focus outlines, and supporting emphasis',
    baseVar: '--accent-secondary',
    hoverVar: '--accent-secondary-hover',
    softVar: '--accent-secondary-soft',
    textVar: '--accent-secondary-text',
    onSolidVar: '--text-on-secondary',
  },
  {
    id: 'tertiary',
    label: 'Tertiary',
    description: 'Subtle secondary highlights and accents',
    baseVar: '--accent-tertiary',
    hoverVar: '--accent-tertiary-hover',
    softVar: '--accent-tertiary-soft',
    textVar: '--accent-tertiary-text',
    onSolidVar: '--text-on-tertiary',
  },
  {
    id: 'success',
    label: 'Success',
    description: 'Positive feedback, active badges, and completions',
    baseVar: '--status-success',
    hoverVar: '--status-success-hover',
    softVar: '--status-success-soft',
    textVar: '--status-success-text',
    onSolidVar: '--text-on-success',
  },
  {
    id: 'warning',
    label: 'Warning',
    description: 'Caution states, pending work, and advisories',
    baseVar: '--status-warning',
    hoverVar: '--status-warning-hover',
    softVar: '--status-warning-soft',
    textVar: '--status-warning-text',
    onSolidVar: '--text-on-warning',
  },
  {
    id: 'error',
    label: 'Error',
    description: 'Destructive actions, validation, and failures',
    baseVar: '--status-error',
    hoverVar: '--status-error-hover',
    softVar: '--status-error-soft',
    textVar: '--status-error-text',
    onSolidVar: '--text-on-error',
  },
  {
    id: 'info',
    label: 'Info',
    description: 'Informational notices and neutral callouts',
    baseVar: '--status-info',
    hoverVar: '--status-info-hover',
    softVar: '--status-info-soft',
    textVar: '--status-info-text',
    onSolidVar: '--text-on-info',
  },
]

const colorGroups: readonly ColorGroup[] = [
  {
    id: 'surfaces',
    title: 'Surfaces & Borders',
    description: 'Layered backgrounds, inputs, and hairline boundaries.',
    tokens: [
      { name: 'bg.canvas', cssVar: '--bg-canvas', description: 'Page background' },
      { name: 'bg.elevated', cssVar: '--bg-elevated', description: 'Cards and raised surfaces' },
      { name: 'bg.overlay', cssVar: '--bg-overlay', description: 'Popovers, menus, dialogs' },
      { name: 'bg.panel', cssVar: '--bg-panel', description: 'Recessed sidebars & insets' },
      { name: 'bg.hover', cssVar: '--bg-hover', description: 'Hovered row or item' },
      { name: 'bg.active', cssVar: '--bg-active', description: 'Pressed or selected surface' },
      { name: 'bg.input', cssVar: '--bg-input', description: 'Form field background' },
      { name: 'bg.input-hover', cssVar: '--bg-input-hover', description: 'Hovered form field' },
      { name: 'border.default', cssVar: '--border-default', description: 'Standard divider & border' },
      { name: 'border.control', cssVar: '--border-control', description: 'Form & tab outlines' },
      { name: 'border.hover', cssVar: '--border-hover', description: 'Hovered control outline' },
      { name: 'border.subtle', cssVar: '--border-subtle', description: 'Subtle divider alias' },
    ],
  },
  {
    id: 'text',
    title: 'Text & Foreground',
    description: 'Accessible foreground colors tuned for each theme mode.',
    tokens: [
      { name: 'text.strong', cssVar: '--text-strong', description: 'Headings & high-contrast ink' },
      { name: 'text.primary', cssVar: '--text-primary', description: 'Default interface copy' },
      { name: 'text.muted', cssVar: '--text-muted', description: 'Captions & metadata' },
      { name: 'text.tab-inactive', cssVar: '--text-tab-inactive', description: 'Unselected tab label' },
      { name: 'accent.text', cssVar: '--accent-text', description: 'Readable active accent text' },
      { name: 'text.error-emphasis', cssVar: '--text-error-emphasis', description: 'High-contrast error text' },
      { name: 'text.on-primary', cssVar: '--text-on-primary', description: 'Ink on solid primary fill' },
    ],
  },
  {
    id: 'syntax',
    title: 'Syntax Palette',
    description: 'All ten Ayu editor syntax highlighting roles across every mode.',
    tokens: [
      { name: 'syn.tag', cssVar: '--syn-tag', description: 'Markup & HTML tags' },
      { name: 'syn.func', cssVar: '--syn-func', description: 'Function identifiers' },
      { name: 'syn.entity', cssVar: '--syn-entity', description: 'Types, classes & entities' },
      { name: 'syn.string', cssVar: '--syn-string', description: 'String literals' },
      { name: 'syn.regexp', cssVar: '--syn-regexp', description: 'Regular expressions' },
      { name: 'syn.markup', cssVar: '--syn-markup', description: 'Markdown headings & links' },
      { name: 'syn.keyword', cssVar: '--syn-keyword', description: 'Language keywords' },
      { name: 'syn.special', cssVar: '--syn-special', description: 'Special escapes & decorators' },
      { name: 'syn.constant', cssVar: '--syn-constant', description: 'Constants & numbers' },
      { name: 'syn.operator', cssVar: '--syn-operator', description: 'Operators & punctuation' },
    ],
  },
  {
    id: 'vcs',
    title: 'VCS Palette',
    description: 'Three version-control diff and gutter status hues.',
    tokens: [
      { name: 'vcs.added', cssVar: '--vcs-added', description: 'Added lines & files' },
      { name: 'vcs.modified', cssVar: '--vcs-modified', description: 'Modified lines & files' },
      { name: 'vcs.removed', cssVar: '--vcs-removed', description: 'Deleted lines & files' },
    ],
  },
  {
    id: 'interactive',
    title: 'Interactive & Utility',
    description: 'Tooltips, focus rings, selections, and loading skeletons.',
    tokens: [
      { name: 'tooltip.bg', cssVar: '--tooltip-bg', description: 'Tooltip surface' },
      { name: 'tooltip.text', cssVar: '--tooltip-text', description: 'Tooltip foreground' },
      { name: 'focus.ring', cssVar: '--focus-ring', description: 'Keyboard focus outline' },
      { name: 'row.selected', cssVar: '--row-selected', description: 'Selected table/list row' },
      { name: 'skeleton.base', cssVar: '--skeleton-base', description: 'Loading placeholder fill' },
      { name: 'skeleton.shimmer', cssVar: '--skeleton-shimmer', description: 'Skeleton sweep highlight' },
    ],
  },
]

const modeRefs = ref<Record<string, HTMLElement | null>>({})
const resolvedByMode = ref<Record<AyuAppearance, Record<string, string>>>({
  light: {},
  mirage: {},
  dark: {},
})

function setModeProbeRef(mode: AyuAppearance, el: Element | null) {
  modeRefs.value[mode] = el as HTMLElement | null
}

function rgbToHex(value: string): string {
  const trimmed = value.trim()
  const match = trimmed.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/i)
  if (!match) return trimmed
  const r = Number(match[1])
  const g = Number(match[2])
  const b = Number(match[3])
  const a = match[4] !== undefined ? Number(match[4]) : 1
  if (a < 1) return trimmed
  return [r, g, b]
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
}

const allTrackedVars = Array.from(
  new Set([
    ...AYU_ACCENTS.map((a) => a.cssVar),
    ...Object.values(accentTextVarMap),
    ...rolePalettes.flatMap((r) => [r.baseVar, r.hoverVar, r.softVar, r.textVar, r.onSolidVar]),
    ...colorGroups.flatMap((g) => g.tokens.map((t) => t.cssVar)),
  ])
)

function readResolvedValues() {
  if (typeof window === 'undefined') return
  const next: Record<AyuAppearance, Record<string, string>> = {
    light: {},
    mirage: {},
    dark: {},
  }
  for (const mode of AYU_APPEARANCES) {
    const el = modeRefs.value[mode.id]
    if (!el) continue
    const styles = window.getComputedStyle(el)
    const map: Record<string, string> = {}
    for (const cssVar of allTrackedVars) {
      const raw = styles.getPropertyValue(cssVar).trim()
      if (!raw) continue
      map[cssVar] = raw
    }
    next[mode.id] = map
  }
  resolvedByMode.value = next
}

function formatValue(mode: AyuAppearance, cssVar: string): string {
  const raw = resolvedByMode.value[mode]?.[cssVar]
  if (!raw) return '—'
  if (raw.startsWith('#')) return raw.toUpperCase()
  const hex = rgbToHex(raw)
  return /^[0-9A-F]{6}$/.test(hex) ? `#${hex}` : hex
}

function activeValue(cssVar: string): string {
  return formatValue(appearance.value, cssVar)
}

onMounted(() => {
  void nextTick(readResolvedValues)
})

watch([appearance, accentColor], () => {
  void nextTick(readResolvedValues)
})

async function copyText(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    push({ title: 'Copy failed', description: 'Clipboard access is unavailable here.', variant: 'error' })
    return
  }
  push({ title: 'Copied', description: `${label} (${text})`, variant: 'success' })
}
</script>

<template>
  <div class="colors-page">
    <!-- Hidden scoped theme probes so Light, Mirage, and Dark values resolve live from theme.css -->
    <div class="theme-probes" aria-hidden="true">
      <AyuTheme
        v-for="mode in AYU_APPEARANCES"
        :key="mode.id"
        :appearance="mode.id"
        :accent-color="accentColor"
        :has-background="false"
      >
        <span :ref="(el) => setModeProbeRef(mode.id, el as Element | null)" />
      </AyuTheme>
    </div>

    <header class="colors-intro">
      <div class="colors-intro__copy">
        <AyuText as="h2" variant="headline-md" tone="strong" class="no-m">Colors &amp; Palettes</AyuText>
        <AyuText as="p" variant="body-lg" class="no-m colors-lead">
          Every semantic surface, text, accent, status, syntax, and VCS color in Ayu Radix. Click any token to copy its CSS variable, or switch themes to see values update live.
        </AyuText>
      </div>
      <div class="colors-mode-badges">
        <AyuBadge tone="primary" mono>{{ appearance }}</AyuBadge>
        <AyuBadge tone="neutral" mono>{{ accentColor }}</AyuBadge>
      </div>
    </header>

    <!-- Fixed Accent Swatches -->
    <AyuCard variant="elevated">
      <header class="section-head">
        <AyuText as="h3" variant="title-lg" tone="strong" class="no-m">Accent Swatches</AyuText>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Six fixed Ayu accent hues. Click a card to activate it as the theme accent, or click its variable to copy.
        </AyuText>
      </header>

      <div class="accent-palette-grid">
        <div
          v-for="acc in AYU_ACCENTS"
          :key="acc.id"
          class="accent-palette-card"
          :class="{ 'accent-palette-card--active': accentColor === acc.id }"
        >
          <button
            type="button"
            class="accent-palette-card__swatch"
            :style="{ backgroundColor: `var(${acc.cssVar})` }"
            :aria-label="`Set accent color to ${acc.label}`"
            :aria-pressed="accentColor === acc.id"
            @click="accentColor = acc.id"
          >
            <AyuBadge v-if="accentColor === acc.id" tone="neutral" size="sm">Active</AyuBadge>
          </button>

          <div class="accent-palette-card__body">
            <div class="accent-palette-card__top">
              <AyuText variant="label-lg" tone="strong">{{ acc.label }}</AyuText>
              <button
                type="button"
                class="copy-pill ayu-text-code-sm"
                @click="copyText(activeValue(acc.cssVar), acc.label)"
              >
                {{ activeValue(acc.cssVar) }}
              </button>
            </div>
            <AyuText variant="body-sm" tone="muted" class="no-m">{{ accentDescriptions[acc.id] }}</AyuText>
            <button
              type="button"
              class="token-btn ayu-text-code-sm ayu-muted"
              @click="copyText(`var(${acc.cssVar})`, acc.label)"
            >
              {{ acc.cssVar }}
            </button>
            <div class="mode-strip">
              <AyuTheme
                v-for="mode in AYU_APPEARANCES"
                :key="mode.id"
                :appearance="mode.id"
                :accent-color="acc.id"
                :has-background="false"
                class="mode-chip"
              >
                <span class="mode-chip__dot" :style="{ backgroundColor: `var(${acc.cssVar})` }" />
                <span class="ayu-text-code-sm mode-chip__label">{{ mode.label }}</span>
              </AyuTheme>
            </div>
          </div>
        </div>
      </div>
    </AyuCard>

    <!-- Role Palettes (Primary, Secondary, Tertiary, Success, Warning, Error, Info) -->
    <AyuCard variant="elevated">
      <header class="section-head">
        <AyuText as="h3" variant="title-lg" tone="strong" class="no-m">Semantic Role Palettes</AyuText>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          Each accent and status role ships a coordinated five-step ramp: base, hover, soft tint, readable soft text, and solid foreground.
        </AyuText>
      </header>

      <div class="role-list">
        <div v-for="role in rolePalettes" :key="role.id" class="role-row">
          <div class="role-meta">
            <AyuText variant="label-lg" tone="strong">{{ role.label }}</AyuText>
            <AyuText variant="body-sm" tone="muted" class="no-m">{{ role.description }}</AyuText>
          </div>
          <div class="role-swatches">
            <button
              type="button"
              class="ramp-step"
              :title="`Copy var(${role.baseVar})`"
              @click="copyText(`var(${role.baseVar})`, `${role.label} base`)"
            >
              <span class="ramp-color" :style="{ backgroundColor: `var(${role.baseVar})` }" />
              <span class="ayu-text-label-sm ayu-strong">Base</span>
              <span class="ayu-text-code-sm ayu-muted">{{ activeValue(role.baseVar) }}</span>
            </button>

            <button
              type="button"
              class="ramp-step"
              :title="`Copy var(${role.hoverVar})`"
              @click="copyText(`var(${role.hoverVar})`, `${role.label} hover`)"
            >
              <span class="ramp-color" :style="{ backgroundColor: `var(${role.hoverVar})` }" />
              <span class="ayu-text-label-sm ayu-strong">Hover</span>
              <span class="ayu-text-code-sm ayu-muted">{{ activeValue(role.hoverVar) }}</span>
            </button>

            <button
              type="button"
              class="ramp-step"
              :title="`Copy var(${role.softVar})`"
              @click="copyText(`var(${role.softVar})`, `${role.label} soft`)"
            >
              <span
                class="ramp-color ramp-color--soft"
                :style="{ backgroundColor: `var(${role.softVar})`, color: `var(${role.textVar})` }"
              >Aa</span>
              <span class="ayu-text-label-sm ayu-strong">Soft</span>
              <span class="ayu-text-code-sm ayu-muted ramp-val" :title="activeValue(role.softVar)">{{ activeValue(role.softVar) }}</span>
            </button>

            <button
              type="button"
              class="ramp-step"
              :title="`Copy var(${role.textVar})`"
              @click="copyText(`var(${role.textVar})`, `${role.label} text`)"
            >
              <span
                class="ramp-color ramp-color--text"
                :style="{ color: `var(${role.textVar})` }"
              >Aa</span>
              <span class="ayu-text-label-sm ayu-strong">Text</span>
              <span class="ayu-text-code-sm ayu-muted">{{ activeValue(role.textVar) }}</span>
            </button>

            <button
              type="button"
              class="ramp-step"
              :title="`Copy var(${role.onSolidVar})`"
              @click="copyText(`var(${role.onSolidVar})`, `${role.label} on-solid`)"
            >
              <span
                class="ramp-color ramp-color--solid"
                :style="{ backgroundColor: `var(${role.baseVar})`, color: `var(${role.onSolidVar})` }"
              >Aa</span>
              <span class="ayu-text-label-sm ayu-strong">On Solid</span>
              <span class="ayu-text-code-sm ayu-muted">{{ activeValue(role.onSolidVar) }}</span>
            </button>
          </div>
        </div>
      </div>
    </AyuCard>

    <!-- Grouped Token Palettes with Tri-Mode Swatches -->
    <AyuCard v-for="group in colorGroups" :key="group.id" variant="elevated">
      <header class="section-head">
        <div class="section-head__row">
          <AyuText as="h3" variant="title-lg" tone="strong" class="no-m">{{ group.title }}</AyuText>
          <AyuBadge tone="neutral" size="sm" mono>{{ group.tokens.length }}</AyuBadge>
        </div>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">{{ group.description }}</AyuText>
      </header>

      <div class="token-table-wrap">
        <table class="token-table">
          <thead>
            <tr>
              <th class="ayu-text-label-sm ayu-muted">Token</th>
              <th class="ayu-text-label-sm ayu-muted">Role</th>
              <th v-for="mode in AYU_APPEARANCES" :key="mode.id" class="ayu-text-label-sm ayu-muted">
                {{ mode.label }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="tok in group.tokens" :key="tok.cssVar">
              <td class="token-col">
                <button
                  type="button"
                  class="token-copy"
                  :title="`Copy var(${tok.cssVar})`"
                  @click="copyText(`var(${tok.cssVar})`, tok.name)"
                >
                  <span class="swatch-square" :style="{ backgroundColor: `var(${tok.cssVar})` }" />
                  <span class="token-copy__text">
                    <span class="ayu-text-code-sm ayu-strong">{{ tok.name }}</span>
                    <span class="ayu-text-code-sm ayu-muted">{{ tok.cssVar }}</span>
                  </span>
                </button>
              </td>
              <td class="ayu-text-body-sm ayu-muted role-col">{{ tok.description }}</td>
              <td v-for="mode in AYU_APPEARANCES" :key="mode.id" class="mode-col">
                <button
                  type="button"
                  class="mode-swatch-btn"
                  :class="{ 'mode-swatch-btn--active': appearance === mode.id }"
                  :title="`Copy ${formatValue(mode.id, tok.cssVar)}`"
                  @click="copyText(formatValue(mode.id, tok.cssVar), `${tok.name} (${mode.label})`)"
                >
                  <AyuTheme :appearance="mode.id" :accent-color="accentColor" :has-background="false" class="mode-swatch-scope">
                    <span class="mode-swatch-box" :style="{ backgroundColor: `var(${tok.cssVar})` }" />
                  </AyuTheme>
                  <span class="ayu-text-code-sm mode-swatch-val">{{ formatValue(mode.id, tok.cssVar) }}</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AyuCard>
  </div>
</template>

<style scoped>
.colors-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  min-width: 0;
}

.theme-probes {
  position: fixed;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0;
}

.colors-intro {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.colors-intro__copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-width: 72ch;
}

.colors-lead {
  color: var(--text-primary);
}

.colors-mode-badges {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.section-head {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.section-head__row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.no-m {
  margin: 0;
}

/* Accent Swatch Cards */
.accent-palette-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-3);
}

@media (min-width: 560px) {
  .accent-palette-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .accent-palette-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.accent-palette-card {
  display: flex;
  flex-direction: column;
  border-radius: var(--radius-panel);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--surface-panel-bg);
  overflow: hidden;
  transition: border-color var(--duration-state-change) var(--ease-out-expo);
}

.accent-palette-card--active {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 1px var(--accent-primary);
}

.accent-palette-card__swatch {
  height: calc(56px * var(--ayu-scaling));
  border: none;
  padding: var(--space-2);
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  cursor: pointer;
}

.accent-palette-card__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3);
}

.accent-palette-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.copy-pill,
.token-btn {
  border: none;
  background: transparent;
  padding: 0;
  margin: 0;
  cursor: pointer;
  text-align: left;
  color: var(--text-muted);
}

.copy-pill {
  padding: 2px var(--space-2);
  border-radius: var(--radius-badge);
  background-color: var(--bg-elevated);
  border: var(--border-width-thin) solid var(--border-subtle);
  color: var(--text-strong);
}

.mode-strip {
  display: flex;
  gap: var(--space-2);
  margin-top: var(--space-1);
}

.mode-chip {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 4px 6px;
  border-radius: var(--radius-badge);
  background-color: var(--bg-elevated);
  border: var(--border-width-thin) solid var(--border-default);
}

.mode-chip__dot {
  width: 10px;
  height: 10px;
  border-radius: var(--radius-full);
  flex-shrink: 0;
}

.mode-chip__label {
  color: var(--text-primary);
}

/* Role Ramps */
.role-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.role-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-3);
  padding-bottom: var(--space-4);
  border-bottom: var(--border-width-thin) solid var(--border-subtle);
}

.role-row:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

@media (min-width: 960px) {
  .role-row {
    grid-template-columns: 220px minmax(0, 1fr);
    align-items: center;
  }
}

.role-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.role-swatches {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(118px, 1fr));
  gap: var(--space-2);
}

.ramp-step {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  padding: var(--space-2);
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid var(--border-subtle);
  background-color: var(--surface-panel-bg);
  text-align: left;
  cursor: pointer;
  transition: border-color var(--duration-state-change) var(--ease-out-expo);
}

.ramp-val {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ramp-color {
  height: calc(36px * var(--ayu-scaling));
  border-radius: var(--radius-badge);
  border: var(--border-width-thin) solid var(--border-default);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: var(--text-label-md);
}

.ramp-color--text {
  background-color: var(--bg-elevated);
}

/* Tri-mode Token Table */
.token-table-wrap {
  overflow-x: auto;
}

.token-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 680px;
}

.token-table th {
  text-align: left;
  padding: var(--space-2) var(--space-3);
  border-bottom: var(--border-width-thin) solid var(--border-default);
  white-space: nowrap;
}

.token-table td {
  padding: var(--space-2) var(--space-3);
  border-bottom: var(--border-width-thin) solid var(--border-subtle);
  vertical-align: middle;
}

.token-table tbody tr:last-child td {
  border-bottom: none;
}

.token-col {
  width: 240px;
}

.role-col {
  min-width: 160px;
}

.mode-col {
  width: 132px;
}

.token-copy {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  border: none;
  background: transparent;
  padding: 2px 4px;
  margin: -2px -4px;
  border-radius: var(--radius-control);
  cursor: pointer;
  text-align: left;
}

.token-copy__text {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.swatch-square {
  width: calc(24px * var(--ayu-scaling));
  height: calc(24px * var(--ayu-scaling));
  border-radius: var(--radius-badge);
  border: var(--border-width-thin) solid var(--border-default);
  flex-shrink: 0;
}

.mode-swatch-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: 4px 8px;
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid transparent;
  background-color: transparent;
  cursor: pointer;
  max-width: 180px;
}

.mode-swatch-btn--active {
  border-color: var(--border-control);
  background-color: var(--surface-panel-bg);
}

.mode-swatch-scope {
  display: inline-flex;
  padding: 3px;
  border-radius: var(--radius-badge);
  background-color: var(--bg-canvas);
  border: var(--border-width-thin) solid var(--border-default);
  flex-shrink: 0;
}

.mode-swatch-box {
  width: 16px;
  height: 16px;
  border-radius: 3px;
  border: var(--border-width-thin) solid var(--border-subtle);
}

.mode-swatch-val {
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (hover: hover) {
  .accent-palette-card:hover {
    border-color: var(--border-hover);
  }

  .accent-palette-card--active:hover {
    border-color: var(--accent-primary-hover);
  }

  .copy-pill:hover,
  .token-btn:hover {
    color: var(--accent-text);
  }

  .ramp-step:hover,
  .mode-swatch-btn:hover {
    border-color: var(--border-hover);
  }

  .token-copy:hover {
    background-color: var(--bg-hover);
  }
}
</style>
