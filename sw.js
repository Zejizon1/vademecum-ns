/* SAFP-NS — service worker v50.
   HTML (navegación/index): red primero para que el formulario de registro
   siempre sea el vigente (el cache-first dejaba instalaciones viejas sin
   el campo de WhatsApp en Android/iOS); sin internet cae al caché.
   Resto de assets: caché primero. */
const VERSION = "vademecum-ns-v50";
const ASSETS = ["./","./index.html","./manifest.json","./icon-192.png","./icon-512.png","./icon-180.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.allSettled(ASSETS.map(u=>c.add(new Request(u,{cache:"reload"}))))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== "safp-ns-session-v1").map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => { if (self.registration.navigationPreload) return self.registration.navigationPreload.enable(); }));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.pathname.endsWith("/version.json")) return; // sondeo de versión: siempre red, nunca caché
  const isHtml = req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("/index.html");
  if (isHtml) {
    // no-cache: revalida contra GitHub (su caché HTTP es de 10 min y
    // dejaba la versión anterior aunque ya hubiera una nueva).
    e.respondWith(fetch(req.url,{cache:"no-cache",credentials:"same-origin"}).then(res => {
      if(!res.ok) return caches.match("./index.html").then(hit=>hit||res);
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put("./index.html", copy)).catch(() => {});
      return res;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  if (url.origin !== self.location.origin) return; // API/datos: siempre red, nunca caché
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone();
        caches.open(VERSION).then(c => c.put(req, copy)).catch(() => {}); }
      return res;
    }).catch(() => hit);
    return hit || net; // stale-while-revalidate: abre al instante, refresca detrás
  }));
});
