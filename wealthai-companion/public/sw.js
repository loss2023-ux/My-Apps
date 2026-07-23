const CACHE_NAME = 'wealthai-cache-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // A simple fetch handler is required by Chrome to trigger the install prompt.
  // Here we just use network-first strategy for simplicity, or simply fetch directly.
  event.respondWith(fetch(event.request));
});