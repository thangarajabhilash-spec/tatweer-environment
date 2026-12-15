// Keeps the field app on the device. Opens from the saved copy first, then refreshes it when there is signal.
const CACHE = "field-v2";
const FILES = ["/field/", "/field/field.css", "/field/field.js", "/field/manifest.webmanifest", "/field/icon-192.png", "/field/icon-512.png", "/tokens.css", "/analytics.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("field-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !FILES.includes(u.pathname)) return;   // answers and plot lists are never cached here
  e.respondWith(caches.open(CACHE).then(async c => {
    const saved = await c.match(u.pathname);
    const fresh = fetch(u.pathname).then(r => { if (r.ok) c.put(u.pathname, r.clone()); return r; });
    if (saved) { e.waitUntil(fresh.catch(() => {})); return saved; }
    return fresh;
  }));
});
