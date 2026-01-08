import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { toast } from '@/hooks/use-toast';

interface CompareContextType {
  compareIds: string[];
  addToCompare: (productId: string) => void;
  removeFromCompare: (productId: string) => void;
  isInCompare: (productId: string) => boolean;
  clearCompare: () => void;
  compareCount: number;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

const MAX_COMPARE_ITEMS = 4;
const STORAGE_KEY = 'digital_den_compare';

export const CompareProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [compareIds, setCompareIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const saveToStorage = (ids: string[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch (error) {
      console.error('Error saving compare list:', error);
    }
  };

  const addToCompare = useCallback((productId: string) => {
    setCompareIds(prev => {
      if (prev.includes(productId)) {
        toast({
          title: "Already in compare",
          description: "This product is already in your compare list",
        });
        return prev;
      }
      
      if (prev.length >= MAX_COMPARE_ITEMS) {
        toast({
          title: "Compare limit reached",
          description: `You can only compare up to ${MAX_COMPARE_ITEMS} products`,
          variant: "destructive",
        });
        return prev;
      }
      
      const newIds = [...prev, productId];
      saveToStorage(newIds);
      toast({
        title: "Added to compare",
        description: "Product added to compare list",
      });
      return newIds;
    });
  }, []);

  const removeFromCompare = useCallback((productId: string) => {
    setCompareIds(prev => {
      const newIds = prev.filter(id => id !== productId);
      saveToStorage(newIds);
      return newIds;
    });
  }, []);

  const isInCompare = useCallback((productId: string) => {
    return compareIds.includes(productId);
  }, [compareIds]);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    saveToStorage([]);
  }, []);

  return (
    <CompareContext.Provider
      value={{
        compareIds,
        addToCompare,
        removeFromCompare,
        isInCompare,
        clearCompare,
        compareCount: compareIds.length,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => {
  const context = useContext(CompareContext);
  if (context === undefined) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
};
