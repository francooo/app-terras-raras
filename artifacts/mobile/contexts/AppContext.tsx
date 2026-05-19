import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

interface AppContextType {
  favoriteElements: number[];
  portfolioInvestments: number[];
  toggleFavoriteElement: (id: number) => void;
  togglePortfolioInvestment: (id: number) => void;
  isElementFavorite: (id: number) => boolean;
  isInPortfolio: (id: number) => boolean;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEYS = {
  favoriteElements: "@terrasraras/favoriteElements",
  portfolioInvestments: "@terrasraras/portfolioInvestments",
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [favoriteElements, setFavoriteElements] = useState<number[]>([]);
  const [portfolioInvestments, setPortfolioInvestments] = useState<number[]>([]);

  useEffect(() => {
    loadFromStorage();
  }, []);

  async function loadFromStorage() {
    try {
      const [elems, invests] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.favoriteElements),
        AsyncStorage.getItem(STORAGE_KEYS.portfolioInvestments),
      ]);
      if (elems) setFavoriteElements(JSON.parse(elems));
      if (invests) setPortfolioInvestments(JSON.parse(invests));
    } catch {
      // ignore
    }
  }

  async function toggleFavoriteElement(id: number) {
    setFavoriteElements((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      AsyncStorage.setItem(STORAGE_KEYS.favoriteElements, JSON.stringify(next));
      return next;
    });
  }

  async function togglePortfolioInvestment(id: number) {
    setPortfolioInvestments((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      AsyncStorage.setItem(STORAGE_KEYS.portfolioInvestments, JSON.stringify(next));
      return next;
    });
  }

  function isElementFavorite(id: number) {
    return favoriteElements.includes(id);
  }

  function isInPortfolio(id: number) {
    return portfolioInvestments.includes(id);
  }

  return (
    <AppContext.Provider
      value={{
        favoriteElements,
        portfolioInvestments,
        toggleFavoriteElement,
        togglePortfolioInvestment,
        isElementFavorite,
        isInPortfolio,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
