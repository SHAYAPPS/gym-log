/* Service worker: the whole app is precached so it opens and works with no signal.
   The version and the list of files below are filled in at build time (see vite.config.js). */
const VERSION = "4e50ccbec72d";
const PRECACHE = ["./","assets/index-CqW-oKcq.js","assets/index-uFMbHutZ.css","assets/rubik-hebrew-wght-normal-BIkpbuMU.woff2","assets/rubik-latin-ext-wght-normal-OacczzuJ.woff2","assets/rubik-latin-wght-normal-CnQIisVs.woff2","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","icons/maskable-512.png","icons/maskable.svg","index.html","manifest.webmanifest"];
const CACHE = `gym-${VERSION}`;
// Static files only, so the Vary header (some servers send "Vary: Origin") must not cause misses offline.
const MATCH = { ignoreSearch: true, ignoreVary: true };

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('gym-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/version.json')) return; // always ask the network for update checks

  if (request.mode === 'navigate') {
    event.respondWith(caches.match('./', MATCH).then((hit) => hit || fetch(request)));
    return;
  }
  event.respondWith(
    caches.match(request, MATCH).then(
      (hit) =>
        hit ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});
