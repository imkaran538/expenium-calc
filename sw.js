const C = "expenium-v3";
const SHELL = ["./", "index.html", "manifest.json", "app.js", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).hostname.endsWith("supabase.co")) return;
  const save = res => {
    if (res && (res.ok || res.type === "opaque")) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
    return res;
  };
  if (r.mode === "navigate" || r.destination === "script") {
    e.respondWith(fetch(r).then(save).catch(() => caches.match(r.mode === "navigate" ? "index.html" : r)));
  } else {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(save)));
  }
});
