"use strict";
const scope = self.registration.scope;
const prefix = "robot-alarm-lookup:" + scope + ":";
const version = prefix + "v3";
const names = ["index.html","style.css?v=2","search.js?v=3","app.js?v=3","manifest.webmanifest","assets/arm-icon-192.png","assets/arm-icon-512.png"];
const urls = names.map(name => new URL(name, scope).href);
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll(urls.map(url => new Request(url, {cache:"reload"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const r = event.request;
  if (r.method !== "GET" || !r.url.startsWith(scope)) return;
  if (r.mode === "navigate") {
    // Only serve the shell for this app's single entry point.
    const path = new URL(r.url).pathname;
    if (![new URL(scope).pathname,new URL("index.html", scope).pathname].includes(path)) return;
    event.respondWith((async () => {
      try { const fresh = await fetch(r, {cache:"no-store"}); if (fresh.ok) return fresh; } catch {}
      return (await (await caches.open(version)).match(urls[0])) || Response.error();
    })());
  } else if (urls.includes(r.url)) {
    event.respondWith((async () => (await (await caches.open(version)).match(r)) || fetch(r))());
  }
});
