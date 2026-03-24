// src/firebase.js
import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyAIo7DqY6ZtC4KyEtJgHtv3QVo1r-a92so",
  authDomain: "myagmk-d4e37.firebaseapp.com",
  projectId: "myagmk-d4e37",
  storageBucket: "myagmk-d4e37.firebasestorage.app",
  messagingSenderId: "811459041175",
  appId: "1:811459041175:web:f1487e8f1fa9c8be3216d2",
  measurementId: "G-6FXWX9LNVP"
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export { messaging, getToken, onMessage };