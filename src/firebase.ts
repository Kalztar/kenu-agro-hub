import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Define the configuration directly to bypass any Vite fs.allow and root import constraints
export const firebaseConfig = {
  apiKey: "AIzaSyCDQfYkQWtL7PQZAOVIZQ7WzazYJVMdAkE",
  authDomain: "kenu-81d9c.firebaseapp.com",
  projectId: "kenu-81d9c",
  storageBucket: "kenu-81d9c.firebasestorage.app",
  messagingSenderId: "100221215453",
  appId: "1:100221215453:web:473248eec6c1b24c99f134",
  measurementId: "G-2X5314SXGZ",
  firestoreDatabaseId: "(default)"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || "(default)");
export const auth = getAuth(app);

// Gracefully handle analytics
export let analytics: any = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(err => {
    console.warn("Analytics not supported in this environment:", err);
  });
}

// Quietly validate/warm up connection
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    // Normal to fail before user authentication
  }
}
testConnection();
