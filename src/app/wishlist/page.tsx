'use client';

import Link from 'next/link';
import { useWishlist } from '@/context/WishlistContext';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import WishlistButton from '@/components/WishlistButton';
import { formatPrice } from '@/lib/utils';

export default function WishlistPage() {
  const { items, count, clear } = useWishlist();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="font-display text-4xl font-semibold text-moss">❤️ Мои избранные</h1>

        {items.length === 0 ? (
          <div className="mt-12 text-center">
            <p className="text-2xl">🤍</p>
            <p className="mt-4 text-lg text-ink/70">Ваше избранное пусто</p>
            <p className="mt-2 text-sm text-ink/60">
              Нажимайте на сердечко чтобы сохранять понравившиеся букеты
            </p>
            <Link href="/catalog" className="btn-primary mt-6 inline-block">
              Смотреть каталог
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-8 flex items-center justify-between">
              <p className="text-sm text-ink/70">
                {count} {count === 1 ? 'букет' : count < 5 ? 'букета' : 'букетов'}
              </p>
              <button
                onClick={clear}
                className="text-sm text-terra hover:text-terra-dark transition"
              >
                Очистить избранное
              </button>
            </div>

            <div className="mt-8 grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.id}`}
                  className="group card overflow-hidden rounded-xl2 shadow-soft transition hover:shadow-lift"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />

                    {/* Wishlist Button */}
                    <div className="absolute top-3 right-3 z-10">
                      <WishlistButton product={{ id: item.id, name: item.name, price: item.price, imageUrl: item.imageUrl } as any} variant="icon" />
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-semibold text-ink line-clamp-2">{item.name}</h3>
                    <p className="mt-2 font-display text-lg font-semibold text-moss">
                      {formatPrice(item.price)}
                    </p>
                    <button className="mt-3 w-full rounded-lg bg-moss py-2 text-sm font-medium text-paper transition hover:bg-moss-dark">
                      В корзину
                    </button>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
