// 通信できるときは必ず最新を取り、できないときだけ控えを出す（古い画面が残る事故を避ける）
const CACHE = "team-karte-v1";
const ROOT = new URL("./", self.location).pathname;
const OWN = ["", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png"].map(p => ROOT + p);

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("team-karte-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  // plan/ と roadmap/、サーバー（Worker）への通信には触らない
  if (e.request.method !== "GET" || u.origin !== self.location.origin || !OWN.includes(u.pathname)) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(u.pathname, c))); }
    return r;
  }).catch(() => caches.match(u.pathname).then(r => r || Response.error())));
});
