"use strict";

// 缓存前缀由本应用独占：activate 时不得删除同域其他应用的缓存。
const CACHE_VERSION = "dbtank-static-v29";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=29",
  "./data.js?v=29",
  "./sync.js?v=29",
  "./game.js?v=29",
  "./manifest.json?v=29",
  "./icons/favicon.svg",
  "./icons/icon-48.png",
  "./icons/icon-64.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./assets/manifest.json",
  "./assets/audio/tank-cannon.mp3",
  "./assets/audio/tank-ricochet.mp3",
  "./assets/audio/tank-engine-loop.mp3",
  "./assets/audio/tank-armor-hit.mp3",
  "./assets/audio/tank-explosion.mp3",
  "./assets/scenes/japan-coast.webp",
  "./assets/scenes/japan-mountain.webp",
  "./assets/scenes/japan-city.webp",
  "./assets/scenes/germany-coast.webp",
  "./assets/scenes/germany-mountain.webp",
  "./assets/scenes/germany-city.webp",
  "./assets/scenes/usa-coast.webp",
  "./assets/scenes/usa-mountain.webp",
  "./assets/scenes/usa-city.webp",
  "./assets/props/jp-mg92-nest.webp",
  "./assets/props/jp-red-pine.webp",
  "./assets/props/jp-bamboo.webp",
  "./assets/props/jp-coral-rock.webp",
  "./assets/props/jp-beach-obstacle.webp",
  "./assets/props/jp-lava-wall.webp",
  "./assets/props/de-mg42-nest.webp",
  "./assets/props/de-beech-tree.webp",
  "./assets/props/de-limestone-rock.webp",
  "./assets/props/de-dragon-teeth.webp",
  "./assets/props/de-wreck-truck.webp",
  "./assets/props/de-log-barricade.webp",
  "./assets/props/us-m2-nest.webp",
  "./assets/props/us-monterey-cypress.webp",
  "./assets/props/us-granite-boulder.webp",
  "./assets/props/us-hedgehog.webp",
  "./assets/props/us-crate-barrels.webp",
  "./assets/props/us-wreck-jeep.webp",
  "./assets/props/jp-black-pine.webp",
  "./assets/props/jp-dense-bamboo.webp",
  "./assets/props/de-alpine-spruce.webp",
  "./assets/props/de-moss-rock.webp",
  "./assets/props/us-ponderosa-pine.webp",
  "./assets/props/us-scrub-oak.webp",
  "./assets/props/city-brick-ruin.webp",
  "./assets/props/city-warehouse.webp",
  "./assets/props/city-office.webp",
  "./assets/props/city-barrier-rubble.webp",
  "./assets/props/city-street-furniture.webp",
  "./assets/props/city-wreck-truck.webp",
  "./assets/ground-details/track-ruts.webp",
  "./assets/ground-details/shell-crater.webp",
  "./assets/ground-details/casings.webp",
  "./assets/ground-details/burn-scar.webp",
  "./assets/ground-details/concrete-debris.webp",
  "./assets/ground-details/sandbag-debris.webp",
  "./assets/cockpit/cn-99a-gunner.webp",
  "./assets/covers/concrete.webp",
  "./assets/covers/sandbag.webp",
  "./assets/covers/wood.webp",
  "./assets/covers/earth.webp",
  "./assets/cover-variants/stone-wall.webp",
  "./assets/cover-variants/sandbag-fort.webp",
  "./assets/cover-variants/fallen-log.webp",
  "./assets/cover-variants/wreck-alt.webp",
  "./assets/wrecks/tank-wreck-front.webp",
  "./assets/wrecks/tank-wreck-side.webp",
  "./assets/wrecks/tank-wreck-rear.webp",
  "./assets/tanks/cn-99a-front.webp",
  "./assets/tanks/cn-99a-side.webp",
  "./assets/tanks/cn-99a-rear.webp",
  "./assets/tanks/ru-t90-front.webp",
  "./assets/tanks/ru-t90-side.webp",
  "./assets/tanks/ru-t90-rear.webp",
  "./assets/tanks/us-m1a2-front.webp",
  "./assets/tanks/us-m1a2-side.webp",
  "./assets/tanks/us-m1a2-rear.webp",
  "./assets/tanks/jp-type97-front.webp",
  "./assets/tanks/jp-type97-side.webp",
  "./assets/tanks/jp-type97-rear.webp",
  "./assets/tanks/us-sherman-front.webp",
  "./assets/tanks/us-sherman-side.webp",
  "./assets/tanks/us-sherman-rear.webp",
  "./assets/tanks/de-tiger-front.webp",
  "./assets/tanks/de-tiger-side.webp",
  "./assets/tanks/de-tiger-rear.webp"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("dbtank-") && key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf("/api/") !== -1) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(new Request(request.url, { cache: "no-cache" }))
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put("./index.html", copy));
          }
          return response;
        })
        .catch(() => caches.match("./index.html").then((hit) => hit || caches.match("./")))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((hit) => {
      if (hit) return hit;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});

