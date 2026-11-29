/* Service Worker = ein kleines Hilfsprogramm des Browsers.
   Er speichert beim ersten Besuch alle Dateien der App im Browser-Speicher
   (Cache). Danach lädt die App auch ohne Internet.

   WICHTIG: Wenn du eine Datei änderst (z. B. js/formate.js), erhöhe die
   VERSION unten um 1. Sonst sehen Besucher noch die alte Fassung. */

const VERSION = 4;
const CACHE = "debattier-timer-v" + VERSION;

const DATEIEN = [
  "./",
  "index.html",
  "css/style.css",
  "js/formate.js",
  "js/texte.js",
  "js/app.js",
  "manifest.webmanifest",
  "icons/icon.svg",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png"
];

// 1. Installieren: alle Dateien frisch vom Server holen und in den Cache legen.
//    cache: "reload" ist wichtig: sonst nimmt der Browser evtl. eine alte
//    Kopie aus seinem normalen Zwischenspeicher, und das Update kommt nicht an.
self.addEventListener("install", (event) => {
  const frisch = DATEIEN.map((url) => new Request(url, { cache: "reload" }));
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(frisch)).then(() => self.skipWaiting())
  );
});

// 2. Aktivieren: alte Caches (frühere Versionen) wegräumen
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((namen) => Promise.all(namen.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// 3. Jede Anfrage: erst im Cache schauen, sonst aus dem Netz holen
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true })
      .then((gespeichert) => gespeichert || fetch(event.request))
  );
});
