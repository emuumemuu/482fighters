const CACHE_NAME = '482fighters-v14';

const PRECACHE = [
  './',
  './index.html',
  './hitbox-editor.html',
  './spritesheet-editor.html',
  './manifest.webmanifest',
  'https://cdn.jsdelivr.net/gh/phi-jp/phina.js@0.2.3/build/phina.js',
  './js/sound.js',
  './js/hitbox.js',
  './js/gamepad.js',
  './js/fighter.js',
  './js/cpu.js',
  './js/characters.js',
  './js/stages.js',
  './js/select.js',
  './js/scenes.js',
  './js/main.js',
  './assets/spritesheet/fighter.json',
  './assets/spritesheet/hadou.json',
  './assets/image/hadou.png',
  './assets/image/hadou_murata.png',
  './assets/image/hadou_asumi.png',
  './assets/image/hadou_bunbun.png',
  './assets/image/hadou_midare.png',
  './assets/image/hadou_yasui.png',
  './favicon/android-chrome-192x192.png',
  './favicon/android-chrome-512x512.png',
  './favicon/apple-touch-icon.png',
  './favicon/favicon-16x16.png',
  './favicon/favicon-32x32.png',
  './assets/image/char_asumi.png',
  './assets/image/char_bunbun.png',
  './assets/image/char_midare.png',
  './assets/image/char_murata.png',
  './assets/image/char_yasui.png',
  './assets/image/stage_nishieifuku.png',
  './assets/image/stage_ootsuka.png',
  './assets/image/stage_shibuya.png',
  './assets/image/stage_shimokitazawa.png',
  './assets/image/stage_shinjuku.png',
  './assets/sound/block.mp3',
  './assets/sound/dash.mp3',
  './assets/sound/draw.mp3',
  './assets/sound/fight.mp3',
  './assets/sound/hadou.mp3',
  './assets/sound/hadou_murata.mp3',
  './assets/sound/hadou_asumi.mp3',
  './assets/sound/hadou_midare.mp3',
  './assets/sound/hadou_bunbun.mp3',
  './assets/sound/hadou_yasui.mp3',
  './assets/sound/hit.mp3',
  './assets/sound/hit_heavy.mp3',
  './assets/sound/jump.mp3',
  './assets/sound/ko.mp3',
  './assets/sound/land.mp3',
  './assets/sound/p1_win.mp3',
  './assets/sound/p2_win.mp3',
  './assets/sound/round1.mp3',
  './assets/sound/round2.mp3',
  './assets/sound/round3.mp3',
  './assets/sound/shoryu.mp3',
  './assets/sound/shoryu_murata.mp3',
  './assets/sound/shoryu_asumi.mp3',
  './assets/sound/shoryu_midare.mp3',
  './assets/sound/shoryu_bunbun.mp3',
  './assets/sound/shoryu_yasui.mp3',
  './assets/sound/tatsu.mp3',
  './assets/sound/tatsu_murata.mp3',
  './assets/sound/tatsu_asumi.mp3',
  './assets/sound/tatsu_midare.mp3',
  './assets/sound/tatsu_bunbun.mp3',
  './assets/sound/tatsu_yasui.mp3',
  './assets/sound/shungoku_murata.mp3',
  './assets/sound/shungoku_asumi.mp3',
  './assets/sound/shungoku_midare.mp3',
  './assets/sound/shungoku_bunbun.mp3',
  './assets/sound/shungoku_yasui.mp3',
  './assets/sound/tech.mp3',
  './assets/sound/throw.mp3',
  './assets/sound/timeover.mp3',
  './assets/sound/ui_move.mp3',
  './assets/sound/ui_ok.mp3',
  './assets/sound/ui_ready.mp3',
  './assets/sound/whoosh.mp3',
  './assets/sound/whoosh_heavy.mp3',
  './assets/sound/stage_nishieifuku.mp3',
  './assets/sound/stage_ootsuka.mp3',
  './assets/sound/stage_shibuya.mp3',
  './assets/sound/stage_shimokitazawa.mp3',
  './assets/sound/stage_shinjuku.mp3',
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k !== CACHE_NAME;
      }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (!res || res.status !== 200 || res.type === 'opaque') return res;
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(req, copy);
        });
        return res;
      }).catch(function () {
        if (req.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return undefined;
      });
    })
  );
});
