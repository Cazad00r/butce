// Aile bütçe defteri: çevrimdışı açılış, hızlı başlangıç ve güvenli güncelleme.
//
// SÜRÜM: her güncellemede bu numara artar (app.js içindeki SURUM ile aynı olmalı).
// Telefon bu dosyanın değiştiğini görünce yeni sürümün TÜM dosyalarını ayrı bir önbelleğe indirir;
// eski sürüm, kullanıcı güncelleyene kadar (ya da uygulamadan çıkana kadar) bozulmadan çalışmaya devam eder.
// Böylece bir an yeni sayfa + eski kod gibi karışık bir durum hiç oluşmaz.
// Veriler bu önbellekte değil, Firestore'un kendi çevrimdışı önbelleğindedir; güncelleme veriye dokunmaz.
const SURUM = '1.1.7';
const CACHE = 'butce-' + SURUM;
const LIBCACHE = 'butce-lib-10.14.1';
const OKUCACHE = 'butce-oku-7.0.0'; // fiş okuma dosyaları (Tesseract 7.0.0)
const SHELL = ['./', './index.html', './app.js', './firebase-config.js', './manifest.webmanifest', './icons/icon-192.png', './icons/apple-touch-icon.png'];
const LIBS = [
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // cache:'reload' → GitHub Pages'in kısa tarayıcı önbelleğini atla, gerçekten yeni dosyaları al
    await c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
    const l = await caches.open(LIBCACHE);
    await Promise.all(LIBS.map(async u => { if (!(await l.match(u))) await l.add(new Request(u, { mode: 'cors' })).catch(() => {}); }));
    // İlk kurulumda beklemeye gerek yok; sonraki sürümler uygulamanın iznini bekler (app.js 'guncelle' mesajı)
    if (!self.registration.active) self.skipWaiting();
  })());
});

self.addEventListener('message', e => { if (e.data === 'guncelle') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('butce-') && k !== CACHE && k !== LIBCACHE && k !== OKUCACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  // Sürüm numaralı kütüphaneler ve yazı tipleri: bir kez indirilir, sonra önbellekten
  if ((u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/')) || u.hostname === 'fonts.gstatic.com' || u.hostname === 'fonts.googleapis.com') {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(LIBCACHE).then(c => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  if (u.origin !== location.origin) return; // Firebase veri ve giriş istekleri önbelleğe girmez
  if (u.pathname.includes('/ocr/')) {
    e.respondWith(caches.open(OKUCACHE).then(c => c.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(res => {
      if (res && res.status === 200) c.put(req, res.clone()).catch(() => {});
      return res;
    }))));
    return;
  }
  const nav = req.mode === 'navigate';
  // Uygulama dosyaları: yalnızca bu sürümün önbelleğinden (hepsi aynı sürüm). Listede olmayanlar ağdan.
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = (await c.match(req, { ignoreSearch: nav })) || (nav ? await c.match('./index.html') : null);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok && u.pathname.includes('/icons/')) c.put(req, res.clone()); // avatar görselleri
      return res;
    } catch (err) {
      return (nav && await c.match('./index.html')) || Response.error();
    }
  })());
});

// Telefon bildirimi: eşinizin yaptığı işlem (uygulama kapalıyken de gelir) + simgede okunmamış sayısı
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data && e.data.text() }; }
  e.waitUntil((async () => {
    try { if (self.navigator.setAppBadge) { if (d.badge > 0) await self.navigator.setAppBadge(d.badge); } } catch (err) {}
    await self.registration.showNotification(d.title || 'Defterdar', {
      body: d.body || '', icon: './icons/icon-192.png', badge: './icons/icon-192.png',
      tag: d.tag ? 'butce-' + d.tag + '-' + Date.now() : undefined, data: { url: d.url || './' }
    });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow(new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href);
  })());
});
