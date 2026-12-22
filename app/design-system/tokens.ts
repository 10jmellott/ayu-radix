export type AyuAppearance = 'light' | 'mirage' | 'dark'
export type AyuAccentColor = 'amber' | 'blue' | 'purple' | 'green' | 'cyan' | 'red'
export type AyuRadius = 'none' | 'small' | 'medium' | 'large' | 'full'
export type AyuScaling = '90%' | '95%' | '100%' | '105%' | '110%'
export type AyuPanelBackground = 'solid' | 'translucent'

export interface AyuThemeConfig {
  appearance: AyuAppearance
  accentColor: AyuAccentColor
  radius: AyuRadius
  scaling: AyuScaling
  panelBackground: AyuPanelBackground
  motionSpeed: number
}

export const DEFAULT_THEME_CONFIG: AyuThemeConfig = {
  appearance: 'light',
  accentColor: 'amber',
  radius: 'medium',
  scaling: '100%',
  panelBackground: 'solid',
  motionSpeed: 100,
}

export const AYU_APPEARANCES: readonly { id: AyuAppearance; label: string; icon: string }[] = [
  { id: 'light', label: 'Light', icon: 'sun' },
  { id: 'mirage', label: 'Mirage', icon: 'contrast' },
  { id: 'dark', label: 'Dark', icon: 'moon' },
] as const

export const AYU_ACCENTS: readonly { id: AyuAccentColor; label: string; cssVar: string }[] = [
  { id: 'amber', label: 'Amber', cssVar: '--swatch-amber' },
  { id: 'blue', label: 'Blue', cssVar: '--swatch-blue' },
  { id: 'purple', label: 'Purple', cssVar: '--swatch-purple' },
  { id: 'green', label: 'Green', cssVar: '--swatch-green' },
  { id: 'cyan', label: 'Cyan', cssVar: '--swatch-cyan' },
  { id: 'red', label: 'Red', cssVar: '--swatch-red' },
] as const

export const AYU_RADII: readonly { id: AyuRadius; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'small', label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'large', label: 'Large' },
  { id: 'full', label: 'Full' },
] as const

export const AYU_SCALINGS: readonly AyuScaling[] = ['90%', '95%', '100%', '105%', '110%'] as const

export const AYU_PANEL_BACKGROUNDS: readonly { id: AyuPanelBackground; label: string }[] = [
  { id: 'solid', label: 'Solid' },
  { id: 'translucent', label: 'Translucent' },
] as const

export interface TokenSwatch {
  name: string
  cssVar: string
  category: 'surface' | 'accent' | 'status' | 'syntax' | 'vcs'
  description: string
}

export const SEMANTIC_COLOR_TOKENS: readonly TokenSwatch[] = [
  // Surfaces
  { name: 'bg.canvas', cssVar: '--bg-canvas', category: 'surface', description: 'Primary app canvas' },
  { name: 'bg.elevated', cssVar: '--bg-elevated', category: 'surface', description: 'Cards, dialogs, menus' },
  { name: 'bg.panel', cssVar: '--bg-panel', category: 'surface', description: 'Recessed sidebars & insets' },
  { name: 'bg.hover', cssVar: '--bg-hover', category: 'surface', description: 'Interactive hover surface' },
  { name: 'border.default', cssVar: '--border-default', category: 'surface', description: 'Standard hairline border' },
  { name: 'border.subtle', cssVar: '--border-subtle', category: 'surface', description: 'Divider color; alias of border.default' },
  // Accents
  { name: 'accent.primary', cssVar: '--accent-primary', category: 'accent', description: 'Primary interactive accent' },
  { name: 'accent.secondary', cssVar: '--accent-secondary', category: 'accent', description: 'Links & focus accents' },
  { name: 'accent.tertiary', cssVar: '--accent-tertiary', category: 'accent', description: 'Secondary highlights' },
  // Status
  { name: 'status.success', cssVar: '--status-success', category: 'status', description: 'Positive / active state' },
  { name: 'status.warning', cssVar: '--status-warning', category: 'status', description: 'Pending / caution state' },
  { name: 'status.error', cssVar: '--status-error', category: 'status', description: 'Destructive / invalid state' },
  { name: 'status.info', cssVar: '--status-info', category: 'status', description: 'Informational feedback' },
  // Syntax (all 10 Ayu roles)
  { name: 'syntax.tag', cssVar: '--syn-tag', category: 'syntax', description: 'Markup & HTML tags' },
  { name: 'syntax.func', cssVar: '--syn-func', category: 'syntax', description: 'Function identifiers' },
  { name: 'syntax.entity', cssVar: '--syn-entity', category: 'syntax', description: 'Types, classes & entities' },
  { name: 'syntax.string', cssVar: '--syn-string', category: 'syntax', description: 'String literals' },
  { name: 'syntax.regexp', cssVar: '--syn-regexp', category: 'syntax', description: 'Regular expressions' },
  { name: 'syntax.markup', cssVar: '--syn-markup', category: 'syntax', description: 'Markdown headings & links' },
  { name: 'syntax.keyword', cssVar: '--syn-keyword', category: 'syntax', description: 'Language keywords' },
  { name: 'syntax.special', cssVar: '--syn-special', category: 'syntax', description: 'Special escapes & decorators' },
  { name: 'syntax.constant', cssVar: '--syn-constant', category: 'syntax', description: 'Constants & numbers' },
  { name: 'syntax.operator', cssVar: '--syn-operator', category: 'syntax', description: 'Operators & punctuation' },
  // VCS
  { name: 'vcs.added', cssVar: '--vcs-added', category: 'vcs', description: 'Added lines & files' },
  { name: 'vcs.modified', cssVar: '--vcs-modified', category: 'vcs', description: 'Modified lines & files' },
  { name: 'vcs.removed', cssVar: '--vcs-removed', category: 'vcs', description: 'Deleted lines & files' },
] as const

