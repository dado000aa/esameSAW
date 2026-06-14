importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBGANNgFHzELqR5yRMNpeuaKxjZ8S-oKT8",
  authDomain: "esame-saw-177e7.firebaseapp.com",
  projectId: "esame-saw-177e7",
  storageBucket: "esame-saw-177e7.firebasestorage.app",
  messagingSenderId: "652172808384",
  appId: "1:652172808384:web:2cd5f3c654efe0da161d25"
});

// Avviamo il modulo in background
const messaging = firebase.messaging();

// Gestiamo la ricezione quando l'app è in background
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Notifica Push ricevuta in background: ', payload);

  const notificationTitle = payload.notification.title || 'Il Frigorifero Digitale';
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/icon/icon-192x192.png',
    badge: '/icon/icon-192x192.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});