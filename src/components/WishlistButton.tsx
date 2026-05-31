'use client';

import { useWishlist } from '@/context/WishlistContext';
import { useToast } from './Toast';
import type { Product } from '@/types';

interface WishlistButtonProps {
  product: Product;
  variant?: 'icon' | 'button';
  size?: 'sm' | 'md';
}

export default function WishlistButton({
  product,
  variant = 'icon',
  size = 'md',
}: WishlistButtonProps) {
  const { has, add, remove } = useWishlist();
  const { show } = useToast();
  const isFavorite = has(product.id);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isFavorite) {
      remove(product.id);
      show('Убрано из избранного', 'info');
    } else {
      add({
        id: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
      });
      show('Добавлено в избранное ❤️', 'success');
    }
  };

  if (variant === 'icon') {
    return (
      <button
        onClick={handleClick}
        className="transition hover:scale-110"
        title={isFavorite ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <span className={`text-${size === 'sm' ? 'lg' : 'xl'}`}>
          {isFavorite ? '❤️' : '🤍'}
        </span>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={`rounded-lg border transition ${
        isFavorite
          ? 'border-terra bg-terra/10 text-terra hover:bg-terra/20'
          : 'border-ink/10 bg-paper hover:bg-paper/70'
      } ${size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-4 py-2'}`}
    >
      {isFavorite ? '❤️ В избранном' : '🤍 В избранное'}
    </button>
  );
}
