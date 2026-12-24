import { describe, it, expect, beforeEach } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { nextTick } from 'vue'
import { useAyuTheme } from '~/composables/useAyuTheme'
import {
  AYU_ACCENTS,
  AYU_APPEARANCES,
  AYU_RADII,
  AYU_SCALINGS,
  SEMANTIC_COLOR_TOKENS,
  SPACING_TOKENS,
} from '~/design-system/tokens'
import type { BundleReport } from '~/data/bundleReport.generated'

const ROOT = process.cwd()

function walkVueFiles(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true })
  const out: string[] = []
  for (const e of entries) {
    const full = join(dir, e.name)
    if (e.isDirectory()) out.push(...walkVueFiles(full))
    else if (e.name.endsWith('.vue')) out.push(full)
  }
  return out
}

describe('Ayu Radix Design System Contract', () => {
  beforeEach(() => {
    const { resetTheme } = useAyuTheme()
    resetTheme()
  })

  it('falls back to a valid package version for non-semver release tags', () => {
    const rootPackageVersion = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version
    const invalidVersions = [
      'v1',
      'v1.2.3-01',
      'v1.2.3-alpha.01',
      'v9007199254740992.0.0',
      `v1.2.3-${'a'.repeat(251)}`,
    ]

    for (const invalidVersion of invalidVersions) {
      const result = spawnSync(process.execPath, ['scripts/build-design-system-pkg.mjs'], {
        cwd: ROOT,
        env: {
          ...process.env,
          PACKAGE_VERSION: invalidVersion,
          GITHUB_REPOSITORY_OWNER: '10jmellott',
          GITHUB_REPOSITORY: '10jmellott/ayu-radix',
        },
        encoding: 'utf8',
      })

      expect(result.status).toBe(0)
      const staged = JSON.parse(readFileSync(join(ROOT, '.pkg', 'ayu-radix', 'package.json'), 'utf8'))
      expect(staged.version).toBe(rootPackageVersion)
    }

    const validPrerelease = spawnSync(process.execPath, ['scripts/build-design-system-pkg.mjs'], {
      cwd: ROOT,
      env: {
        ...process.env,
        PACKAGE_VERSION: 'v1.2.3-alpha.1',
        GITHUB_REPOSITORY_OWNER: '10jmellott',
        GITHUB_REPOSITORY: '10jmellott/ayu-radix',
      },
      encoding: 'utf8',
    })

    expect(validPrerelease.status).toBe(0)
    const staged = JSON.parse(readFileSync(join(ROOT, '.pkg', 'ayu-radix', 'package.json'), 'utf8'))
    expect(staged.version).toBe('1.2.3-alpha.1')
  })

  it('defines tri-mode appearances, 6 accents, 5 radii, and 5 scaling factors', () => {
    expect(AYU_APPEARANCES.map((a) => a.id)).toEqual(['light', 'mirage', 'dark'])
    expect(AYU_ACCENTS).toHaveLength(6)
    expect(AYU_RADII.map((r) => r.id)).toEqual(['none', 'small', 'medium', 'large', 'full'])
    expect(AYU_SCALINGS).toEqual(['90%', '95%', '100%', '105%', '110%'])
    expect(SPACING_TOKENS).toHaveLength(9)
    expect(SEMANTIC_COLOR_TOKENS.filter((t) => t.category === 'syntax')).toHaveLength(10)
    expect(SEMANTIC_COLOR_TOKENS.filter((t) => t.category === 'vcs')).toHaveLength(3)
  })

  it('applies semantic data attributes to documentElement when theme state changes', async () => {
    const { appearance, accentColor, radius, scaling, panelBackground, themeCodeSnippet } = useAyuTheme()

    appearance.value = 'mirage'
    accentColor.value = 'purple'
    radius.value = 'large'
    scaling.value = '105%'
    panelBackground.value = 'translucent'
    await nextTick()

    const root = document.documentElement
    expect(root.getAttribute('data-theme')).toBe('mirage')
    expect(root.getAttribute('data-accent')).toBe('purple')
    expect(root.getAttribute('data-radius')).toBe('large')
    expect(root.getAttribute('data-scaling')).toBe('105%')
    expect(root.getAttribute('data-panel-bg')).toBe('translucent')
    expect(themeCodeSnippet.value).toContain('appearance="mirage"')
    expect(themeCodeSnippet.value).toContain('accent-color="purple"')
    expect(themeCodeSnippet.value).toContain('radius="large"')
    expect(themeCodeSnippet.value).toContain('scaling="105%"')
    expect(themeCodeSnippet.value).toContain('panel-background="translucent"')
  })

  it('uses fixed --swatch-* CSS variables for AYU_ACCENTS instead of --accent-primary', async () => {
    const { accentColor } = useAyuTheme()

    for (const accent of AYU_ACCENTS) {
      expect(accent.cssVar).toMatch(/^--swatch-[a-z]+$/)
      expect(accent.cssVar).toBe(`--swatch-${accent.id}`)
      expect(accent.cssVar).not.toBe('--accent-primary')
    }

    const amber = AYU_ACCENTS.find((a) => a.id === 'amber')
    expect(amber?.cssVar).toBe('--swatch-amber')

    // Switching the active accent must never alter Amber's fixed swatch variable
    accentColor.value = 'purple'
    await nextTick()
    expect(AYU_ACCENTS.find((a) => a.id === 'amber')?.cssVar).toBe('--swatch-amber')
  })

  it('keeps every text field at 16px or larger on touch devices so iOS does not zoom on focus', () => {
    const tokens = readFileSync(join(ROOT, 'app/assets/css/tokens.css'), 'utf8')
    expect(tokens).toMatch(/@media \(pointer: coarse\) \{\s*:root \{\s*--field-font-size-min: 16px;/)

    // Every font-size on a field's own class must go through the floor
    const fieldSelectors: Record<string, RegExp> = {
      Input: /\.ayu-input(?:--[a-z]+)?$/,
      PasswordField: /\.ayu-pw-input$/,
      OtpField: /\.ayu-otp__slot$/,
      Select: /\.ayu-select-(?:native|trigger)$/,
    }
    for (const [name, selector] of Object.entries(fieldSelectors)) {
      const source = readFileSync(join(ROOT, `app/components/ayu/${name}.vue`), 'utf8')
      const style = source.slice(source.indexOf('<style')).replace(/\/\*[\s\S]*?\*\//g, '')
      const sizes = [...style.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
        .filter(([, sel]) => selector.test(sel!.trim()))
        .flatMap(([, , body]) => [...body!.matchAll(/font-size:\s*([^;]+);/g)].map((m) => m[1]!))
      expect(sizes.length, name).toBeGreaterThan(0)
      for (const size of sizes) {
        expect(size, name).toMatch(/^max\(var\(--field-font-size-min\), /)
      }
    }
  })

  it('enforces zero hardcoded hex color literals across all Vue files in app/components and app/pages', () => {
    const vueFiles = [
      ...walkVueFiles(join(ROOT, 'app', 'components')),
      ...walkVueFiles(join(ROOT, 'app', 'pages')),
    ]
    expect(vueFiles.length).toBeGreaterThan(30)

    const normalizedPaths = vueFiles.map((f) => f.replace(/\\/g, '/'))
    expect(normalizedPaths.some((p) => p.endsWith('/app/components/ayu/Callout.vue'))).toBe(true)
    expect(normalizedPaths.some((p) => p.endsWith('/app/components/ayu/IconButton.vue'))).toBe(true)
    expect(normalizedPaths.some((p) => p.endsWith('/app/components/ayu/AvatarGroup.vue'))).toBe(true)
    expect(normalizedPaths.some((p) => p.endsWith('/app/components/playground/PlaygroundPanel.vue'))).toBe(true)
    expect(normalizedPaths.some((p) => p.endsWith('/app/pages/index.vue'))).toBe(true)

    const hexRegex = /#[0-9a-fA-F]{3,8}\b/g
    const inlineColorHexRegex = /(?:style|fill|stroke|color|background[^:=]*)[:=]\s*['"`]?[^'"`>\n]*#[0-9a-fA-F]{3,8}\b/gi
    const violations: string[] = []

    for (const file of vueFiles) {
      const content = readFileSync(file, 'utf8')
      const styleBlocks = content.match(/<style[\s\S]*?<\/style>/g) ?? []
      for (const block of styleBlocks) {
        const hits = block.match(hexRegex)
        if (hits) {
          violations.push(`${file} (<style>): ${hits.join(', ')}`)
        }
      }

      const withoutStyle = content.replace(/<style[\s\S]*?<\/style>/g, '')
      const inlineHits = withoutStyle.match(inlineColorHexRegex)
      if (inlineHits) {
        violations.push(`${file} (inline): ${inlineHits.join(', ')}`)
      }
    }

    expect(violations).toEqual([])
  })

  it('uses every Ayu primitive across Playground and Layouts examples', () => {
    const playgroundSource = readFileSync(join(ROOT, 'app', 'components', 'playground', 'PlaygroundPanel.vue'), 'utf8')
    const playgroundTemplate = playgroundSource.slice(playgroundSource.indexOf('<template>'))
    const layoutsSource = readFileSync(join(ROOT, 'app', 'components', 'playground', 'LayoutsPanel.vue'), 'utf8')
    const layoutsTemplate = layoutsSource.slice(layoutsSource.indexOf('<template>'))

    // Full-page layout shells and mobile BottomNav live in the Layouts tab (and parent shell),
    // not nested inside the Playground release console.
    const layoutPrimitives = new Set([
      'BentoLayout',
      'BottomNav',
      'DesktopLayout',
      'SidebarLayout',
      'SiteLayout',
      'SplitLayout',
    ])

    const allPrimitives = readdirSync(join(ROOT, 'app', 'components', 'ayu'))
      .map((file) => file.replace('.vue', ''))
      // The viewport is mounted once in app.vue; the example drives it through useToast()
      .filter((name) => name !== 'ToastViewport')

    const missingInPlayground = allPrimitives
      .filter((name) => !layoutPrimitives.has(name))
      .filter((name) => !new RegExp(`<Ayu${name}[\\s>]`).test(playgroundTemplate))

    const missingInLayouts = allPrimitives
      .filter((name) => layoutPrimitives.has(name))
      .filter((name) => !new RegExp(`<Ayu${name}[\\s>]`).test(layoutsTemplate))

    expect(missingInPlayground).toEqual([])
    expect(missingInLayouts).toEqual([])
    expect(playgroundSource).toContain('useToast()')
  })

  it('does not include any Radix UI npm package in package.json', () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
    const allDeps = [
      ...Object.keys(pkg.dependencies ?? {}),
      ...Object.keys(pkg.devDependencies ?? {}),
    ]
    const forbidden = allDeps.filter((dep) =>
      dep.startsWith('@radix-ui/') || dep.includes('radix-vue') || dep.includes('reka-ui')
    )
    expect(forbidden).toEqual([])
  })

  it('exports a valid auto-generated bundle report with source file inventory', () => {
    const report = JSON.parse(
      readFileSync(join(ROOT, 'app', 'public', 'bundle-report.json'), 'utf8')
    ) as BundleReport
    expect(report.generatedAt).toBeTruthy()
    expect(report.summary.totalSourceFiles).toBeGreaterThan(40)
    expect(report.summary.totalSourceLines).toBeGreaterThan(2000)
    expect(report.optimizations.length).toBeGreaterThanOrEqual(3)
    expect(report.projectFiles.some((f) => f.path === 'nuxt.config.ts')).toBe(true)
  })
})

describe('Ayu component geometry contracts', () => {
  const css = (path: string) =>
    readFileSync(join(ROOT, ...path.split('/')), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

  it('re-declares every --ayu-scaling-derived token on [data-scaling] so nested <AyuTheme scaling> works', () => {
    const tokens = css('app/assets/css/tokens.css')
    const blocks = [...tokens.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    for (const [, selector = '', body = ''] of blocks) {
      if (!body.includes('var(--ayu-scaling)')) continue
      expect(selector, `block declaring scaled tokens: ${selector.trim()}`).toContain('[data-scaling]')
    }
    expect(tokens).toMatch(/:root,\s*\[data-scaling\]\s*\{[^}]*--space-4:/)
    expect(tokens).toMatch(/:root,\s*\[data-scaling\]\s*\{[^}]*--text-body-md:/)
  })

  it('centers the tooltip with `translate` so the enter animation transform cannot override it', () => {
    const style = css('app/components/ayu/Tooltip.vue').split('<style')[1] ?? ''
    const rule = style.match(/\.ayu-tooltip\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(rule).toMatch(/translate:\s*-50%/)
    expect(rule).not.toMatch(/(^|[^-])transform:/)
  })

  it('moves the Switch thumb exactly to the inner track edge when checked', () => {
    const style = css('app/components/ayu/Switch.vue').split('<style')[1] ?? ''
    const px = (re: RegExp) => Number(style.match(re)?.[1])
    const track = px(/\.ayu-switch\s*\{[^}]*width:\s*calc\((\d+)px/)
    const pad = px(/\.ayu-switch\s*\{[^}]*padding:\s*calc\((\d+)px/)
    const thumb = px(/\.ayu-switch__thumb\s*\{[^}]*width:\s*calc\((\d+)px/)
    const travel = style.match(/translateX\(calc\((\d+)px \* var\(--ayu-scaling\)\)\)/)
    expect(travel, 'checked thumb transform').toBeTruthy()
    expect(Number(travel![1])).toBe(track - 2 * pad - thumb)
  })

  it('keeps the Switch track borderless with a soft accent fill when off', () => {
    const style = css('app/components/ayu/Switch.vue').split('<style')[1] ?? ''
    const track = style.match(/\.ayu-switch\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(track).toMatch(/border:\s*none/)
    expect(track).toContain('color-mix(in srgb, var(--accent-primary) 12%, transparent)')
    expect(style).not.toMatch(/border-color|--border-/)
  })

  it('keeps the Progress track borderless with a soft fill in its own tone', () => {
    const style = css('app/components/ayu/Progress.vue').split('<style')[1] ?? ''
    const track = style.match(/\.ayu-progress\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(track).toContain('color-mix(in srgb, var(--progress-tone) 12%, transparent)')
    expect(style).toMatch(/\.ayu-progress__bar\s*\{[^}]*background-color:\s*var\(--progress-tone\)/)
    for (const tone of ['primary', 'secondary', 'success', 'warning', 'error']) {
      expect(style, tone).toMatch(new RegExp(`\\.ayu-progress--${tone}\\s*\\{\\s*--progress-tone:`))
    }
    expect(track).not.toMatch(/border:|border-width|border-color/)
  })

  it('limits hover styles to devices that can hover', () => {
    // :hover does more than decorate here: it lifts an open popover's card and reveals a scrollbar
    const exceptions = /^\.ayu-(card:hover|scroll-area--type-hover:hover)/
    const files = [...walkVueFiles(join(ROOT, 'app')), join(ROOT, 'app/assets/css/base.css')]
    let limited = 0
    for (const file of files) {
      const source = readFileSync(file, 'utf8')
      const style = file.endsWith('.vue') ? (source.split('<style')[1] ?? '').replace(/^[^>]*>/, '') : source
      const parents: string[] = []
      for (const [, text, end] of style.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]*)([{};])/g)) {
        if (end === '}') parents.pop()
        if (end !== '{') continue
        const selector = text!.trim()
        if (selector.includes(':hover') && !exceptions.test(selector)) {
          expect(parents, `${file}: ${selector}`).toContain('@media (hover: hover)')
          limited++
        }
        parents.push(selector)
      }
    }
    expect(limited).toBeGreaterThan(30)
  })
})
