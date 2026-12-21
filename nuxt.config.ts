// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },

  // Static SPA output works seamlessly for both Tauri desktop (file/asset protocol) and Web hosting
  ssr: false,

  // Nuxt 4 defaults srcDir to `app/`; public assets stay co-located under `app/public/`
  // (Nuxt 4's default moved them to `<rootDir>/public/`).
  dir: {
    public: 'app/public',
  },

  modules: ['@nuxt/icon'],

  icon: {
    provider: 'iconify',
    mode: 'svg',
    serverBundle: 'remote',
  },

  // Static SPA uses client-side Iconify SVG fetching; avoid unused server bundle require() in prerender
  hooks: {
    'nitro:config'(nitroConfig) {
      nitroConfig.virtual ||= {}
      nitroConfig.virtual['#nuxt-icon-server-bundle'] = 'export const collections = {};'
    },
  },

  css: [
    '~/assets/css/tokens.css',
    '~/assets/css/theme.css',
    '~/assets/css/motion.css',
    '~/assets/css/base.css',
    '~/assets/css/primitives.css',
  ],

  components: [
    {
      path: '~/components/ayu',
      prefix: 'Ayu',
      pathPrefix: false,
    },
    {
      path: '~/components/playground',
      pathPrefix: false,
    },
  ],

  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || '/ayu-radix/',
    head: {
      title: 'Ayu Radix — Nuxt + Tauri Design System Template',
      htmlAttrs: {
        lang: 'en',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Tri-mode (Light, Mirage, Dark) Ayu Radix design system & Nuxt + Tauri v2 / Web template built with pure semantic CSS tokens.',
        },
      ],
      link: [
        {
          rel: 'icon',
          type: 'image/svg+xml',
          href: `${(process.env.NUXT_APP_BASE_URL || '/ayu-radix/').replace(/\/?$/, '/')}favicon.svg`,
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com',
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500&family=Montserrat:wght@400;500;600;700&display=swap',
        },
      ],
    },
  },

  // Tauri v2 Vite server & lean production build configuration
  vite: {
    clearScreen: false,
    envPrefix: ['VITE_', 'TAURI_ENV_*'],
    build: {
      target: 'es2022',
      cssMinify: true,
      sourcemap: false,
    },
    server: {
      strictPort: true,
      watch: {
        ignored: ['**/src-tauri/**'],
      },
    },
  },

  typescript: {
    strict: true,
    // Nuxt 4 splits tsconfig into app/server/shared/node projects. Specs import app components,
    // so type-check them with the app project; vitest.config.ts runs in Node.
    tsConfig: {
      include: ['../tests/**/*'],
    },
    nodeTsConfig: {
      include: ['../vitest.config.ts'],
    },
  },
})
