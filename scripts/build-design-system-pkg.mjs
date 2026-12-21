#!/usr/bin/env node
/**
 * Stages ONLY the Ayu Radix design system (tokens, CSS, composables, Ayu* primitives,
 * and a Nuxt auto-registration module) into `.pkg/ayu-radix/` for publishing
 * to the GitHub Packages npm registry (`https://npm.pkg.github.com`).
 *
 * Strictly excludes playground views, Tauri Rust files, static demo media, and tests.
 */

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const OUT_DIR = join(ROOT, '.pkg', 'ayu-radix')

const rootPkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))

const rawScope = (
  process.env.PACKAGE_SCOPE ||
  process.env.GITHUB_REPOSITORY_OWNER ||
  'ayu-radix'
)
  .trim()
  .replace(/^@/, '')
  .toLowerCase()

function normalizeVersion(value) {
  return (value || '').trim().replace(/^v/i, '')
}

function isValidSemVer(value) {
  if (value.length > 256) return false

  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.exec(value)
  if (!match) return false
  if (match.slice(1, 4).some((component) => !Number.isSafeInteger(Number(component)))) {
    return false
  }

  const prerelease = match[4]
  if (!prerelease) return true

  return prerelease.split('.').every((identifier) => (
    !/^\d+$/.test(identifier) || /^0$|^[1-9]\d*$/.test(identifier)
  ))
}

const fallbackVersion = normalizeVersion(rootPkg.version || '1.0.0')
if (!isValidSemVer(fallbackVersion)) {
  throw new Error(`package.json contains invalid semver version: ${fallbackVersion}`)
}

const requestedVersion = normalizeVersion(process.env.PACKAGE_VERSION)
const rawVersion = requestedVersion && isValidSemVer(requestedVersion)
  ? requestedVersion
  : fallbackVersion

if (requestedVersion && requestedVersion !== rawVersion) {
  console.warn(
    `[build-pkg] Ignoring invalid package version "${process.env.PACKAGE_VERSION.trim()}"; using ${fallbackVersion}`
  )
}

const packageName = `@${rawScope}/ayu-radix`
const githubRepo = process.env.GITHUB_REPOSITORY?.trim()

function rewriteInternalAliases(source, depthPrefix) {
  return source
    .replaceAll("'~/design-system/", `'${depthPrefix}design-system/`)
    .replaceAll('"~/design-system/', `"${depthPrefix}design-system/`)
    .replaceAll("'~/composables/", `'${depthPrefix}composables/`)
    .replaceAll('"~/composables/', `"${depthPrefix}composables/`)
    .replaceAll("'~/components/ayu/", `'${depthPrefix}components/`)
    .replaceAll("'~/assets/css/", `'${depthPrefix}css/`)
    .replaceAll('"~/components/ayu/', `"${depthPrefix}components/`)
}

// Clean & create output directories
rmSync(OUT_DIR, { recursive: true, force: true })
mkdirSync(join(OUT_DIR, 'css'), { recursive: true })
mkdirSync(join(OUT_DIR, 'design-system'), { recursive: true })
mkdirSync(join(OUT_DIR, 'composables'), { recursive: true })
mkdirSync(join(OUT_DIR, 'components'), { recursive: true })

// 1. Copy CSS design system layers + create combined styles.css
const cssFiles = ['tokens.css', 'theme.css', 'motion.css', 'base.css']
for (const file of cssFiles) {
  cpSync(join(ROOT, 'app', 'assets', 'css', file), join(OUT_DIR, 'css', file))
}
// Shared component primitives are NOT global: each component imports the families it
// uses, so consumers only ship the primitive CSS for components they actually render.
cpSync(join(ROOT, 'app', 'assets', 'css', 'primitives'), join(OUT_DIR, 'css', 'primitives'), {
  recursive: true,
})
writeFileSync(
  join(OUT_DIR, 'css', 'styles.css'),
  cssFiles.map((f) => `@import './${f}';`).join('\n') + '\n',
  'utf8'
)

