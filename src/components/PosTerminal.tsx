'use client';

import { useMemo, useState } from 'react';
import { formatPrice } from '@/lib/utils';

type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  imageUrl: string;
  category: { id: number; name: string };
};

type Line = { product: Product; qty: number };

type Receipt = {
  id: number;
  total: number;
  discount: number;
  paymentMethod: string;
  createdAt: string;
  items: { productName: string; price: number; qty: number }[];
};

export default function PosTerminal({
  products,
  categories,
}: {
  products: Product[];
  categories: { id: number; name: string }[];
}) {
  const [lines, setLines] = useState<Line[]>([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<number | null>(null);
  const [discount, setDiscount] = useState(0);
  const [payment, setPayment] = useState<'cash' | 'card'>('cash');
  const [cashier, setCashier] = useState('');
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [stockMap, setStockMap] = useState<Record<number, number>>(
    Object.fromEntries(products.map((p) => [p.id, p.stock]))
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(
      (p) =>
        (catFilter === null || p.category.id === catFilter) &&
        (q === '' || p.name.toLowerCase().includes(q))
    );
  }, [products, search, catFilter]);

  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const safeDiscount = Math.max(0, Math.min(subtotal, discount));
  const total = subtotal - safeDiscount;

  const addLine = (p: Product) => {
    const avail = stockMap[p.id] ?? 0;
    setLines((prev) => {
      const ex = prev.find((l) => l.product.id === p.id);
      const currentQty = ex?.qty ?? 0;
      if (currentQty + 1 > avail) return prev; // не больше остатка
      if (ex) {
        return prev.map((l) =>
          l.product.id === p.id ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [...prev, { product: p, qty: 1 }];
    });
  };

  const setQty = (id: number, qty: number) => {
    const avail = stockMap[id] ?? 0;
    setLines((prev) =>
      prev
        .map((l) =>
          l.product.id === id
            ? { ...l, qty: Math.min(avail, Math.max(0, qty)) }
            : l
        )
        .filter((l) => l.qty > 0)
    );
  };

  const reset = () => {
    setLines([]);
    setDiscount(0);
    setPayment('cash');
  };

  const checkout = async () => {
    if (lines.length === 0) return;
    setProcessing(true);
    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: lines.map((l) => ({ productId: l.product.id, qty: l.qty })),
          discount: safeDiscount,
          paymentMethod: payment,
          cashier,
        }),
      });
      if (!res.ok) throw new Error();
      const sale: Receipt = await res.json();
      // обновляем локальные остатки
      setStockMap((m) => {
        const next = { ...m };
        for (const l of lines) next[l.product.id] = (next[l.product.id] ?? 0) - l.qty;
        return next;
      });
      setReceipt(sale);
      reset();
    } catch {
      alert('Не удалось провести продажу. Попробуйте ещё раз.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      {/* Витрина товаров */}
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input
            className="input max-w-xs"
            placeholder="🔍 Поиск товара..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCatFilter(null)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                catFilter === null ? 'bg-moss text-paper' : 'bg-paper text-moss border border-moss/20'
              }`}
            >
              Все
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setCatFilter(c.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  catFilter === c.id ? 'bg-moss text-paper' : 'bg-paper text-moss border border-moss/20'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => {
            const avail = stockMap[p.id] ?? 0;
            const disabled = avail <= 0;
            return (
              <button
                key={p.id}
                disabled={disabled}
                onClick={() => addLine(p)}
                className={`card overflow-hidden text-left transition hover:shadow-lift ${
                  disabled ? 'opacity-40' : 'active:scale-95'
                }`}
              >
                <div className="aspect-square overflow-hidden bg-sage/15">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover" />
                </div>
                <div className="p-2.5">
                  <p className="line-clamp-1 text-sm font-medium text-ink">{p.name}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-sm font-bold text-moss">{formatPrice(p.price)}</span>
                    <span className="text-[11px] text-ink/40">ост. {avail}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Чек */}
      <aside className="card flex h-fit flex-col p-5 lg:sticky lg:top-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl text-moss">Текущий чек</h2>
          {lines.length > 0 && (
            <button onClick={reset} className="text-xs text-ink/40 hover:text-terra">
              Очистить
            </button>
          )}
        </div>

        <div className="mt-4 min-h-32 space-y-2">
          {lines.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink/40">
              Нажмите на товар, чтобы добавить в чек
            </p>
          ) : (
            lines.map((l) => (
              <div key={l.product.id} className="flex items-center gap-2 text-sm">
                <div className="flex-1">
                  <p className="line-clamp-1 font-medium text-ink">{l.product.name}</p>
                  <p className="text-xs text-ink/50">{formatPrice(l.product.price)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setQty(l.product.id, l.qty - 1)}
                    className="h-7 w-7 rounded-full border border-ink/15 hover:bg-ink/5"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-semibold">{l.qty}</span>
                  <button
                    onClick={() => setQty(l.product.id, l.qty + 1)}
                    className="h-7 w-7 rounded-full border border-ink/15 hover:bg-ink/5"
                  >
                    +
                  </button>
                </div>
                <span className="w-20 text-right font-semibold text-moss">
                  {formatPrice(l.product.price * l.qty)}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="mt-4 space-y-3 border-t border-ink/10 pt-4">
          <div className="flex items-center justify-between text-sm text-ink/70">
            <span>Подытог</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="text-ink/70">Скидка ₽</span>
            <input
              type="number"
              min={0}
              value={discount || ''}
              onChange={(e) => setDiscount(Number(e.target.value) || 0)}
              className="input w-24 py-1.5 text-right"
              placeholder="0"
            />
          </div>
          <div className="flex items-center justify-between text-lg font-bold text-moss">
            <span>Итого</span>
            <span>{formatPrice(total)}</span>
          </div>

          {/* Оплата */}
          <div className="grid grid-cols-2 gap-2">
            {(['cash', 'card'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setPayment(m)}
                className={`rounded-xl border py-2 text-sm font-medium transition ${
                  payment === m
                    ? 'border-moss bg-moss text-paper'
                    : 'border-ink/15 text-ink/70 hover:bg-ink/5'
                }`}
              >
                {m === 'cash' ? '💵 Наличные' : '💳 Карта'}
              </button>
            ))}
          </div>

          <input
            className="input py-2 text-sm"
            placeholder="Кассир (необязательно)"
            value={cashier}
            onChange={(e) => setCashier(e.target.value)}
          />

          <button
            onClick={checkout}
            disabled={lines.length === 0 || processing}
            className="btn-primary w-full"
          >
            {processing ? 'Проведение...' : `Оплата · ${formatPrice(total)}`}
          </button>
        </div>
      </aside>

      {/* Чек (модалка) */}
      {receipt && (
        <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
      )}
    </div>
  );
}

function ReceiptModal({ receipt, onClose }: { receipt: Receipt; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div className="w-full max-w-sm rounded-xl2 bg-paper p-6 shadow-lift">
        <div id="receipt-print" className="text-center">
          <p className="text-2xl">🌿</p>
          <h3 className="font-display text-xl font-semibold text-moss">Флёр — студия цветов</h3>
          <p className="text-xs text-ink/50">Кассовый чек #{receipt.id}</p>
          <p className="text-xs text-ink/50">
            {new Date(receipt.createdAt).toLocaleString('ru-RU')}
          </p>

          <div className="my-4 border-y border-dashed border-ink/20 py-3 text-left text-sm">
            {receipt.items.map((it, idx) => (
              <div key={idx} className="flex justify-between">
                <span>{it.productName} × {it.qty}</span>
                <span>{formatPrice(it.price * it.qty)}</span>
              </div>
            ))}
          </div>

          {receipt.discount > 0 && (
            <div className="flex justify-between text-sm text-ink/60">
              <span>Скидка</span>
              <span>−{formatPrice(receipt.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold text-moss">
            <span>ИТОГО</span>
            <span>{formatPrice(receipt.total)}</span>
          </div>
          <p className="mt-1 text-xs text-ink/50">
            Оплата: {receipt.paymentMethod === 'card' ? 'картой' : 'наличными'}
          </p>
          <p className="mt-4 text-xs text-ink/40">Спасибо за покупку! ♥</p>
        </div>

        <div className="mt-6 flex gap-2">
          <button onClick={() => window.print()} className="btn-ghost flex-1">
            🖨 Печать
          </button>
          <button onClick={onClose} className="btn-primary flex-1">
            Новая продажа
          </button>
        </div>
      </div>
    </div>
  );
}
