import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [savedComparisons, setSavedComparisons] = useState(() => {
    const saved = localStorage.getItem('savedComparisons');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [priceAlerts, setPriceAlerts] = useState(() => {
    const saved = localStorage.getItem('priceAlerts');
    return saved ? JSON.parse(saved) : [];
  });

  const [regretShield, setRegretShield] = useState(() => {
    const saved = localStorage.getItem('regretShield');
    return saved ? JSON.parse(saved) : [];
  });

  const [searchHistory, setSearchHistory] = useState(() => {
    const saved = localStorage.getItem('searchHistory');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('savedComparisons', JSON.stringify(savedComparisons));
  }, [savedComparisons]);

  useEffect(() => {
    localStorage.setItem('priceAlerts', JSON.stringify(priceAlerts));
  }, [priceAlerts]);

  useEffect(() => {
    localStorage.setItem('regretShield', JSON.stringify(regretShield));
  }, [regretShield]);

  useEffect(() => {
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
  }, [searchHistory]);

  const addSearchToHistory = (query, category) => {
    setSearchHistory(prev => [{ query, category, timestamp: new Date().toISOString() }, ...prev].slice(0, 20));
  };

  const saveComparison = (item) => {
    setSavedComparisons(prev => {
      if (prev.some(p => p.id === item.id)) return prev;
      return [item, ...prev];
    });
  };

  const addPriceAlert = (item) => {
    setPriceAlerts(prev => [...prev, item]);
  };

  const addRegretShield = (item) => {
    setRegretShield(prev => [...prev, item]);
  };

  const value = {
    savedComparisons, saveComparison, setSavedComparisons,
    priceAlerts, addPriceAlert, setPriceAlerts,
    regretShield, addRegretShield, setRegretShield,
    searchHistory, addSearchToHistory, setSearchHistory
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);