// 2. Copy typed design system tokens
cpSync(
  join(ROOT, 'app', 'design-system', 'tokens.ts'),
  join(OUT_DIR, 'design-system', 'tokens.ts')
)

// 3. Copy ONLY design-system composables (exclude app-specific Tauri/asset helpers)
const dsComposables = ['useAyuTheme.ts', 'useToast.ts', 'useDismiss.ts', 'useIndicator.ts', 'rovingFocus.ts']
for (const file of dsComposables) {
  const src = readFileSync(join(ROOT, 'app', 'composables', file), 'utf8')
  writeFileSync(
    join(OUT_DIR, 'composables', file),
    rewriteInternalAliases(src, '../'),
    'utf8'
  )
}

// 4. Copy ONLY reusable Ayu* UI primitives
const componentFiles = readdirSync(join(ROOT, 'app', 'components', 'ayu'))
  .filter((f) => f.endsWith('.vue'))
  .sort()

for (const file of componentFiles) {
  const src = readFileSync(join(ROOT, 'app', 'components', 'ayu', file), 'utf8')
  writeFileSync(
    join(OUT_DIR, 'components', file),
    rewriteInternalAliases(src, '../'),
    'utf8'
  )
}

// 5. Generate barrel index.ts exporting tokens, composables & every Ayu* primitive
const componentExports = componentFiles.map((file) => {
  const base = file.replace(/\.vue$/, '')
  return `export { default as Ayu${base} } from './components/${file}'`
})

const indexSource = `// ${packageName} — Ayu Radix Design System
export * from './design-system/tokens'
export { useAyuTheme } from './composables/useAyuTheme'
export { useToast } from './composables/useToast'
export { useDismiss } from './composables/useDismiss'
export { useIndicator } from './composables/useIndicator'
export { rovingFocus } from './composables/rovingFocus'
export type { ToastItem, ToastVariant } from './composables/useToast'

${componentExports.join('\n')}
`
writeFileSync(join(OUT_DIR, 'index.ts'), indexSource, 'utf8')

// 6. Generate lightweight Nuxt module entrypoint (`@<owner>/ayu-radix/nuxt`)
const nuxtModuleSource = `import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const pkgDir = dirname(fileURLToPath(import.meta.url))

/**
 * Nuxt 3/4 module registering Ayu Radix semantic CSS tokens and <Ayu*> components.
 */
export default function ayuRadixNuxtModule(_options, nuxt) {
  const cssEntries = [
    join(pkgDir, 'css', 'tokens.css'),
    join(pkgDir, 'css', 'theme.css'),
    join(pkgDir, 'css', 'motion.css'),
    join(pkgDir, 'css', 'base.css'),
  ]
  nuxt.options.css = [...cssEntries, ...(nuxt.options.css || [])]

  nuxt.hook('components:dirs', (dirs) => {
    dirs.push({
      path: join(pkgDir, 'components'),
      prefix: 'Ayu',
      pathPrefix: false,
    })
  })
}
`
writeFileSync(join(OUT_DIR, 'nuxt.mjs'), nuxtModuleSource, 'utf8')

// 7. Generate package README.md
const dsSpec = existsSync(join(ROOT, 'docs', 'DESIGN_SYSTEM.md'))
  ? readFileSync(join(ROOT, 'docs', 'DESIGN_SYSTEM.md'), 'utf8')
  : '# Ayu Radix Design System\n'

