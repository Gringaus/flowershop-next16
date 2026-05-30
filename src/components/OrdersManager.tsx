'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatPrice, formatDate, ORDER_STATUSES, statusMeta } from '@/lib/utils';

type OrderItem = { id: number; productName: string; price: number; qty: number };
type Order = {
  id: number;
  customerName: string;
  phone: string;
  address: string;
  comment: string;
  deliveryDate: string;
  status: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
};

export default function OrdersManager({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<string>('all');
  const [busy, setBusy] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  const changeStatus = async (id: number, status: string) => {
    setBusy(id);
    try {
      await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  const shown = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold text-moss">Онлайн-заказы</h1>
        <p className="mt-1 text-ink/60">Обработка заказов с сайта.</p>
      </header>

      {/* Фильтр по статусу */}
      <div className="mb-5 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium ${
            filter === 'all' ? 'bg-moss text-paper' : 'border border-moss/20 bg-paper text-moss'
          }`}
        >
          Все ({orders.length})
        </button>
        {ORDER_STATUSES.map((s) => {
          const n = orders.filter((o) => o.status === s.value).length;
          return (
            <button
              key={s.value}
              onClick={() => setFilter(s.value)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                filter === s.value ? 'bg-moss text-paper' : 'border border-moss/20 bg-paper text-moss'
              }`}
            >
              {s.label} ({n})
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="py-12 text-center text-ink/50">Заказов не найдено.</p>
      ) : (
        <div className="space-y-3">
          {shown.map((o) => {
            const meta = statusMeta(o.status);
            const open = expanded === o.id;
            return (
              <div key={o.id} className={`card p-5 ${busy === o.id ? 'opacity-50' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-semibold text-ink">
                        Заказ #{o.id}
                      </span>
                      <span className={`badge ${meta.color}`}>{meta.label}</span>
                    </div>
                    <p className="mt-1 text-sm text-ink/70">
                      {o.customerName} · {o.phone}
                    </p>
                    <p className="text-xs text-ink/40">{formatDate(o.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-xl font-semibold text-moss">
                      {formatPrice(o.total)}
                    </p>
                    <button
                      onClick={() => setExpanded(open ? null : o.id)}
                      className="mt-1 text-xs text-terra hover:underline"
                    >
                      {open ? 'Свернуть' : 'Подробнее'}
                    </button>
                  </div>
                </div>

                {open && (
                  <div className="mt-4 grid gap-4 border-t border-ink/10 pt-4 md:grid-cols-2">
                    <div>
                      <p className="label">Состав заказа</p>
                      <ul className="space-y-1 text-sm">
                        {o.items.map((it) => (
                          <li key={it.id} className="flex justify-between text-ink/70">
                            <span>{it.productName} × {it.qty}</span>
                            <span>{formatPrice(it.price * it.qty)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1 text-sm text-ink/70">
                      {o.address && <p><span className="text-ink/40">Адрес:</span> {o.address}</p>}
                      {o.deliveryDate && <p><span className="text-ink/40">Дата:</span> {o.deliveryDate}</p>}
                      {o.comment && <p><span className="text-ink/40">Комментарий:</span> {o.comment}</p>}
                    </div>
                  </div>
                )}

                {/* Управление статусом */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4">
                  <span className="text-xs text-ink/40">Сменить статус:</span>
                  {ORDER_STATUSES.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => changeStatus(o.id, s.value)}
                      disabled={o.status === s.value}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        o.status === s.value
                          ? 'bg-moss text-paper'
                          : 'border border-ink/15 text-ink/60 hover:bg-ink/5'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
