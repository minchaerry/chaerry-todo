/* 채리 투두 캘린더 — service worker */
const VERSION = 'chaerry-todo-v4';
const CSS_VER = 'styles.css?v=4';
const SHELL = [
  './',
  './index.html',
  './' + CSS_VER,
  './app.js',
  './manifest.json',
  './fonts/Ownglyph_ParkDaHyun.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/mascot-cherry.png',
  './icons/mascot-dog.png',
  './icons/mascot-cat.png',
  './icons/mascot-rabbit.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then(cache => cache.addAll(SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 네트워크 우선 — 새 CSS/HTML을 바로 받고, 실패하면 캐시로 */
function networkFirst(req, key) {
  return fetch(req)
    .then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(key || req, copy)).catch(() => {});
      }
      return res;
    })
    .catch(() => caches.match(key || req).then(hit => hit || caches.match(req)));
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // 외부 리소스는 그대로

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put('./index.html', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('./index.html').then(hit => hit || caches.match('./')))
    );
    return;
  }

  // 스타일은 항상 최신을 우선 (캐시에 옛 CSS가 남아 있어도 즉시 갱신)
  if (/\.css$/.test(url.pathname)) {
    event.respondWith(networkFirst(req, req));
    return;
  }

  event.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req)
        .then(res => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(VERSION).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => hit);
    })
  );
});
