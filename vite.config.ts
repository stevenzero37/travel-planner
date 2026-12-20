import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const basePath = process.env.VITE_BASE_PATH ?? '/travel-planner/';

function resolveAppVersionMeta() {
  const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8')) as {
    version?: string;
  };
  const version = pkg.version ?? '0.0.0';

  let commit = process.env.GITHUB_SHA?.slice(0, 7) ?? '';
  if (!commit) {
    try {
      commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim();
    } catch {
      commit = 'dev';
    }
  }

  const buildTime = new Intl.DateTimeFormat('zh-TW', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());

  return { version, commit, buildTime };
}

function emitReleaseNotesPlugin(): Plugin {
  const sourceUrl = new URL('./src/data/releaseNotes.json', import.meta.url);
  return {
    name: 'emit-release-notes',
    configureServer(server) {
      server.middlewares.use(`${basePath}release-notes.json`, (_req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(readFileSync(sourceUrl, 'utf-8'));
      });
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'release-notes.json',
        source: readFileSync(sourceUrl, 'utf-8'),
      });
    },
  };
}

const appMeta = resolveAppVersionMeta();

export default defineConfig({
  base: basePath,
  define: {
    __APP_VERSION__: JSON.stringify(appMeta.version),
    __APP_COMMIT__: JSON.stringify(appMeta.commit),
    __APP_BUILD_TIME__: JSON.stringify(appMeta.buildTime),
  },
  plugins: [
    react(),
    tailwindcss(),
    emitReleaseNotesPlugin(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'WanderNote 旅遊隨身手冊',
        short_name: 'WanderNote',
        description: '輕鬆旅遊風行程與隨身資訊平台，支援多國旅程擴充與離線查閱',
        theme_color: '#FAF7F2',
        background_color: '#FAF7F2',
        display: 'standalone',
        start_url: basePath,
        scope: basePath,
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json,woff2}'],
        globIgnores: ['**/release-notes.json'],
        runtimeCaching: [
          {
            urlPattern: /\/release-notes\.json(\?.*)?$/i,
            handler: 'NetworkOnly',
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-stylesheets',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
    }),
  ],
});
