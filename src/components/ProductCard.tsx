'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatPrice } from '@/lib/utils';
import { QuantityPicker } from './QuantityPicker';
import { Toast } from './Toast';
import WishlistButton from './WishlistButton';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: Product & { category?: { name: string } };
}

export default function ProductCard({ product }: ProductCardProps) {
  const [showToast, setShowToast] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const { add } = useCart();
  const out = product.stock <= 0;

  const handleAddToCart = () => {
    add(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
      },
      quantity
    );
    setShowToast(true);
    setQuantity(1);
  };

  return (
    <>
      <div className="card group overflow-hidden">
        <Link href={`/product/${product.id}`} className="block">
          <div className="relative aspect-[4/5] overflow-hidden bg-sage/15">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
            {product.category && (
              <span className="absolute left-3 top-3 badge bg-paper/90 text-moss">
                {product.category.name}
              </span>
            )}
            {out && (
              <span className="absolute right-3 top-3 badge bg-ink/80 text-paper">
                Нет в наличии
              </span>
            )}
            {!out && (
              <div className="absolute right-3 top-3 z-10">
                <WishlistButton product={product} variant="icon" size="sm" />
              </div>
            )}
          </div>
        </Link>
        <div className="p-4">
          <Link href={`/product/${product.id}`}>
            <h3 className="font-display text-lg font-medium text-ink transition group-hover:text-moss">
              {product.name}
            </h3>
          </Link>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-lg font-bold text-moss">{formatPrice(product.price)}</span>
            {product.stock > 0 && product.stock <= 3 && (
              <span className="text-xs text-terra-dark font-medium">
                Осталось {product.stock}
              </span>
            )}
          </div>
          <div className="mt-3 space-y-2">
            {out ? (
              <button disabled className="btn-ghost w-full">
                Нет в наличии
              </button>
            ) : (
              <>
                <QuantityPicker
                  min={1}
                  max={Math.min(10, product.stock)}
                  onQuantityChange={setQuantity}
                />
                <button onClick={handleAddToCart} className="btn-primary w-full">
                  Добавить в корзину
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {showToast && (
        <Toast
          message={`✓ ${quantity} ${quantity === 1 ? 'букет' : 'букета'} добавлено в корзину`}
          type="success"
          onClose={() => setShowToast(false)}
        />
      )}
    </>
  );
}
