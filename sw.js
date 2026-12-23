/* ============================================================
 * 星语乐园 · Service Worker（PWA 离线缓存）
 * 安装时预缓存全部静态资源，之后 cache-first 离线可用。
 * ============================================================ */
'use strict';
const CACHE = 'xingyu-v130';
const APP_CACHE = /^xingyu-v[0-9]+$/;
const ASSETS = [
  './',
  'index.html',
  'manifest.json',
  'icon.svg',
  'css/style.css',
  'js/store.js',
  'js/audio.js',
  'js/ui.js',
  'js/app.js',
  'js/views/home.js',
  'js/views/voice.js',
  'js/views/speak.js',
  'js/views/listen.js',
  'js/views/sign.js',
  'js/views/words.js',
  'js/views/health.js',
  'js/views/aac.js',
  'js/views/diag.js',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && APP_CACHE.test(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { cacheName: CACHE }).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        // 更新缓存中的静态资源
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match('./index.html', { cacheName: CACHE }));
    })
  );
});
