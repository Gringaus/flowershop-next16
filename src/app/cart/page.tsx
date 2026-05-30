'use client';

import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';

export default function CartPage() {
  const { items, total, setQty, remove } = useCart();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 py-12">
        <h1 className="font-display text-4xl font-semibold text-moss">Корзина</h1>

        {items.length === 0 ? (
          <div className="mt-12 text-center">
            <p className="text-ink/60">Пока пусто. Загляните в каталог!</p>
            <Link href="/catalog" className="btn-primary mt-6">В каталог</Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 md:grid-cols-[1fr_320px]">
            <div className="space-y-4">
              {items.map((i) => (
                <div key={i.id} className="card flex items-center gap-4 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={i.imageUrl}
                    alt={i.name}
                    className="h-20 w-20 rounded-xl object-cover"
                  />
                  <div className="flex-1">
                    <h3 className="font-display text-lg text-ink">{i.name}</h3>
                    <p className="text-sm text-ink/60">{formatPrice(i.price)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQty(i.id, i.qty - 1)}
                      className="h-8 w-8 rounded-full border border-ink/15 text-lg leading-none hover:bg-ink/5"
                    >
                      −
                    </button>
                    <span className="w-6 text-center font-semibold">{i.qty}</span>
                    <button
                      onClick={() => setQty(i.id, i.qty + 1)}
                      className="h-8 w-8 rounded-full border border-ink/15 text-lg leading-none hover:bg-ink/5"
                    >
                      +
                    </button>
                  </div>
                  <div className="w-24 text-right font-semibold text-moss">
                    {formatPrice(i.price * i.qty)}
                  </div>
                  <button
                    onClick={() => remove(i.id)}
                    className="ml-2 text-ink/40 hover:text-terra"
                    aria-label="Удалить"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <aside className="card h-fit p-6">
              <h2 className="font-display text-xl text-moss">Итого</h2>
              <div className="mt-4 flex justify-between text-sm text-ink/70">
                <span>Товары</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="mt-2 flex justify-between text-sm text-ink/70">
                <span>Доставка</span>
                <span>рассчитается при оформлении</span>
              </div>
              <div className="mt-4 flex justify-between border-t border-ink/10 pt-4 text-lg font-bold text-moss">
                <span>К оплате</span>
                <span>{formatPrice(total)}</span>
              </div>
              <Link href="/checkout" className="btn-primary mt-6 w-full">
                Оформить заказ
              </Link>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
