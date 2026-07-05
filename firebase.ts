import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, serverTimestamp, where, doc, setDoc, deleteDoc, updateDoc, onSnapshot } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyArlP6udunpVTSuvHbGuJgaXpw0yhoi9FM",
  authDomain: "nit3cart-1e995.firebaseapp.com",
  projectId: "nit3cart-1e995",
  storageBucket: "nit3cart-1e995.firebasestorage.app",
  messagingSenderId: "225210592023",
  appId: "1:225210592023:web:86bc684a933a5db3e42552"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export { signInWithPopup, signOut, collection, addDoc, getDocs, query, orderBy, serverTimestamp, where, doc, setDoc, deleteDoc, updateDoc, onSnapshot };
