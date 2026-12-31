const CACHE_NAME = 'bac-ge-studio-v16';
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
  './js/library-db.js',
  './js/pdf.js',
  './js/pdf-reader.js',
  './js/data/curriculum.js',
  './js/data/official-pdfs.js',
  './js/data/exam-papers.js',
  './js/data/curated-sources.js',
  './js/data/memory-lab.js',
  './js/data/lesson-quiz-engine.js',
  './vendor/pdfjs/pdf.min.mjs',
  './vendor/pdfjs/pdf.worker.min.mjs',
  './js/data/practice.js',
  './js/data/wellness.js',
  './js/data/master-lessons.js',
  './js/data/tutor-exercises.js',
  './js/data/lessons/index.js',
  './js/data/lessons/accounting.js',
  './js/data/lessons/economics.js',
  './js/data/lessons/math.js',
  './js/data/lessons/law.js',
  './js/data/lessons/humanities.js',
  './js/data/lessons/languages.js',
  './js/data/lessons/enrich-acc-eco.js',
  './js/data/lessons/enrich-math-law.js',
  './js/data/lessons/enrich-humanities.js',
  './js/data/lessons/enrich-languages.js',
  './js/data/lessons/deep-accounting.js',
  './js/data/lessons/deep-economics.js',
  './js/data/lessons/deep-math.js',
  './js/data/lessons/deep-law.js',
  './js/data/lessons/deep-history.js',
  './js/data/lessons/deep-philosophy.js',
  './js/data/lessons/deep-islamic.js',
  './js/data/lessons/deep-arabic.js',
  './js/data/lessons/deep-french.js',
  './js/data/lessons/deep-english.js',
  './js/views/dashboard.js',
  './js/views/assistant.js',
  './js/views/smart-review.js',
  './js/views/subjects.js',
  './js/views/exercises.js',
  './js/views/exams.js',
  './js/views/library.js',
  './js/views/memory.js',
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
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }).then((cached) => cached || caches.match('./index.html')))
  );
});
