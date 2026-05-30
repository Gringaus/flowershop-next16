'use client';

import { useState } from 'react';
import { useCart } from '@/context/CartContext';

type Props = {
  product: { id: number; name: string; price: number; imageUrl: string };
  className?: string;
  label?: string;
};

export default function AddToCartButton({ product, className, label = 'В корзину' }: Props) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  const handle = () => {
    add(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <button onClick={handle} className={className ?? 'btn-terra w-full'}>
      {added ? '✓ Добавлено' : label}
    </button>
  );
}