const pkgReadme = `# ${packageName}

Tri-mode (**Light**, **Mirage**, **Dark**) semantic design system and Vue 3 / Nuxt component library built without \`@radix-ui/*\` runtime dependencies.

## Install from GitHub Packages

Add to your project's \`.npmrc\`:

\`\`\`ini
@${rawScope}:registry=https://npm.pkg.github.com
\`\`\`

Then install with \`pnpm\`:

\`\`\`bash
pnpm add ${packageName}
\`\`\`

## Usage

### Nuxt

\`\`\`ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['${packageName}/nuxt'],
})
\`\`\`

### Vue 3

\`\`\`ts
import '${packageName}/styles.css'
import { AyuTheme, AyuButton, useAyuTheme } from '${packageName}'
\`\`\`

---

${dsSpec}
`
writeFileSync(join(OUT_DIR, 'README.md'), pkgReadme, 'utf8')

// 8. Generate scoped package.json for GitHub Packages npm registry
const pkgJson = {
  name: packageName,
  version: rawVersion,
  description:
    'Ayu Radix tri-mode (Light, Mirage, Dark) semantic CSS design system and accessible Vue 3 / Nuxt primitives (zero @radix-ui/* runtime dependencies).',
  type: 'module',
  sideEffects: ['**/*.css'],
  main: './index.ts',
  module: './index.ts',
  types: './index.ts',
  exports: {
    '.': './index.ts',
    './nuxt': './nuxt.mjs',
    './styles.css': './css/styles.css',
    './tokens.css': './css/tokens.css',
    './theme.css': './css/theme.css',
    './motion.css': './css/motion.css',
    './base.css': './css/base.css',
    './tokens': './design-system/tokens.ts',
    './composables/useAyuTheme': './composables/useAyuTheme.ts',
    './composables/useToast': './composables/useToast.ts',
    './composables/useDismiss': './composables/useDismiss.ts',
    './composables/useIndicator': './composables/useIndicator.ts',
    './composables/rovingFocus': './composables/rovingFocus.ts',
    './components/*': './components/*',
  },
  files: [
    'css',
    'components',
    'composables',
    'design-system',
    'index.ts',
    'nuxt.mjs',
    'README.md',
  ],
  peerDependencies: {
    vue: '^3.4.0',
  },
  peerDependenciesMeta: {
    nuxt: {
      optional: true,
    },
  },
  keywords: [
    'design-system',
    'ayu',
    'radix',
    'vue',
    'nuxt',
    'css-variables',
    'semantic-tokens',
    'accessible-ui',
  ],
  publishConfig: {
    registry: 'https://npm.pkg.github.com',
  },
  ...(githubRepo
    ? {
        repository: {
          type: 'git',
          url: `https://github.com/${githubRepo}.git`,
        },
        homepage: `https://${rawScope}.github.io/ayu-radix/`,
      }
    : {}),
}

writeFileSync(join(OUT_DIR, 'package.json'), JSON.stringify(pkgJson, null, 2) + '\n', 'utf8')

// Safety verification: assert no playground, Tauri, or test files leaked into the package
const forbiddenDirs = ['playground', 'src-tauri', 'tests', 'pages']
for (const dir of forbiddenDirs) {
  if (existsSync(join(OUT_DIR, dir))) {
    throw new Error(`Design system package must not contain ${dir}`)
  }
}

// Every relative import inside the staged package must resolve (catches composables or
// components that were added to app/ but not staged above).
for (const dir of ['components', 'composables']) {
  for (const file of readdirSync(join(OUT_DIR, dir))) {
    const src = readFileSync(join(OUT_DIR, dir, file), 'utf8')
    for (const [, spec] of src.matchAll(/(?:from|import) ['"](\.{1,2}\/[^'"]+)['"]/g)) {
      const target = resolve(OUT_DIR, dir, spec)
      if (![target, `${target}.ts`].some((candidate) => existsSync(candidate))) {
        throw new Error(`Design system package import "${spec}" in ${dir}/${file} does not resolve`)
      }
    }
  }
}

console.log(
  `[build-pkg] Staged ${packageName}@${rawVersion} in .pkg/ayu-radix (${componentFiles.length} Vue primitives, ${cssFiles.length + 1} CSS files, ${dsComposables.length} composables).`
)
