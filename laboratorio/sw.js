// Versión de pruebas (laboratorio). Su copia guardada usa el prefijo "capacitacion-lab-" para no borrar la de la demo.
// Guarda la app en el teléfono para que abra aunque no haya señal en el restaurante.
// Solo borra copias viejas de esta versión: las otras versiones de la app viven en el mismo dominio.
// Primero intenta la red (para recibir actualizaciones) y si falla usa la copia guardada.
const CACHE = "capacitacion-lab-v2";
const FILES = ["./", "./index.html", "./data.js", "./app.js", "./config.js", "./auth.js", "./news.js", "./pwa.js", "./manifest.webmanifest",
               "./icon-180.png", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("capacitacion-lab-") && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match("./index.html")))
  );
});
