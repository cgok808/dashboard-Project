// Keeps the app opening offline: pages come from the network first, while
// hashed assets and fonts come from the cache first. Weather is never cached.
const CACHE = "dashboard-v1";
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim())
);

const fetchAndStore = async (request) => {
  const response = await fetch(request);
  if (response.ok || response.type === "opaque") {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const isOwn = url.origin === self.location.origin;
  if (request.method !== "GET") return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetchAndStore(request).catch(() => caches.match(request))
    );
  } else if (isOwn || FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(
      caches.match(request).then((hit) => hit || fetchAndStore(request))
    );
  }
});
