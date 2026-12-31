import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import solid from 'vite-plugin-solid'

export default defineConfig({
  // Relative paths, so the build works under any folder (GitHub Pages, own server, ...).
  base: './',
  plugins: [
    solid(),
    VitePWA({
      // No forced reload: a new version takes over on the next start, never in the middle of a game.
      registerType: 'prompt',
      injectRegister: 'script',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'] },
      manifest: {
        name: 'Werwolf Kit',
        short_name: 'Werwolf Kit',
        description:
          'Play Werewolf or Imposter with one phone that goes round the table. Offline, no accounts.',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#12141f',
        theme_color: '#12141f',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
})
