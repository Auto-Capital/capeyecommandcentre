// CapEye Auto Capital | CapEye Final V1.1
// Build: v20261203-GOLIVE-Dec22a  (bump this on each release so old caches are purged)
const CACHE_NAME = 'capeye-golive-Dec22a';

// Install — DON'T skip waiting automatically. The app shows an
// "Update available" banner and the user taps "Update now", which posts
// SKIP_WAITING (handled below). This stops the app reloading mid-job.
self.addEventListener('install', e => {
  // no skipWaiting here — wait for the user's tap
});

// Let the page trigger activation when the user taps "Update now".
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

// Activate — delete ALL old caches, take control immediately
self.addEventListener('activate', e => {
  e.waitUntil(
    // Go-live: wipe every old cache (incl. the old V1 root cache capeye-Dec04y)
    // so team devices switch cleanly to V2 — but leave the /capeye1/ archive's
    // own cache alone.
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME && !/capeye-v1archive/.test(k)).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

// Fetch — NETWORK FIRST. Always try to get fresh version.
// Only fall back to cache if completely offline.
//
// IMPORTANT: a fetch handler MUST always resolve to a real Response. The old
// version returned caches.match() directly on the offline path — but when the
// request isn't in cache that resolves to `undefined`, which the browser
// can't use, throwing "Failed to convert value to 'Response'" and rejecting
// the FetchEvent. The page then gets NO response at all → blank images,
// failed syncs, data that won't load (the "works briefly then glitches"
// symptom). We now guarantee a Response on every path, and never intercept
// cross-origin requests (Firestore, Google APIs, fonts) at all.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  // Only handle same-origin requests. Let Firestore / Google / CDN / font
  // requests go straight to the network untouched — intercepting them is what
  // breaks live data sync when the SW misbehaves.
  var url;
  try { url = new URL(e.request.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    fetch(e.request)
      .then(res => {
        // Got fresh version — cache a copy of OK responses for offline use.
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, copy)).catch(()=>{});
        }
        return res;
      })
      .catch(() => {
        // Offline — try cache, but NEVER return undefined. Fall back to a
        // real (empty) Response so the FetchEvent always resolves cleanly.
        return caches.match(e.request).then(cached => {
          return cached || new Response('', {
            status: 503,
            statusText: 'Offline',
            headers: { 'Content-Type': 'text/plain' }
          });
        });
      })
  );
});

// Push notifications
self.addEventListener('push', e => {
  const d = e.data ? e.data.json() : {title:'CapEye', body:'New notification'};
  e.waitUntil(
    self.registration.showNotification(d.title, {
      body: d.body,
      icon: '/auto-capital-logo.png',
      data: d.url || '/'
    })
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data || '/'));
});
