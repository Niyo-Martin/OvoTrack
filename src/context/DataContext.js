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

const EMPTY_FARMER = { name: '', farm: '', phone: '' };

export function DataProvider({ children }) {
  const [userId, setUserId] = useState(null);
  const [farmer, setFarmerState] = useState(EMPTY_FARMER);
  const [productions, setProductions] = useState([]);
  const [sales, setSales] = useState([]);
  const [costs, setCosts] = useState([]);
  const [chickens, setChickens] = useState(0);
  const [layingHens, setLayingHens] = useState(0);
  const [budget, setBudget] = useState(0);
  const [loading, setLoading] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    if (!userId) {
      setFarmerState(EMPTY_FARMER);
      setProductions([]);
      setSales([]);
      setCosts([]);
      setChickens(0);
      setLayingHens(0);
      setBudget(0);
      setProfileLoaded(false);
      setConfirmation(null);
      return;
    }

    const loadData = async () => {
      const profileResult = await getProfile(userId);
      if (profileResult.success && profileResult.data) {
        setFarmerState(profileResult.data);
        setChickens(profileResult.data.chickens || 0);
        setLayingHens(profileResult.data.layingHens || 0);
        setBudget(profileResult.data.budget || 0);
        setProfileLoaded(true);
      } else {
        setProfileLoaded(false);
      }

      const [prodResult, salesResult, costsResult] = await Promise.all([
        getProductions(userId),
        getSales(userId),
        getCosts(userId),
      ]);

      if (prodResult.success) setProductions(prodResult.data);
      if (salesResult.success) setSales(salesResult.data);
      if (costsResult.success) setCosts(costsResult.data);
    };

    loadData();
  }, [userId]);

  const setFarmer = async (profile) => {
    setFarmerState(profile);
    setProfileLoaded(true);
    if (userId) {
      await saveProfile(userId, profile);
    }
  };

  const updateChickens = async (total, laying) => {
    setChickens(total);
    setLayingHens(laying);
    if (userId) {
      await saveProfile(userId, { chickens: total, layingHens: laying });
    }
  };

  const updateBudget = async (amount) => {
    setBudget(amount);
    if (userId) {
      await saveProfile(userId, { budget: amount });
    }
  };

  const addProduction = async (record) => {
    setProductions((prev) => [record, ...prev]);
    if (userId) {
      await addProductionRecord(userId, record);
    }
  };

  const addSale = async (record) => {
    setSales((prev) => [record, ...prev]);
    if (userId) {
      await addSaleRecord(userId, record);
    }
  };

  const addCost = async (record) => {
    setCosts((prev) => [record, ...prev]);
    if (userId) {
      await addCostRecord(userId, record);
    }
  };

  const resetData = () => {
    setUserId(null);
    setFarmerState(EMPTY_FARMER);
    setProductions([]);
    setSales([]);
    setCosts([]);
    setChickens(0);
    setLayingHens(0);
    setBudget(0);
    setProfileLoaded(false);
    setConfirmation(null);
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
    layingHens,
    updateChickens,
    budget,
    updateBudget,
    loading,
    profileLoaded,
    resetData,
    confirmation,
    setConfirmation,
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