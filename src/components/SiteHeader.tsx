'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

export default function SiteHeader() {
  const { count } = useCart();
  const { count: wishlistCount } = useWishlist();

  return (
    <header className="sticky top-0 z-40 border-b border-ink/8 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <span className="font-display text-2xl font-semibold tracking-tight text-moss">
            Флёр
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-ink/70 md:flex">
          <Link href="/" className="transition hover:text-moss">Главная</Link>
          <Link href="/catalog" className="transition hover:text-moss">Каталог</Link>
          <Link href="/#delivery" className="transition hover:text-moss">Доставка</Link>
          <Link href="/admin" className="transition hover:text-moss">Управление</Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/wishlist"
            className="relative flex items-center justify-center rounded-full p-2 transition hover:bg-paper/50"
            title="Wishlist"
          >
            <span className="text-2xl">❤️</span>
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-terra text-xs font-semibold text-paper">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="relative flex items-center gap-2 rounded-full bg-moss px-4 py-2 text-sm font-semibold text-paper transition hover:bg-moss-dark"
          >
            <span>Корзина</span>
            {count > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-terra px-1.5 text-xs">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
