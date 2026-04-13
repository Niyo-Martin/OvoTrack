// src/services/dbService.js
// ─── Database Service (Firestore) ───────────────────────────────
// All database operations in one place.
//
// FIRESTORE STRUCTURE:
// users/
//   {userId}/
//     profile: { name, farm, phone }
//     productions/
//       {recordId}: { date, total, broken, defective }
//     sales/
//       {recordId}: { date, eggSize, quantity, price }
//     costs/
//       {recordId}: { date, qty, cost, supplier }
//
// Each user's data is stored under their unique userId.
// This means multiple farmers can use the app and each
// sees only their own data.

import {
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../config/firebase';

// ─── Profile ─────────────────────────────────────────────────
export const saveProfile = async (userId, profile) => {
  try {
    await setDoc(doc(db, 'users', userId), profile, { merge: true });
    return { success: true };
  } catch (error) {
    console.error('Save profile error:', error);
    return { success: false, error: error.message };
  }
};

export const getProfile = async (userId) => {
  try {
    const docSnap = await getDoc(doc(db, 'users', userId));
    if (docSnap.exists()) {
      return { success: true, data: docSnap.data() };
    }
    return { success: true, data: null };
  } catch (error) {
    console.error('Get profile error:', error);
    return { success: false, error: error.message };
  }
};

// ─── Generic add/get for collections ─────────────────────────
const addRecord = async (userId, collectionName, data) => {
  try {
    const ref = collection(db, 'users', userId, collectionName);
    const docRef = await addDoc(ref, {
      ...data,
      createdAt: new Date().toISOString(),
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error(`Add ${collectionName} error:`, error);
    return { success: false, error: error.message };
  }
};

const getRecords = async (userId, collectionName) => {
  try {
    const ref = collection(db, 'users', userId, collectionName);
    const q = query(ref, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const records = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    return { success: true, data: records };
  } catch (error) {
    console.error(`Get ${collectionName} error:`, error);
    return { success: false, error: error.message };
  }
};

// ─── Productions ─────────────────────────────────────────────
export const addProductionRecord = (userId, data) =>
  addRecord(userId, 'productions', data);

export const getProductions = (userId) =>
  getRecords(userId, 'productions');

// ─── Sales ───────────────────────────────────────────────────
export const addSaleRecord = (userId, data) =>
  addRecord(userId, 'sales', data);

export const getSales = (userId) =>
  getRecords(userId, 'sales');

// ─── Costs ───────────────────────────────────────────────────
export const addCostRecord = (userId, data) =>
  addRecord(userId, 'costs', data);

export const getCosts = (userId) =>
  getRecords(userId, 'costs');