// Permet d'ouvrir l'application sans réseau. Changer VERSION à chaque mise à jour des fichiers.
const VERSION = 'cmet-si-v5';
const FICHIERS = ['./', 'index.html', 'config.js', 'logo.png', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // Les échanges avec Firebase ne passent jamais par le cache.
  if (u.hostname.endsWith('googleapis.com') && !u.hostname.startsWith('fonts')) return;
  // Pages et fichiers de l'appli : réseau d'abord (toujours la dernière version), cache si hors ligne.
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSION).then(x => x.put(r, c)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
    return;
  }
  // Bibliothèques (Firebase, PDF, polices) : cache d'abord.
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(VERSION).then(x => x.put(r, c)); return res; })));
});
