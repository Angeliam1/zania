import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'digital_den_recently_viewed';
const MAX_ITEMS = 10;

interface RecentlyViewedItem {
  id: string;
  viewedAt: number;
}

export const useRecentlyViewed = () => {
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const items: RecentlyViewedItem[] = JSON.parse(stored);
        // Sort by most recent and extract IDs
        const sortedIds = items
          .sort((a, b) => b.viewedAt - a.viewedAt)
          .map(item => item.id);
        setRecentlyViewedIds(sortedIds);
      }
    } catch (error) {
      console.error('Error loading recently viewed:', error);
    }
  }, []);

  const addToRecentlyViewed = useCallback((productId: string) => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      let items: RecentlyViewedItem[] = stored ? JSON.parse(stored) : [];

      // Remove existing entry for this product
      items = items.filter(item => item.id !== productId);

      // Add to front
      items.unshift({
        id: productId,
        viewedAt: Date.now(),
      });

      // Limit to MAX_ITEMS
      items = items.slice(0, MAX_ITEMS);

      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setRecentlyViewedIds(items.map(item => item.id));
    } catch (error) {
      console.error('Error saving recently viewed:', error);
    }
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setRecentlyViewedIds([]);
    } catch (error) {
      console.error('Error clearing recently viewed:', error);
    }
  }, []);

  return {
    recentlyViewedIds,
    addToRecentlyViewed,
    clearRecentlyViewed,
  };
};
