'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';

interface WishlistItem {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
}

interface WishlistContextType {
  items: WishlistItem[];
  count: number;
  add: (item: WishlistItem) => void;
  remove: (id: number) => void;
  has: (id: number) => boolean;
  clear: () => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const WISHLIST_KEY = 'flower-wishlist-v1';

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [mounted, setMounted] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_KEY);
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch (err) {
      console.error('Failed to load wishlist:', err);
    }
    setMounted(true);
  }, []);

  // Save to localStorage when items change
  useEffect(() => {
    if (mounted) {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
    }
  }, [items, mounted]);

  const add = useCallback((item: WishlistItem) => {
    setItems((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      if (exists) return prev;
      return [...prev, item];
    });
  }, []);

  const remove = useCallback((id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const has = useCallback((id: number) => {
    return items.some((i) => i.id === id);
  }, [items]);

  const clear = useCallback(() => {
    setItems([]);
  }, []);

  return (
    <WishlistContext.Provider
      value={{
        items,
        count: items.length,
        add,
        remove,
        has,
        clear,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return context;
}
