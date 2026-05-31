'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProductCard from './ProductCard';
import type { Product } from '@/types';

interface FeaturedCarouselProps {
  products: Product[];
}

export default function FeaturedCarousel({ products }: FeaturedCarouselProps) {
  const [current, setCurrent] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(3);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setItemsPerView(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerView(2);
      } else {
        setItemsPerView(3);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxScroll = Math.max(0, products.length - itemsPerView);

  const next = () => {
    setCurrent((prev) => Math.min(prev + 1, maxScroll));
  };

  const prev = () => {
    setCurrent((prev) => Math.max(prev - 1, 0));
  };

  if (products.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-semibold text-moss">
          ⭐ Популярные букеты
        </h2>
        <Link href="/catalog" className="text-sm text-terra hover:text-terra-dark">
          Смотреть все →
        </Link>
      </div>

      <div className="relative">
        {/* Carousel */}
        <div className="overflow-hidden">
          <div
            className="flex gap-4 transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${current * (100 / itemsPerView)}%)`,
            }}
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="flex-shrink-0"
                style={{ width: `${100 / itemsPerView}%` }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>

        {/* Navigation buttons */}
        {maxScroll > 0 && (
          <>
            <button
              onClick={prev}
              disabled={current === 0}
              className="absolute -left-5 top-1/2 -translate-y-1/2 rounded-full bg-moss p-3 text-paper transition hover:bg-moss-dark disabled:opacity-30 md:-left-6 md:p-4"
              aria-label="Previous"
            >
              ←
            </button>
            <button
              onClick={next}
              disabled={current === maxScroll}
              className="absolute -right-5 top-1/2 -translate-y-1/2 rounded-full bg-moss p-3 text-paper transition hover:bg-moss-dark disabled:opacity-30 md:-right-6 md:p-4"
              aria-label="Next"
            >
              →
            </button>
          </>
        )}

        {/* Indicators */}
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: maxScroll + 1 }).map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all ${
                i === current ? 'w-8 bg-moss' : 'w-2 bg-moss/30'
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
