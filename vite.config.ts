import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub sets GITHUB_REPOSITORY ("owner/name") in Actions, so a renamed repo still works.
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'mama-affirmation-cards'
const base = `/${repo}/`

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      // Registers without a forced reload, so an update never interrupts her writing.
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,woff2}'] },
      manifest: {
        name: 'Mama Affirmation Cards',
        short_name: 'Mama Cards',
        description: 'A gentle card for the day, for new mothers.',
        lang: 'en',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#FFFBF8',
        theme_color: '#FFFBF8',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
