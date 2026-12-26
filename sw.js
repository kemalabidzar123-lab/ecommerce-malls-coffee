const CACHE = "latin-v4";
const FILE_DASAR = [
  "./index.html",
  "./style.css",
  "./script.js",
  "./payment.css",
  "./payment.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(FILE_DASAR))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((daftar) => Promise.all(
        daftar.filter((nama) => nama !== CACHE)
          .map((nama) => caches.delete(nama))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;

  const url = new URL(e.request.url);
  const fileKita = url.origin === self.location.origin &&
    /\.(html|css|js)$/.test(url.pathname);

  if (fileKita) {
    // File kita: ambil yang terbaru dari server dulu,
    // cache cuma cadangan kalo lagi offline
    e.respondWith(
      fetch(e.request)
        .then((respon) => {
          const salinan = respon.clone();
          caches.open(CACHE).then((c) => c.put(e.request, salinan));
          return respon;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  // Sisanya, termasuk foto Unsplash: cache dulu biar cepet
  e.respondWith(
    caches.match(e.request).then((dariCache) => dariCache || fetch(e.request))
  );
});