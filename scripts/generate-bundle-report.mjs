#!/usr/bin/env node
/**
 * Auto-generates bundle size metrics and key project file inventory.
 * Outputs:
 *   - app/public/bundle-report.json (and .output/public/bundle-report.json if built)
 *   - app/data/bundleReport.generated.ts (typed fallback & schema)
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'
import { brotliCompressSync, gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const PUBLIC_OUT = join(ROOT, '.output', 'public')
const TAURI_RELEASE = join(ROOT, 'src-tauri', 'target', 'release')

function toPosix(p) {
  return p.split('\\').join('/')
}

function walkFiles(dir, ignoreDirs = new Set()) {
  if (!existsSync(dir)) return []
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!ignoreDirs.has(entry.name)) {
        out.push(...walkFiles(full, ignoreDirs))
      }
    } else if (entry.isFile()) {
      out.push(full)
    }
  }
  return out
}

function measureFile(filePath) {
  const buf = readFileSync(filePath)
  return {
    rawBytes: buf.length,
    gzipBytes: gzipSync(buf, { level: 9 }).length,
    brotliBytes: brotliCompressSync(buf).length,
  }
}

function countLines(filePath) {
  const text = readFileSync(filePath, 'utf8')
  if (!text.length) return 0
  return text.split(/\r?\n/).length
}

function parseInitialRefsFromIndexHtml() {
  const indexPath = join(PUBLIC_OUT, 'index.html')
  if (!existsSync(indexPath)) return new Set()
  const html = readFileSync(indexPath, 'utf8')
  const refs = new Set()
  const attrRegex = /(?:src|href)=["'][^"'?#]*?(_nuxt\/[^"'?#]+)["']/g
  let match
  while ((match = attrRegex.exec(html)) !== null) {
    refs.add(match[1])
  }
  return refs
}

function classifyOutputAsset(relPath, initialRefs) {
  const ext = extname(relPath).toLowerCase()
  if (ext === '.js' || ext === '.mjs') {
    return initialRefs.has(relPath) ? 'entry-js' : 'lazy-js'
  }
  if (ext === '.css') {
    return initialRefs.has(relPath) ? 'entry-css' : 'lazy-css'
  }
  if (['.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico', '.gif', '.avif'].includes(ext)) {
    return 'image'
  }
  if (ext === '.html') return 'html'
  return 'other'
}

const KNOWN_DESCRIPTIONS = {
  'README.md': 'Human onboarding guide, feature overview, quick-start commands & template usage',
  'AGENTS.md': 'AI coding agent invariants, semantic token conventions & verification checklist',
  'REVIEW.md': 'Code review risk matrix, merge-blocking invariants & review output rubric',
  '.github/workflows/ci.yml': 'GitHub Actions merge gates (unit tests, typecheck, web build & Tauri Rust check)',
  '.github/workflows/publish-design-system.yml': 'GitHub Actions workflow publishing ONLY the design system to GitHub Packages npm',
  '.github/workflows/deploy-pages.yml': 'GitHub Actions workflow deploying the static SPA to GitHub Pages (/ayu-radix/)',
  'scripts/build-design-system-pkg.mjs': 'Stages the standalone design-system-only npm package into .pkg/ayu-radix',
  'app/composables/useAssetUrl.ts': 'Base-URL-aware public asset path resolver for GitHub Pages (/ayu-radix/) & Tauri (/)',
  'nuxt.config.ts': 'Nuxt 4 SPA, @nuxt/icon, Vite es2022 build & Tauri dev server configuration',
  'package.json': 'Project manifest, pnpm scripts, and zero-Radix dependency list',
  'vitest.config.ts': 'Vitest + happy-dom unit test runner configuration',
  'scripts/generate-bundle-report.mjs': 'Zero-dependency Node script generating bundle & file telemetry',
  'docs/DESIGN_SYSTEM.md': 'Canonical Ayu Radix design system specification & component inventory',
  'app/app.vue': 'Root Nuxt shell wiring <AyuTheme>, Tauri runtime sync, and toast viewport',
  'app/pages/index.vue': 'Interactive playground shell with lazy-loaded tabs and theme customizer',
  'app/assets/css/tokens.css': 'Dynamic Radix 9-step typography/spacing, contextual & concentric radii',
  'app/assets/css/theme.css': 'Tri-mode Light/Mirage/Dark semantic palette, accents & glass tokens',
  'app/assets/css/motion.css': 'GPU-friendly transitions, spinner/shimmer keyframes & reduced motion',
  'app/assets/css/base.css': 'Semantic reset, stable scrollbar gutter, typography & surface utilities',
  'app/assets/css/primitives.css': 'Shared component primitives: tones, controls, fields, overlays, menus & button variants',
  'app/design-system/tokens.ts': 'Typed token metadata for appearances, accents, spacing, typography & motion',
  'app/composables/useAyuTheme.ts': 'Reactive theme provider state with localStorage & DOM data-* sync',
  'app/composables/useTauriRuntime.ts': 'Unified Tauri v2 IPC & Web SPA runtime detection with graceful fallback',
  'app/composables/useToast.ts': 'Global reactive notification toast queue composable',
  'app/composables/useDismiss.ts': 'Shared outside-click / Escape light-dismiss for menus, popovers & listboxes',
  'app/composables/useIndicator.ts': 'Shared sliding selection indicator measurement for Tabs & ToggleGroup',
  'app/composables/rovingFocus.ts': 'Shared roving arrow-key focus for tabs, radios, toggles, toolbars & menubars',
  'app/data/iconifySets.ts': '12 curated Iconify icon sets with 5-icon previews & offline fallback lists',
  'app/components/playground/WorkspacePanel.vue': 'Team invite, invoice approval, card freeze, and translucent glass showcase',
  'app/components/playground/ComponentStatesPanel.vue': 'Interactive state tester for buttons, validation, sliders, and tables',
  'app/components/playground/ComponentGalleryPanel.vue': 'Searchable 38-component showcase across all Ayu Radix primitives',
  'app/components/playground/IconsGalleryPanel.vue': 'Live Iconify explorer powered by @nuxt/icon with set browser & copy bar',
  'app/components/playground/PaletteScalePanel.vue': 'Live semantic swatches, syntax highlight preview, spacing & type scales',
  'app/components/playground/BundleReportPanel.vue': 'Auto-generated bundle size breakdown and key project file explorer',
  'src-tauri/Cargo.toml': 'Tauri v2 Rust crate manifest with LTO/strip/opt-level="s" release profile',
  'src-tauri/tauri.conf.json': 'Tauri v2 window, bundle targets (MSI/NSIS), and frontendDist config',
  'src-tauri/src/lib.rs': 'Native Rust commands (get_system_info, sync_window_theme) & app builder',
  'src-tauri/src/main.rs': 'Windows release desktop entrypoint delegating to ayu_radix_nuxt_tauri_lib',
  'src-tauri/capabilities/default.json': 'Tauri v2 window security permissions capability manifest',
}

function describeFile(relPath, category) {
  if (KNOWN_DESCRIPTIONS[relPath]) return KNOWN_DESCRIPTIONS[relPath]
  if (category === 'primitives') {
    const base = relPath.split('/').pop().replace('.vue', '')
    return `Custom accessible Ayu${base} UI primitive using pure semantic tokens`
  }
  if (category === 'tooling-tests' && relPath.startsWith('tests/')) {
    const base = relPath.split('/').pop().replace('.spec.ts', '')
    return `Vitest unit & interaction test suite for ${base.replace(/-/g, ' ')}`
  }
  return 'Project source file'
}

function categorizeSourceFile(relPath) {
  if (relPath.startsWith('app/assets/css/') || relPath.startsWith('app/design-system/') || relPath.startsWith('docs/')) {
    return 'design-system'
  }
  if (relPath.startsWith('app/components/ayu/')) return 'primitives'
  if (relPath.startsWith('app/composables/')) return 'composables'
  if (
    relPath === 'app/app.vue' ||
    relPath.startsWith('app/pages/') ||
    relPath.startsWith('app/components/playground/') ||
    relPath.startsWith('app/data/')
  ) {
    return 'playground'
  }
  if (relPath.startsWith('src-tauri/')) return 'tauri-backend'
  return 'tooling-tests'
}

function collectBundleAssets() {
  if (!existsSync(PUBLIC_OUT)) return []
  const initialRefs = parseInitialRefsFromIndexHtml()
  const files = walkFiles(PUBLIC_OUT, new Set(['builds']))
  const assets = []

  for (const full of files) {
    const rel = toPosix(relative(PUBLIC_OUT, full))
    if (rel === 'bundle-report.json') continue
    const kind = classifyOutputAsset(rel, initialRefs)
    const sizes = measureFile(full)
    assets.push({
      path: rel,
      kind,
      initial: kind === 'entry-js' || kind === 'entry-css' || rel === 'index.html',
      ...sizes,
    })
  }

  assets.sort((a, b) => b.gzipBytes - a.gzipBytes)
  return assets
}

function collectTauriArtifacts() {
  const candidates = [
    { label: 'Windows Executable (.exe)', rel: 'ayu-radix-nuxt-tauri.exe', kind: 'binary' },
    { label: 'MSI Installer (.msi)', rel: 'bundle/msi/Ayu Radix_1.0.0_x64_en-US.msi', kind: 'installer' },
    { label: 'NSIS Setup (.exe)', rel: 'bundle/nsis/Ayu Radix_1.0.0_x64-setup.exe', kind: 'installer' },
  ]
  const out = []
  for (const c of candidates) {
    const full = join(TAURI_RELEASE, c.rel)
    if (existsSync(full)) {
      const st = statSync(full)
      out.push({
        label: c.label,
        path: `src-tauri/target/release/${c.rel}`,
        kind: c.kind,
        bytes: st.size,
      })
    }
  }
  return out
}

function collectProjectFiles() {
  const ignoreDirs = new Set([
    'node_modules',
    '.nuxt',
    '.output',
    '.pkg',
    'dist',
    'target',
    'gen',
    'icons',
    'images',
    '.git',
  ])

  const roots = [
    join(ROOT, 'app'),
    join(ROOT, 'src-tauri', 'src'),
    join(ROOT, 'src-tauri', 'capabilities'),
    join(ROOT, 'docs'),
    join(ROOT, 'scripts'),
    join(ROOT, 'tests'),
  ]

  const explicitFiles = [
    join(ROOT, 'README.md'),
    join(ROOT, 'AGENTS.md'),
    join(ROOT, 'REVIEW.md'),
    join(ROOT, '.github', 'workflows', 'ci.yml'),
    join(ROOT, '.github', 'workflows', 'publish-design-system.yml'),
    join(ROOT, '.github', 'workflows', 'deploy-pages.yml'),
    join(ROOT, 'nuxt.config.ts'),
    join(ROOT, 'package.json'),
    join(ROOT, 'vitest.config.ts'),
    join(ROOT, 'src-tauri', 'Cargo.toml'),
    join(ROOT, 'src-tauri', 'tauri.conf.json'),
  ]

  const found = new Set()
  for (const f of explicitFiles) {
    if (existsSync(f)) found.add(f)
  }
  for (const r of roots) {
    for (const f of walkFiles(r, ignoreDirs)) {
      const rel = toPosix(relative(ROOT, f))
      if (rel.endsWith('bundle-report.json') || rel.endsWith('bundleReport.generated.ts')) continue
      if (rel.startsWith('app/public/')) continue
      found.add(f)
    }
  }

  const entries = []
  for (const full of found) {
    const rel = toPosix(relative(ROOT, full))
    const category = categorizeSourceFile(rel)
    const st = statSync(full)
    entries.push({
      path: rel,
      category,
      bytes: st.size,
      lines: countLines(full),
      description: describeFile(rel, category),
    })
  }

  entries.sort((a, b) => a.category.localeCompare(b.category) || b.bytes - a.bytes)
  return entries
}

function buildReport() {
  const assets = collectBundleAssets()
  const tauriArtifacts = collectTauriArtifacts()
  const projectFiles = collectProjectFiles()

  const sum = (list, key) => list.reduce((acc, item) => acc + item[key], 0)
  const jsAssets = assets.filter((a) => a.kind === 'entry-js' || a.kind === 'lazy-js')
  const entryJs = assets.filter((a) => a.kind === 'entry-js')
  const lazyJs = assets.filter((a) => a.kind === 'lazy-js')
  const cssAssets = assets.filter((a) => a.kind === 'entry-css' || a.kind === 'lazy-css')
  const entryCss = assets.filter((a) => a.kind === 'entry-css')
  const lazyCss = assets.filter((a) => a.kind === 'lazy-css')
  const imageAssets = assets.filter((a) => a.kind === 'image')

  const categoryMap = new Map()
  for (const f of projectFiles) {
    const cur = categoryMap.get(f.category) ?? { category: f.category, files: 0, lines: 0, bytes: 0 }
    cur.files += 1
    cur.lines += f.lines
    cur.bytes += f.bytes
    categoryMap.set(f.category, cur)
  }

  return {
    generatedAt: new Date().toISOString(),
    hasProductionBuild: assets.length > 0,
    optimizations: [
      {
        title: 'Lazy Tab Code-Splitting',
        detail: 'AyuTabs lazy mode + Nuxt <Lazy*> panels defer non-active tabs (Gallery, Icons, Palette, Bundle) into on-demand chunks.',
      },
      {
        title: '96% Landscape Image Compression',
        detail: 'Replaced 1.01 MB PNG backdrop with an optimized 40 KB 1280px JPEG.',
      },
      {
        title: 'Zero Radix NPM Runtime',
        detail: 'All 38 primitives are native Vue SFCs powered by CSS custom properties — zero @radix-ui/* or UI runtime bloat.',
      },
      {
        title: 'Lean Tauri v2 Release Profile',
        detail: 'Cargo release enables LTO, symbol stripping, single codegen-unit, panic=abort, and opt-level="s".',
      },
    ],
    summary: {
      totalAssets: assets.length,
      totalRawBytes: sum(assets, 'rawBytes'),
      totalGzipBytes: sum(assets, 'gzipBytes'),
      totalBrotliBytes: sum(assets, 'brotliBytes'),
      initialRawBytes: sum(entryJs, 'rawBytes') + sum(entryCss, 'rawBytes'),
      initialGzipBytes: sum(entryJs, 'gzipBytes') + sum(entryCss, 'gzipBytes'),
      initialJsGzipBytes: sum(entryJs, 'gzipBytes'),
      lazyJsGzipBytes: sum(lazyJs, 'gzipBytes'),
      jsRawBytes: sum(jsAssets, 'rawBytes'),
      jsGzipBytes: sum(jsAssets, 'gzipBytes'),
      cssRawBytes: sum(cssAssets, 'rawBytes'),
      cssGzipBytes: sum(cssAssets, 'gzipBytes'),
      entryCssGzipBytes: sum(entryCss, 'gzipBytes'),
      lazyCssGzipBytes: sum(lazyCss, 'gzipBytes'),
      imageRawBytes: sum(imageAssets, 'rawBytes'),
      imageGzipBytes: sum(imageAssets, 'gzipBytes'),
      totalSourceFiles: projectFiles.length,
      totalSourceLines: sum(projectFiles, 'lines'),
      totalSourceBytes: sum(projectFiles, 'bytes'),
    },
    categories: Array.from(categoryMap.values()),
    assets,
    tauriArtifacts,
    projectFiles,
  }
}

const report = buildReport()
const jsonText = JSON.stringify(report, null, 2)

// 1. Write runtime JSON to app/public/bundle-report.json (and .output/public/bundle-report.json if built)
const appPublicDir = join(ROOT, 'app', 'public')
mkdirSync(appPublicDir, { recursive: true })
writeFileSync(join(appPublicDir, 'bundle-report.json'), jsonText + '\n', 'utf8')
if (existsSync(PUBLIC_OUT)) {
  writeFileSync(join(PUBLIC_OUT, 'bundle-report.json'), jsonText + '\n', 'utf8')
}

// 2. Write compact typed TypeScript schema + fallback module for tests & type safety
const dataDir = join(ROOT, 'app', 'data')
mkdirSync(dataDir, { recursive: true })
const tsSource = `// AUTO-GENERATED by scripts/generate-bundle-report.mjs — do not edit manually.
// Regenerate via: pnpm report:bundle (or automatically via pnpm generate)

export type BundleAssetKind = 'entry-js' | 'lazy-js' | 'entry-css' | 'lazy-css' | 'image' | 'html' | 'other'

export type ProjectFileCategory =
  | 'design-system'
  | 'primitives'
  | 'playground'
  | 'composables'
  | 'tauri-backend'
  | 'tooling-tests'

export interface BundleAssetEntry {
  path: string
  kind: BundleAssetKind
  initial: boolean
  rawBytes: number
  gzipBytes: number
  brotliBytes: number
}

export interface TauriArtifactEntry {
  label: string
  path: string
  kind: 'binary' | 'installer'
  bytes: number
}

export interface ProjectFileEntry {
  path: string
  category: ProjectFileCategory
  bytes: number
  lines: number
  description: string
}

export interface CategorySummary {
  category: ProjectFileCategory
  files: number
  lines: number
  bytes: number
}

export interface OptimizationNote {
  title: string
  detail: string
}

export interface BundleReportSummary {
  totalAssets: number
  totalRawBytes: number
  totalGzipBytes: number
  totalBrotliBytes: number
  initialRawBytes: number
  initialGzipBytes: number
  initialJsGzipBytes: number
  lazyJsGzipBytes: number
  jsRawBytes: number
  jsGzipBytes: number
  cssRawBytes: number
  cssGzipBytes: number
  entryCssGzipBytes: number
  lazyCssGzipBytes: number
  imageRawBytes: number
  imageGzipBytes: number
  totalSourceFiles: number
  totalSourceLines: number
  totalSourceBytes: number
}

export interface BundleReport {
  generatedAt: string
  hasProductionBuild: boolean
  optimizations: OptimizationNote[]
  summary: BundleReportSummary
  categories: CategorySummary[]
  assets: BundleAssetEntry[]
  tauriArtifacts: TauriArtifactEntry[]
  projectFiles: ProjectFileEntry[]
}

export const BUNDLE_REPORT_FALLBACK: BundleReport = {
  generatedAt: '${report.generatedAt}',
  hasProductionBuild: ${report.hasProductionBuild},
  optimizations: [],
  summary: {
    totalAssets: 0,
    totalRawBytes: 0,
    totalGzipBytes: 0,
    totalBrotliBytes: 0,
    initialRawBytes: 0,
    initialGzipBytes: 0,
    initialJsGzipBytes: 0,
    lazyJsGzipBytes: 0,
    jsRawBytes: 0,
    jsGzipBytes: 0,
    cssRawBytes: 0,
    cssGzipBytes: 0,
    entryCssGzipBytes: 0,
    lazyCssGzipBytes: 0,
    imageRawBytes: 0,
    imageGzipBytes: 0,
    totalSourceFiles: 0,
    totalSourceLines: 0,
    totalSourceBytes: 0,
  },
  categories: [],
  assets: [],
  tauriArtifacts: [],
  projectFiles: [],
}
`
writeFileSync(join(dataDir, 'bundleReport.generated.ts'), tsSource, 'utf8')

const kb = (b) => `${(b / 1024).toFixed(1)} KB`
console.log(
  `[bundle-report] Generated report: ${report.summary.totalAssets} build assets (${kb(report.summary.totalGzipBytes)} gzip total; ${kb(report.summary.initialGzipBytes)} initial gzip), ${report.summary.totalSourceFiles} source files (${report.summary.totalSourceLines} lines).`
)
