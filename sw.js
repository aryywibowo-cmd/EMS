// Service worker EMS: simpan tampilan pembuka (bukan data) agar aplikasi cepat terbuka,
// dan menerima notifikasi (Firebase Cloud Messaging) walaupun aplikasi ditutup.
// Data selalu diambil langsung dari Google Apps Script (tidak di-cache).

// ---- Notifikasi diketuk: buka EMS langsung di menu tujuannya ----
// Didaftarkan SEBELUM Firebase, lalu stopImmediatePropagation: penanganan bawaan Firebase
// (yang membuka jendela baru tanpa membawa menu tujuan) tidak ikut berjalan.
function emsLinkNotif(n) {
  var d = (n && n.data) || {}, f = d.FCM_MSG || {};
  return d.link || (f.data && f.data.link) || (f.fcmOptions && f.fcmOptions.link) || (f.notification && f.notification.click_action) || './';
}
self.addEventListener('notificationclick', function(e) {
  e.stopImmediatePropagation();
  e.notification.close();
  var link = new URL(emsLinkNotif(e.notification), self.registration.scope).href;
  var tab = ''; try { tab = new URL(link).searchParams.get('tab') || ''; } catch (x) {}
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(list) {
    var scope = self.registration.scope;
    var ada = list.filter(function(c) { return c.url && c.url.indexOf(scope) === 0; })[0];
    if (ada) {   // EMS sudah terbuka: langsung pindah ke menu tujuan tanpa memuat ulang
      ada.postMessage({ type: 'ems-buka', tab: tab });
      return ada.focus().catch(function() { return self.clients.openWindow(link); });
    }
    return self.clients.openWindow(link);   // EMS tertutup: buka di menu tujuan (?tab=...)
  }));
});

// ---- Notifikasi (Firebase Cloud Messaging) ----
try {
  importScripts('firebase-config.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  if (self.EMS_FIREBASE && self.EMS_FIREBASE.config && self.EMS_FIREBASE.config.apiKey) {
    firebase.initializeApp(self.EMS_FIREBASE.config);
    firebase.messaging();   // notifikasi dari server ditampilkan otomatis saat aplikasi ditutup
  }
} catch (e) { /* tanpa internet / belum disiapkan: aplikasi tetap jalan tanpa notifikasi */ }

var CACHE = 'ems-shell-v6';
var SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'];

self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(CACHE).then(function(c) { return c.addAll(SHELL); }).then(function() { return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.filter(function(k) { return k !== CACHE; }).map(function(k) { return caches.delete(k); }));
  }).then(function() { return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;   // Google Apps Script tidak disentuh
  // Jaringan dulu (agar pembaruan langsung terlihat), cache bila offline
  e.respondWith(fetch(e.request).then(function(res) {
    var copy = res.clone();
    caches.open(CACHE).then(function(c) { c.put(e.request, copy); });
    return res;
  }).catch(function() {
    return caches.match(e.request).then(function(r) { return r || caches.match('./index.html'); });
  }));
});
