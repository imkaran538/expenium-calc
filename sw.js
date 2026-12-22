const C = "expenium-v2.2";
const SHELL = ["./", "index.html", "styles.js", "ui.js", "app.js", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).hostname.endsWith("supabase.co")) return;
  if (new URL(r.url).pathname.endsWith("/voice.js")) return; // always load the latest tunnel link
  const save = res => {
    if (res && (res.ok || res.type === "opaque")) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
    return res;
  };
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(save).catch(() => caches.match("index.html")));
  } else {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(save)));
  }
});
