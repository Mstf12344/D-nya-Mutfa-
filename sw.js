/* Dünya Mutfağı – service worker (çevrimdışı kullanım) */
const VER = "dm-v76";
const SHELL = `${VER}-shell`, RUNTIME = `${VER}-runtime`, IMG = `${VER}-img`;
const PRECACHE = ["/", "/index.html", "/veri/dizin.js","/veri/wb-ozet.js", "/veri/turk-tarifleri.js", "/veri/sef-bilgi.js", "/js/topluluk.js", "/js/hareket.js", "/js/arayuz.js", "/js/kayan-arka.js", "/js/tezgah.js","/js/tarif.js","/js/tarif.css","/js/ikon.js","/js/menu.js","/js/kure.js","/js/kure.css","/js/bolumler.js","/js/bolumler.css","/js/liste.js","/js/pencere.css","/js/gezinti.js","/js/tezgah.css", "/manifest.webmanifest",
  "/icons/icon-192.png", "/icons/icon-512.png", "/icons/apple-touch-icon.png"];
const IMG_MAX = 400;
const PHOTOS = ["/foto/cn-0.jpg", "/foto/cn-1.jpg", "/foto/es-0.jpg", "/foto/es-1.jpg", "/foto/fr-0.jpg", "/foto/fr-1.jpg", "/foto/in-0.jpg", "/foto/in-1.jpg", "/foto/it-0.jpg", "/foto/it-1.jpg", "/foto/it-2.jpg", "/foto/jp-0.jpg", "/foto/jp-1.jpg", "/foto/kr-0.jpg", "/foto/kr-1.jpg", "/foto/mx-0.jpg", "/foto/mx-1.jpg", "/foto/th-0.jpg", "/foto/th-1.jpg", "/foto/tr-0.jpg", "/foto/tr-1.jpg", "/foto/tr-10.jpg", "/foto/tr-11.jpg", "/foto/tr-12.jpg", "/foto/tr-2.jpg", "/foto/tr-3.jpg", "/foto/tr-4.jpg", "/foto/tr-5.jpg", "/foto/tr-6.jpg", "/foto/tr-7.jpg", "/foto/tr-8.jpg", "/foto/tr-9.jpg"];

self.addEventListener("install", e => {
  e.waitUntil(Promise.all([
    caches.open(SHELL).then(c => Promise.all(PRECACHE.map(u => c.add(new Request(u, {cache: "reload"})).catch(() => {})))),
    caches.open(IMG).then(c => Promise.all(PHOTOS.map(u => c.add(u).catch(() => {}))))
  ]).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !k.startsWith(VER)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function trim(name, max) {
  const c = await caches.open(name), ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}
/* ağ önce: 4 sn içinde gelmezse önbellekteki sürüm gösterilir, ama indirme yarıda kesilmez;
   bitince önbellek güncellenir (yavaş bağlantıda da bir sonraki açılışta yeni sürüm gelir) */
async function networkFirst(req, cacheName, ev, wait = 4000) {
  const c = await caches.open(cacheName);
  const net = fetch(req).then(res => {
    if (res && res.ok) { const p = c.put(req, res.clone()).catch(() => {}); if (ev) ev.waitUntil(p); }
    return res;
  });
  if (ev) ev.waitUntil(net.catch(() => {}));
  const cached = async () => (await c.match(req, {ignoreSearch: true})) || (await caches.match(req, {ignoreSearch: true})) ||
    (req.mode === "navigate" ? await caches.match("/index.html") : null);
  try {
    const res = await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error("yavas")), wait))]);
    return res;
  } catch (e) {
    const hit = await cached();
    if (hit) { net.catch(() => {}); return hit; }
    /* önbellekte yoksa ağı beklemeye devam et */
    try { return await net; } catch (e2) { return Response.error(); }
  }
}
/* önbellek önce, arkadan güncelle */
async function staleWhileRevalidate(req, cacheName, max) {
  const c = await caches.open(cacheName), hit = await c.match(req);
  const net = fetch(req).then(res => {
    if (res && (res.ok || res.type === "opaque")) { c.put(req, res.clone()); if (max) trim(cacheName, max); }
    return res;
  }).catch(() => null);
  return hit || (await net) || Response.error();
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.pathname.startsWith("/_vercel") || url.hostname.endsWith("supabase.co") || url.hostname.includes("googleapis.com") && url.pathname.includes("/v1/")) return;
  if (req.mode === "navigate") { e.respondWith(networkFirst(req, SHELL, e)); return; }
  if (url.origin === location.origin) {
    if (/\.(png|jpe?g|webp|svg|gif)$/i.test(url.pathname)) { e.respondWith(staleWhileRevalidate(req, IMG, IMG_MAX)); return; }
    e.respondWith(networkFirst(req, SHELL, e));            /* veri.js, manifest, sw ile gelen dosyalar */
    return;
  }
  if (req.destination === "image" || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || /flagcdn|wikimedia|wikipedia/.test(url.hostname)) {
    e.respondWith(staleWhileRevalidate(req, /fonts/.test(url.hostname) ? RUNTIME : IMG, IMG_MAX));
  }
});

self.addEventListener("message", e => { if (e.data === "skipWaiting") self.skipWaiting(); });
