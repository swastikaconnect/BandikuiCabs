const CACHE_NAME = "bandikuicabs-v47";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./routes-list.json",
  "./assets/css/global.css",
  "./assets/js/data.js",
  "./assets/js/global.js",
  "./assets/js/supabase-client.js",
  "./assets/img/logo.svg",
  "./assets/img/hero-cab.jpg",
  "./assets/img/dest-balaji.jpg",
  "./assets/img/dest-abhaneri.jpg",
  "./assets/img/dest-safari.jpg",
  "./assets/img/dest-jaipur.jpg",
  "./assets/img/dest-khatu.jpg",
  "./assets/img/dest-salasar.jpg",
  "./assets/img/dest-airport.jpg",
  "./assets/img/dest-hospital.jpg",
  "./assets/img/dest-village.jpg",
  "./p/book-cab.html",
  "./p/track.html",
  "./p/drivers.html",
  "./p/destinations.html",
  "./p/support.html"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  // Cache-first with background refresh for local images (no artificial error response)
  if (reqUrl.pathname.indexOf("/assets/img/") !== -1) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(event.request, { ignoreSearch: true }).then((cached) => {
          const net = fetch(event.request).then((res) => {
            if (res && res.status === 200) cache.put(event.request, res.clone());
            return res;
          });
          return cached || net;
        })
      )
    );
    return;
  }

  // Network-first with fast 2.5s timeout fallback for HTML/JSON/CSS/JS
  event.respondWith(
    new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        caches.match(event.request).then((cached) => {
          if (!settled && cached) {
            settled = true;
            resolve(cached);
          }
        });
      }, 2500);

      fetch(event.request)
        .then((res) => {
          clearTimeout(timer);
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          if (!settled) {
            settled = true;
            resolve(res);
          }
        })
        .catch(() => {
          clearTimeout(timer);
          caches.match(event.request).then((cached) => {
            if (!settled) {
              settled = true;
              resolve(cached || new Response("Offline", { status: 503 }));
            }
          });
        });
    })
  );
});
