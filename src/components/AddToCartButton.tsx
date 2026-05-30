'use client';

import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { Toast } from './Toast';

type Props = {
  product: { id: number; name: string; price: number; imageUrl: string };
  className?: string;
  label?: string;
};

export default function AddToCartButton({ product, className, label = 'В корзину' }: Props) {
  const { add } = useCart();
  const [showToast, setShowToast] = useState(false);

  const handle = () => {
    add({
      id: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
    });
    setShowToast(true);
  };

  return (
    <>
      <button onClick={handle} className={className ?? 'btn-terra w-full'}>
        {label}
      </button>

      {showToast && (
        <Toast
          message="✓ Товар добавлен в корзину"
          type="success"
          onClose={() => setShowToast(false)}
        />
      )}
    </>
  );
}
