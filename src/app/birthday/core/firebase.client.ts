import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAse4Rd6KCY3gjKc9yonoNiW3ywC_Aw4RM",
  authDomain: "quicks-surprise.firebaseapp.com",
  databaseURL: "https://quicks-surprise-default-rtdb.firebaseio.com",
  projectId: "quicks-surprise",
  storageBucket: "quicks-surprise.firebasestorage.app",
  messagingSenderId: "186909187165",
  appId: "1:186909187165:web:e00d18bc362f004d0441b4",
  measurementId: "G-P4L7D40YML"
};
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const rtdb = getDatabase(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
