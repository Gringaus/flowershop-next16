'use client';

import { useState, useCallback, useEffect } from 'react';
import { DEBOUNCE_DELAY } from '@/lib/constants';

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

export function SearchBar({ onSearch, placeholder = 'Поиск товаров...' }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length > 0) {
        setIsLoading(true);
        onSearch(query);
        setIsLoading(false);
      } else {
        onSearch('');
      }
    }, DEBOUNCE_DELAY);

    return () => clearTimeout(timer);
  }, [query, onSearch]);

  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="input w-full pr-10"
        disabled={isLoading}
      />
      {query && (
        <button
          onClick={() => setQuery('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink"
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
      {isLoading && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-ink/50">
          ⟳
        </div>
      )}
    </div>
  );
}
