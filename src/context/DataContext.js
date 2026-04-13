// src/context/DataContext.js
// ─── FIXED: Proper user isolation + logout reset ────────────────

import React, { createContext, useState, useContext, useEffect } from 'react';
import {
  saveProfile,
  getProfile,
  addProductionRecord,
  getProductions,
  addSaleRecord,
  getSales,
  addCostRecord,
  getCosts,
} from '../services/dbService';

const DataContext = createContext();

// Default empty state — used for new users and after logout
const EMPTY_FARMER = { name: '', farm: '', phone: '' };

export function DataProvider({ children }) {
  const [userId, setUserId] = useState(null);
  const [farmer, setFarmerState] = useState(EMPTY_FARMER);
  const [productions, setProductions] = useState([]);
  const [sales, setSales] = useState([]);
  const [costs, setCosts] = useState([]);
  const [chickens, setChickens] = useState(0);
  const [loading, setLoading] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);

  // ─── Load data when userId changes ─────────────────────────
  useEffect(() => {
    if (!userId) {
      // User logged out — clear everything
      setFarmerState(EMPTY_FARMER);
      setProductions([]);
      setSales([]);
      setCosts([]);
      setChickens(0);
      setProfileLoaded(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);

      // Load profile
      const profileResult = await getProfile(userId);
      if (profileResult.success && profileResult.data) {
        setFarmerState(profileResult.data);
        setProfileLoaded(true);
      } else {
        // No profile yet — this is a new user
        setProfileLoaded(false);
      }

      // Load all records
      const [prodResult, salesResult, costsResult] = await Promise.all([
        getProductions(userId),
        getSales(userId),
        getCosts(userId),
      ]);

      if (prodResult.success) setProductions(prodResult.data);
      if (salesResult.success) setSales(salesResult.data);
      if (costsResult.success) setCosts(costsResult.data);

      setLoading(false);
    };

    loadData();
  }, [userId]);

  // ─── Farmer profile ────────────────────────────────────────
  const setFarmer = async (profile) => {
    setFarmerState(profile);
    setProfileLoaded(true);
    if (userId) {
      await saveProfile(userId, profile);
    }
  };

  // ─── Add production ────────────────────────────────────────
  const addProduction = async (record) => {
    setProductions((prev) => [record, ...prev]);
    if (userId) {
      await addProductionRecord(userId, record);
    }
  };

  // ─── Add sale ──────────────────────────────────────────────
  const addSale = async (record) => {
    setSales((prev) => [record, ...prev]);
    if (userId) {
      await addSaleRecord(userId, record);
    }
  };

  // ─── Add cost ──────────────────────────────────────────────
  const addCost = async (record) => {
    setCosts((prev) => [record, ...prev]);
    if (userId) {
      await addCostRecord(userId, record);
    }
  };

  // ─── Reset function for logout ─────────────────────────────
  const resetData = () => {
    setUserId(null);
    setFarmerState(EMPTY_FARMER);
    setProductions([]);
    setSales([]);
    setCosts([]);
    setChickens(0);
    setProfileLoaded(false);
  };

  const value = {
    userId,
    setUserId,
    farmer,
    setFarmer,
    productions,
    addProduction,
    sales,
    addSale,
    costs,
    addCost,
    chickens,
    setChickens,
    loading,
    profileLoaded,
    resetData,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}