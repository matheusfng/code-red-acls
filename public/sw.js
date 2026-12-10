// Built by the Code Red Vite plugin. Cache only the app shell and its static assets.
const BUILD = '__CODE_RED_BUILD__';
const FILES = /* __CODE_RED_FILES__ */ [];
const CACHE = `code-red-shell-${BUILD}`;
const LEGACY = 'acls-timer-v2';
const ASSETS = '/assets/';
const ENTRY = '/';

async function installShell() {
  if (!FILES.length) throw new Error('Missing Code Red build manifest');
  const cache = await caches.open(CACHE);
  try {
    await cache.addAll(FILES.map((path) => new Request(path, { cache: 'reload' })));
    for (const path of FILES) {
      const response = await cache.match(path);
      if (!response || (path !== ENTRY && response.headers.get('Content-Type')?.includes('text/html'))) {
        throw new Error(`Code Red build asset unavailable: ${path}`);
      }
    }
  } catch (error) {
    await caches.delete(CACHE);
    throw error;
  }
  // Activation does not navigate or reload any client. Existing tabs keep running.
  await self.skipWaiting();
}
self.addEventListener('install', (event) => event.waitUntil(installShell()));

async function getStatic(request, path) {
  const current = await caches.open(CACHE);
  const hit = await current.match(path);
  if (hit) return hit;
  // An open tab may still request an old content-hashed asset after an update.
  if (path.startsWith(ASSETS)) {
    for (const key of await caches.keys()) {
      if (key === CACHE || !(key === LEGACY || key.startsWith('code-red-shell-'))) continue;
      const old = await (await caches.open(key)).match(path);
      if (old) return old;
    }
  }
  return fetch(request);
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    // Use an atomic, pre-cached release. The browser's worker update check fetches a
    // newer shell separately; it cannot partially replace a working offline release.
    event.respondWith(getStatic(request, ENTRY));
  } else if (FILES.includes(url.pathname) || url.pathname.startsWith(ASSETS)) {
    event.respondWith(getStatic(request, url.pathname));
  }
});
