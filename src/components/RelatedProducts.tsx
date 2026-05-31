'use client';

import Link from 'next/link';
import ProductCard from './ProductCard';
import type { Product } from '@/types';

interface RelatedProductsProps {
  products: Array<Product & { category?: { name: string } }>;
  title?: string;
}

export default function RelatedProducts({
  products,
  title = '🌿 Похожие товары',
}: RelatedProductsProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-2xl font-semibold text-moss">
          {title}
        </h2>
        <Link href="/catalog" className="text-sm text-terra hover:text-terra-dark">
          Смотреть все →
        </Link>
      </div>

      <div className="grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {products.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
