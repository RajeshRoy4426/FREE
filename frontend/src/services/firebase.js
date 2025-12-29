import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDnxCHtND272EIamKAeFWpx2z0aa2m_q3E",
  authDomain: "vmlfirebase-2b012.firebaseapp.com",
  projectId: "vmlfirebase-2b012",
  storageBucket: "vmlfirebase-2b012.firebasestorage.app",
  messagingSenderId: "686635193306",
  appId: "1:686635193306:android:ac11a86debc2b8cc6526e3"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;
