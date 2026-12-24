/* 約定之地・艾爾法 — Service Worker（v24.3）
策略：
- 導覽 / index.html：network-first（每次上線都先拿最新版，避免舊版卡快取；離線時才退回快取）。這是為了不破壞歷版靠 ?v= 換版的習慣——SW 不改寫 URL、不攔截查詢字串，新版 index.html 一部署就會被抓到。
- 音樂（.mp3）與靜態檔（圖示 / manifest 等）：cache-first，抓過就不再重抓。
- 其他同源 GET：network-first，失敗退回快取。
升版方式：改 SW_VERSION（常數一改，舊快取在 activate 時全清）。 */
const SW_VERSION = "v24.29";
const STATIC_CACHE = "elpha-static-" + SW_VERSION;
const RUNTIME_CACHE = "elpha-runtime-" + SW_VERSION;

/* 安裝時先把外殼（manifest + 圖示）放進快取；index.html 刻意不預快取，一律走 network-first，確保永遠先試最新版。 */
const SHELL = [
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => { /* 外殼快取失敗不擋安裝 */ })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((k) => {
        if (k !== STATIC_CACHE && k !== RUNTIME_CACHE) return caches.delete(k);
      })))
      .then(() => self.clients.claim())
  );
});

function isDocumentRequest(request, url) {
  return request.mode === "navigate" ||
    (request.destination === "document") ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith("/index.html") ||
    url.pathname.endsWith(".html");
}

function isCacheFirstAsset(url) {
  return /\.(?:mp3|png|jpg|jpeg|webp|gif|svg|ico|webmanifest)$/i.test(url.pathname);
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  let url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; // 跨源不介入

  if (isDocumentRequest(request, url)) {
    // network-first：強制向網路確認最新版（no-cache 會先向伺服器驗證）
    const freshRequest = new Request(request, { cache: "no-cache" });
    event.respondWith(
      fetch(freshRequest)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  if (isCacheFirstAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});
