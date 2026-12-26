const CACHE_NAME = 'bac-ge-studio-v5';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './css/tokens.css',
  './css/layout.css',
  './css/components.css',
  './js/app.js',
  './js/icons.js',
  './js/state.js',
  './js/data/curriculum.js',
  './js/data/previews.js',
  './js/data/exams.js',
  './js/data/practice.js',
  './js/data/wellness.js',
  './js/data/master-lessons.js',
  './js/data/tutor-exercises.js',
  './js/views/dashboard.js',
  './js/views/subjects.js',
  './js/views/exercises.js',
  './js/views/exams.js',
  './js/views/tools.js',
  './js/views/wellness.js',
  './js/views/tutor.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).catch(() => caches.match('./index.html')))
  );
});
