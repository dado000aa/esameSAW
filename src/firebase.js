// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";
import { getMessaging, getToken } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyBGANNgFHzELqR5yRMNpeuaKxjZ8S-oKT8",
  authDomain: "esame-saw-177e7.firebaseapp.com",
  projectId: "esame-saw-177e7",
  storageBucket: "esame-saw-177e7.firebasestorage.app",
  messagingSenderId: "652172808384",
  appId: "1:652172808384:web:2cd5f3c654efe0da161d25"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
export const messaging = getMessaging(app);
export { getToken };

