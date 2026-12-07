// Writes dist/sw.js after `expo export -p web`. Run through `npm run build:web`.
// workbox-build is installed under tools/sw so it cannot disturb the app's
// dependency tree.
import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url))
const tool = path.join(root, 'tools', 'sw')
const dist = path.join(root, 'dist')

if (!existsSync(path.join(dist, 'index.html'))) {
  throw new Error('dist/index.html not found. Run `npm run build:web`.')
}
if (!existsSync(path.join(tool, 'node_modules', 'workbox-build'))) {
  execSync('npm ci', { cwd: tool, stdio: 'inherit' })
}

const { generateSW } = createRequire(path.join(tool, 'package.json'))('workbox-build')

const { count, size, warnings } = await generateSW({
  swDest: path.join(dist, 'sw.js'),
  globDirectory: dist,
  globPatterns: ['**/*.{html,js,css,json,ico,png,svg,jpg,ttf,otf,woff,woff2}'],
  // Replaces Workbox's default, which would skip Expo's dist/assets/node_modules.
  globIgnores: ['sw.js'],
  maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
  inlineWorkboxRuntime: true,
  sourcemap: false,
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  // The page asks the new worker to take over when the user taps Update.
  skipWaiting: false,
  navigateFallback: '/index.html',
  // Public Storage images only. Auth, REST and signed URLs match no rule, so the
  // service worker never touches them.
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/(object|render\/image)\/public\//,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'storage-images',
        cacheableResponse: { statuses: [0, 200] },
        // Kept small: browsers charge opaque image responses heavily against quota.
        expiration: { maxEntries: 60, purgeOnQuotaError: true },
      },
    },
  ],
})

for (const warning of warnings) console.warn(warning)
console.log(`dist/sw.js: precached ${count} files, ${(size / 1024 / 1024).toFixed(1)} MB`)
