// Service Worker ของแอปบันทึกการประชุม
// - หน้าแอปโหลดจากเน็ตก่อนเสมอ (ได้เวอร์ชันล่าสุดทันทีที่อัปโหลดขึ้น GitHub)
// - ถ้าไม่มีเน็ต จะเปิดหน้าแอปที่เก็บไว้ล่าสุดแทน
// - ไม่แตะการรับส่งข้อมูลกับ Google Apps Script
const CACHE = 'meeting-app-v2';
const SHELL = ['./', './index.html', './manifest.json', './logo.png', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // ปล่อยผ่าน
  e.respondWith(
    fetch(req)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
