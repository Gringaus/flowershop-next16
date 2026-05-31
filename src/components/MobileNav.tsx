'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

export default function MobileNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t border-ink/10 bg-cream/95 backdrop-blur-sm md:hidden">
      <div className="flex items-center justify-around px-4 py-3">
        <Link href="/" className="flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-center text-xs transition hover:bg-paper">
          <span className="text-xl">🏠</span>
          <span>Главная</span>
        </Link>

        <Link href="/catalog" className="flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-center text-xs transition hover:bg-paper">
          <span className="text-xl">🌿</span>
          <span>Каталог</span>
        </Link>

        <Link href="/wishlist" className="relative flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-center text-xs transition hover:bg-paper">
          <span className="text-xl">❤️</span>
          <span>Избранное</span>
          <WishlistBadge />
        </Link>

        <Link href="/cart" className="relative flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-center text-xs transition hover:bg-paper">
          <span className="text-xl">🛒</span>
          <span>Корзина</span>
          <CartBadge />
        </Link>

        <Link href="/admin" className="flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-center text-xs transition hover:bg-paper">
          <span className="text-xl">⚙️</span>
          <span>Управ.</span>
        </Link>
      </div>
    </nav>
  );
}

function CartBadge() {
  const { count } = useCart();
  if (count === 0) return null;
  return (
    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-terra text-xs font-semibold text-paper">
      {count}
    </span>
  );
}

function WishlistBadge() {
  const { count } = useWishlist();
  if (count === 0) return null;
  return (
    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-moss text-xs font-semibold text-paper">
      {count}
    </span>
  );
}
