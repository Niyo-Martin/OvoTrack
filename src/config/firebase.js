import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBER1z81DUePzBkadtqr5ww5crmIV-iZho",
  authDomain: "ovotrack-5ec1c.firebaseapp.com",
  projectId: "ovotrack-5ec1c",
  storageBucket: "ovotrack-5ec1c.firebasestorage.app",
  messagingSenderId: "417254135774",
  appId: "1:417254135774:web:46b185ff8150b72cebef4f",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };