// src/config/firebase.js
// ─── Firebase Configuration ─────────────────────────────────────
// This file initializes Firebase and exports the services we need.
//
// IMPORTANT: Replace the config values below with YOUR values
// from the Firebase console (Part D).

import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ⚠️ REPLACE THESE with your actual Firebase config values
const firebaseConfig = {
  apiKey: "AIzaSyBER1z81DUePzBkadtqr5ww5crmIV-iZho",
  authDomain: "ovotrack-5ec1c.firebaseapp.com",
  projectId: "ovotrack-5ec1c",
  storageBucket: "ovotrack-5ec1c.firebasestorage.app",
  messagingSenderId: "417254135774",
  appId: "1:417254135774:web:46b185ff8150b72cebef4f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage persistence
// This means the user stays logged in even after closing the app
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// Initialize Firestore (our database)
const db = getFirestore(app);

export { auth, db };