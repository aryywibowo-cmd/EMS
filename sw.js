// Service worker EMS: simpan tampilan pembuka (bukan data) agar aplikasi cepat terbuka,
// dan menerima notifikasi (Firebase Cloud Messaging) walaupun aplikasi ditutup.
// Data selalu diambil langsung dari Google Apps Script (tidak di-cache).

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

// Notifikasi diketuk: buka (atau fokuskan) EMS di menu terkait
self.addEventListener('notificationclick', function(e) {
  var link = (e.notification && e.notification.data && (e.notification.data.link || (e.notification.data.FCM_MSG && e.notification.data.FCM_MSG.data && e.notification.data.FCM_MSG.data.link))) || './';
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) { list[i].navigate(link).catch(function() {}); return list[i].focus(); } }
    return self.clients.openWindow(link);
  }));
});

var CACHE = 'ems-shell-v4';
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
