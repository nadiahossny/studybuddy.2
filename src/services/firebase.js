// src/services/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAMTNLbwJSpvnHm9CSztog7fNpNwemuFvs", //
  authDomain: "studyhelper-c527e.firebaseapp.com",
  projectId: "studyhelper-c527e",
  storageBucket: "studyhelper-c527e.firebasestorage.app",
  messagingSenderId: "895747827311",
  appId: "1:895747827311:web:25bb9d0c1f7cd2d0d6cf9a",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);