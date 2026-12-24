// Offline shell for the installed app. Pages come from the network first and fall
// back to the saved copy; hashed build files are cache-first. API calls and other
// origins (Supabase, Google) are never touched. The build id in ?v= names the cache.
const CACHE = `whereabouts-${new URL(self.location.href).searchParams.get("v") ?? "0"}`;
const PAGES = ["/app", "/app/week", "/app/map", "/app/friends", "/app/me"];
const NAV_TIMEOUT = 4000;

async function precache() {
  const cache = await caches.open(CACHE);
  await Promise.all(
    PAGES.map(async (path) => {
      const res = await fetch(path, { cache: "no-cache" });
      if (!res.ok || res.redirected) return;
      const html = await res.clone().text();
      await cache.put(path, res);
      // The build files this page needs, so it works offline before a second visit.
      const files = [...new Set(html.match(/\/_next\/static\/[^"'\\\s?)]+/g) ?? [])];
      await Promise.all(files.map(async (f) => (await cache.match(f)) || cache.add(f).catch(() => undefined)));
    }),
  );
}

self.addEventListener("install", (e) => e.waitUntil(precache()));

self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key.startsWith("whereabouts-") && key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);

async function page(request, path) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(path);
  const network = fetch(request).then((res) => {
    if (res.ok && !res.redirected) void cache.put(path, res.clone());
    return res;
  });
  if (!saved) return network;
  const slow = new Promise((resolve) => setTimeout(() => resolve(saved.clone()), NAV_TIMEOUT));
  return Promise.race([network.catch(() => saved.clone()), slow]);
}

async function buildFile(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) void cache.put(request, res.clone());
  return res;
}

self.addEventListener("fetch", (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/static/")) e.respondWith(buildFile(request));
  else if (request.mode === "navigate" && PAGES.includes(url.pathname)) e.respondWith(page(request, url.pathname));
});
