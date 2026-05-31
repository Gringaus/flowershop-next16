'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useToast } from './Toast';
import { formatPrice } from '@/lib/utils';

interface BundleCardProps {
  bundle: {
    id: number;
    name: string;
    description: string;
    imageUrl: string;
    price: number;
    discountPrice: number;
    products?: Array<{ id: number; name: string; price: number; imageUrl: string }>;
  };
}

export default function BundleCard({ bundle }: BundleCardProps) {
  const [loading, setLoading] = useState(false);
  const { add } = useCart();
  const { show } = useToast();

  const savings = bundle.price - bundle.discountPrice;
  const savingsPercent = Math.round((savings / bundle.price) * 100);

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      if (bundle.products) {
        bundle.products.forEach((product) => {
          add(
            {
              id: product.id,
              name: product.name,
              price: product.price,
              imageUrl: product.imageUrl,
            },
            1
          );
        });
      }
      show(`🎁 "${bundle.name}" добавлен в корзину! Скидка ${savingsPercent}% экономлено!`, 'success');
    } catch (err) {
      show('Ошибка при добавлении в корзину', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card overflow-hidden rounded-xl2 shadow-soft transition hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-sage/15">
        {bundle.imageUrl ? (
          <Image
            src={bundle.imageUrl}
            alt={bundle.name}
            fill
            className="object-cover transition-transform duration-700 hover:scale-105"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-gradient-to-br from-moss/20 to-terra/20">
            <span className="text-4xl">🎁</span>
          </div>
        )}

        {savings > 0 && (
          <div className="absolute top-3 right-3 badge bg-terra text-paper font-bold">
            Скидка {savingsPercent}%
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-display text-lg font-medium text-ink line-clamp-2">
          {bundle.name}
        </h3>

        <p className="mt-2 text-xs text-ink/60 line-clamp-2">{bundle.description}</p>

        {bundle.products && bundle.products.length > 0 && (
          <p className="mt-3 text-xs text-ink/70">
            📦 {bundle.products.length} товаров в наборе
          </p>
        )}

        <div className="mt-4 space-y-2">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-bold text-moss">
              {formatPrice(bundle.discountPrice)}
            </span>
            {savings > 0 && (
              <span className="text-sm text-ink/50 line-through">
                {formatPrice(bundle.price)}
              </span>
            )}
          </div>

          {savings > 0 && (
            <p className="text-xs text-terra font-medium">
              💚 Экономия {formatPrice(savings)}
            </p>
          )}
        </div>

        <button
          onClick={handleAddToCart}
          disabled={loading}
          className="btn-primary mt-4 w-full"
        >
          {loading ? '⏳ Добавляю...' : '✓ Добавить набор'}
        </button>
      </div>
    </div>
  );
}
