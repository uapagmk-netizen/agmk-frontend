// public/firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-messaging.js');

const firebaseConfig = {
  apiKey: "AIzaSyAIo7DqY6ZtC4KyEtJgHtv3QVo1r-a92so",
  authDomain: "myagmk-d4e37.firebaseapp.com",
  projectId: "myagmk-d4e37",
  storageBucket: "myagmk-d4e37.firebasestorage.app",
  messagingSenderId: "811459041175",
  appId: "1:811459041175:web:f1487e8f1fa9c8be3216d2"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// Sayt orqa fonda turganda keladigan xabarlarni ushlash
messaging.onBackgroundMessage(function(payload) {
  console.log('[firebase-messaging-sw.js] Orqa fonda xabar keldi ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/logo.png' // O'zingizni logotipingiz
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});