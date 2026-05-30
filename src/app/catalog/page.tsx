'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import ProductCard from '@/components/ProductCard';
import { SearchBar } from '@/components/SearchBar';
import type { Product, Category } from '@/types';

export default function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string }>;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('');
  const [sort, setSort] = useState('name_asc');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    const loadCategories = async () => {
      const res = await fetch('/api/products?categoryId=0');
      const data = await res.json();
      // Получить все уникальные категории из товаров
      const cats = new Map<number, Category>();
      if (data.data) {
        data.data.forEach((p: Product) => {
          if (p.category && !cats.has(p.category.id)) {
            cats.set(p.category.id, p.category);
          }
        });
      }
      setCategories(Array.from(cats.values()));
    };
    loadCategories();
  }, []);

  const loadProducts = async () => {
    setIsLoading(true);
    const params = new URLSearchParams();
    if (activeCategory) params.append('categoryId', activeCategory);
    params.append('sort', sort);
    if (minPrice) params.append('minPrice', minPrice);
    if (maxPrice) params.append('maxPrice', maxPrice);

    const res = await fetch(`/api/products?${params}`);
    const data = await res.json();
    setProducts(data.data || []);
    setIsLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, [activeCategory, sort, minPrice, maxPrice]);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-12">
        <h1 className="font-display text-4xl font-semibold text-moss">Каталог</h1>
        <p className="mt-2 text-ink/60">Выберите букет или композицию.</p>

        {/* Поиск */}
        <div className="mt-6 max-w-md">
          <SearchBar
            onSearch={(q) => {
              if (q) {
                const searchParams = new URLSearchParams();
                searchParams.append('q', q);
                if (activeCategory) searchParams.append('categoryId', activeCategory);
                searchParams.append('sort', sort);
                fetch(`/api/products?${searchParams}`)
                  .then((res) => res.json())
                  .then((data) => setProducts(data.data || []))
                  .catch(() => setProducts([]));
              } else {
                loadProducts();
              }
            }}
          />
        </div>

        {/* Фильтры */}
        <div className="mt-8 space-y-4">
          {/* Категории */}
          <div>
            <p className="mb-2 text-xs font-medium text-ink/50">КАТЕГОРИИ</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveCategory('')}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  !activeCategory
                    ? 'bg-moss text-paper'
                    : 'border border-moss/20 bg-paper text-moss hover:bg-moss/5'
                }`}
              >
                Все
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCategory(String(c.id))}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    activeCategory === String(c.id)
                      ? 'bg-moss text-paper'
                      : 'border border-moss/20 bg-paper text-moss hover:bg-moss/5'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Цена и сортировка */}
          <div className="flex flex-wrap gap-4">
            <div>
              <label className="text-xs font-medium text-ink/50">Мин. цена</label>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                className="input mt-1 w-20"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink/50">Макс. цена</label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="10000"
                className="input mt-1 w-20"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink/50">Сортировка</label>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="input mt-1">
                <option value="name_asc">По названию (А-Я)</option>
                <option value="name_desc">По названию (Я-А)</option>
                <option value="price_asc">По цене (дешевле)</option>
                <option value="price_desc">По цене (дороже)</option>
                <option value="newest">Новинки</option>
              </select>
            </div>
          </div>
        </div>

        {/* Товары */}
        {isLoading ? (
          <div className="mt-16 text-center text-ink/50">⏳ Загрузка...</div>
        ) : products.length === 0 ? (
          <p className="mt-16 text-center text-ink/50">В этой категории пока нет товаров.</p>
        ) : (
          <>
            <p className="mt-6 text-sm text-ink/60">Найдено товаров: {products.length}</p>
            <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
