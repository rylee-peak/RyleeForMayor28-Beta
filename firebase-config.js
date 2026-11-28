/**
 * Rylee for Mayor - Shared Firebase Configuration (SDK v13.4.0)
 * Connects the website to Firebase Firestore, Authentication, and Analytics.
 * Text and URLs only (no binary files stored in Firestore).
 */
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signInAnonymously,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyD5XeQM-i_pIC4UBCYy8L-iL-PbqHDfTYs",
  authDomain: "r4m-website.firebaseapp.com",
  projectId: "r4m-website",
  storageBucket: "r4m-website.firebasestorage.app",
  messagingSenderId: "663602347434",
  appId: "1:663602347434:web:3bee83f64cacccf293bfd3",
  measurementId: "G-C95E009MJD"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Initialize Analytics safely (skips gracefully if blocked by ad-blockers)
let analytics = null;
try {
  analytics = getAnalytics(app);
} catch (e) {
  analytics = null;
}

/**
 * Ensures visitors have an active Firebase session (Anonymous auth)
 * before submitting public forms if they are not already signed in.
 */
async function ensureVisitorAuth() {
  if (auth.currentUser) return auth.currentUser;
  try {
    const cred = await signInAnonymously(auth);
    return cred.user;
  } catch (e) {
    return null;
  }
}

export {
  app,
  db,
  auth,
  analytics,
  googleProvider,
  ensureVisitorAuth,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  signInWithPopup,
  signInWithEmailAndPassword,
  signInAnonymously,
  signOut,
  onAuthStateChanged
};