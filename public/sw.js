const CACHE_NAME = 'vijith-suite-v1';

const TOOL_SLUGS = [
  'json-formatter',
  'jwt-decoder',
  'uuid-generator',
  'base64',
  'text-diff',
  'regex-tester',
  'hash-generator',
  'url-encoder',
  'code-formatter',
  'image-converter',
  'image-compressor',
  'app-icon-generator',
  'qr-generator',
  'svg-optimizer',
  'color-palette',
  'images-to-pdf',
  'pdf-splitter',
  'markdown-preview',
  'case-converter',
  'word-counter',
  'password-generator',
  'swing-trade-calculator',
  'sip-calculator',
  'timestamp-converter',
  'json-to-csharp-ts',
  'play-store-graphic',
  'android-dp-converter',
  'list-to-sql',
  'cron-parser',
  'position-size-calculator',
  'stock-average-calculator',
  'ocr-image-to-text',
  'manglish-to-malayalam',
  'audio-trimmer',
  'csv-studio',
  'pdf-studio',
  'image-metadata',
  'social-image-studio',
  'zip-studio',
  'video-frames',
  'yaml-json',
  'css-design-studio',
  'invoice-generator',
  'file-inspector',
];

const CORE_ASSETS = [
  '/',
  '/tools/',
  '/focus/',
  '/notes/',
  '/feed.xml',
  '/manifest.json',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/focus/calm-willow.webp',
  '/focus/monsoon-rain.webp',
  '/focus/chimney-fireplace.webp',
  '/focus/cosmos-night.webp',
  '/focus/forest-stream.webp',
  '/focus/study-desk.webp',
  ...TOOL_SLUGS.map((slug) => `/tools/${slug}/`),
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        CORE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined)
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first with cache fallback so updates arrive live while offline tools keep working
  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
          const cloned = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, cloned).catch(() => undefined);
          });
        }
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;

        if (request.mode === 'navigate') {
          if (url.pathname.startsWith('/tools/')) {
            const toolsShell = await caches.match('/tools/');
            if (toolsShell) return toolsShell;
          }
          const homeShell = await caches.match('/');
          if (homeShell) return homeShell;
        }

        return new Response('Offline', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      })
  );
});
