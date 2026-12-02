// Konfigurasi PUBLIK Firebase untuk notifikasi EMS (bukan rahasia; aman di repo publik).
// Diisi dari Firebase Console > Project settings > General > Your apps (Web) dan
// Cloud Messaging > Web Push certificates (Key pair). Kunci RAHASIA (service account) TIDAK di sini,
// tetapi di Apps Script > Project Settings > Script Properties (FCM_SA_JSON).
self.EMS_FIREBASE = {
  config: {
    apiKey: 'AIzaSyC_mdfscpw_ati_KP542OVEFYO0oNGc0Y0',
    authDomain: 'employee-monitoring-syst-80c4a.firebaseapp.com',
    projectId: 'employee-monitoring-syst-80c4a',
    storageBucket: 'employee-monitoring-syst-80c4a.firebasestorage.app',
    messagingSenderId: '238824590687',
    appId: '1:238824590687:web:6c31fe52b5918612fbbaea'
  },
  vapidKey: 'BAvICpEgianPmHoHorvOIbEq_vsCKXnwXQwtBQsppXdCutNrp9kwih1v9OhsGZ87JNyewLB7nx5fMSnJT_gGnXk'
};
