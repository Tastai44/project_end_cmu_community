import { initializeApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCm8BCz1QOfN4KtseR2S1HHhmH1hplWXk0",
  authDomain: "projectendcmu.firebaseapp.com",
  projectId: "projectendcmu",
  storageBucket: "projectendcmu.appspot.com",
  messagingSenderId: "1009833182524",
  appId: "1:1009833182524:web:c58a897023b79f32d08a39"
};

const app: FirebaseApp = initializeApp(firebaseConfig);
export const auth: Auth = getAuth(app);
export const db = getDatabase(app);
export const dbFireStore = getFirestore(app);
export const storage = getStorage(app);
