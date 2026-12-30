import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

// `base: './'` makes the build work from any sub-path
// (GitHub Pages project sites, Netlify, Vercel, Cloudflare Pages, a USB stick...).
export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'public-supabase-config',
      apply: 'build',
      writeBundle({ dir }) {
        const supabaseUrl = process.env.SUPABASE_URL?.trim();
        const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
        // Leave the static file alone for local builds and unconfigured previews.
        if (!supabaseUrl && !supabasePublishableKey && process.env.VERCEL_ENV !== 'production') return;
        if (!supabaseUrl || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(supabaseUrl)) {
          throw new Error('Set SUPABASE_URL to the HTTPS project URL from Supabase.');
        }
        if (!supabasePublishableKey || !/^sb_publishable_[\w-]+$/.test(supabasePublishableKey)) {
          throw new Error('Set SUPABASE_PUBLISHABLE_KEY to a public sb_publishable_ key.');
        }
        // Write before Workbox precaches config.js so key changes update offline clients.
        const config = JSON.stringify({ supabaseUrl, supabasePublishableKey });
        writeFileSync(join(dir!, 'config.js'), `window.SYSTEM_CONFIG = ${config};\n`);
      },
    },
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/*.png'],
      manifest: {
        name: 'The System — Solo Leveling Habit Tracker',
        short_name: 'The System',
        description: 'Gamified RPG habit tracker. Clear daily quests, earn EXP, rank up from E to S.',
        theme_color: '#0B0E14',
        background_color: '#0B0E14',
        display: 'standalone',
        orientation: 'any',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Split vendors so app updates don't invalidate the cached libraries.
        manualChunks: {
          react: ['react', 'react-dom'],
          charts: ['recharts'],
          motion: ['framer-motion'],
          data: ['dexie', 'dexie-react-hooks', 'zustand'],
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'supabase/**/*.test.ts'],
  },
});