export const SPACING_TOKENS = [
  { token: 'space-1', cssVar: '--space-1', basePx: 4 },
  { token: 'space-2', cssVar: '--space-2', basePx: 8 },
  { token: 'space-3', cssVar: '--space-3', basePx: 12 },
  { token: 'space-4', cssVar: '--space-4', basePx: 16 },
  { token: 'space-5', cssVar: '--space-5', basePx: 24 },
  { token: 'space-6', cssVar: '--space-6', basePx: 32 },
  { token: 'space-7', cssVar: '--space-7', basePx: 40 },
  { token: 'space-8', cssVar: '--space-8', basePx: 48 },
  { token: 'space-9', cssVar: '--space-9', basePx: 64 },
] as const

export const TYPOGRAPHY_TOKENS = [
  { role: 'display-lg', className: 'ayu-text-display-lg', font: 'Montserrat', spec: '60px / 60px · 700', sample: 'Display' },
  { role: 'headline-lg', className: 'ayu-text-headline-lg', font: 'Montserrat', spec: '35px / 40px · 700', sample: 'Headline Large' },
  { role: 'headline-md', className: 'ayu-text-headline-md', font: 'Montserrat', spec: '28px / 36px · 600', sample: 'Headline Medium' },
  { role: 'headline-sm', className: 'ayu-text-headline-sm', font: 'Montserrat', spec: '24px / 30px · 600', sample: 'Headline Small' },
  { role: 'title-lg', className: 'ayu-text-title-lg', font: 'Montserrat', spec: '20px / 28px · 600', sample: 'Title Large' },
  { role: 'title-md', className: 'ayu-text-title-md', font: 'Montserrat', spec: '18px / 26px · 600', sample: 'Title Medium' },
  { role: 'body-lg', className: 'ayu-text-body-lg', font: 'Montserrat', spec: '16px / 24px · 400', sample: 'Body Large — readable technical prose.' },
  { role: 'body-md', className: 'ayu-text-body-md', font: 'Montserrat', spec: '14px / 20px · 400', sample: 'Body Medium — default interface copy.' },
  { role: 'body-sm', className: 'ayu-text-body-sm', font: 'Montserrat', spec: '12px / 16px · 400', sample: 'Body Small — helper and caption text.' },
  { role: 'label-lg', className: 'ayu-text-label-lg', font: 'Montserrat', spec: '14px / 20px · 500', sample: 'Label Large' },
  { role: 'label-md', className: 'ayu-text-label-md', font: 'Montserrat', spec: '12px / 16px · 500', sample: 'Label Medium' },
  { role: 'label-sm', className: 'ayu-text-label-sm', font: 'Montserrat', spec: '12px / 14px · 500', sample: 'Label Small' },
  { role: 'code-md', className: 'ayu-text-code-md', font: 'Fira Code', spec: '13px / 20px · 400', sample: 'const ayuRadix = { modes: 3, primitives: 35 };' },
  { role: 'code-sm', className: 'ayu-text-code-sm', font: 'Fira Code', spec: '12px / 16px · 400', sample: 'pnpm dev' },
] as const

export const MOTION_TOKENS = [
  { name: 'state-change', duration: '100ms', easing: 'cubic-bezier(0.16, 1, 0.3, 1)', use: 'Button press, checkbox, switch thumb' },
  { name: 'popover-enter', duration: '160ms', easing: 'cubic-bezier(0.16, 1, 0.3, 1)', use: 'Dropdown, select, tooltip, hover card' },
  { name: 'surface-enter', duration: '200ms', easing: 'cubic-bezier(0.16, 1, 0.3, 1)', use: 'Dialog, alert dialog, drawer' },
  { name: 'surface-exit', duration: '150ms', easing: 'cubic-bezier(0.3, 0, 1, 1)', use: 'Overlay dismissal' },
  { name: 'theme-switch', duration: '220ms', easing: 'cubic-bezier(0.16, 1, 0.3, 1)', use: 'Light ↔ Mirage ↔ Dark surface glide' },
] as const
