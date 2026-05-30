'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { formatPrice, formatDate } from '@/lib/utils';
import { logger } from '@/lib/logger';
import { ORDER_STATUS_LABELS, ORDER_STATUS_ICONS } from '@/lib/constants';
import type { Order, OrderStatus } from '@/types';

export default function OrdersManager({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [busy, setBusy] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const changeStatus = useCallback(async (id: number, status: OrderStatus) => {
    setBusy(id);
    setError(null);
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Ошибка при обновлении заказа');
      }
      logger.info(`Order #${id} status changed to ${status}`);
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Неизвестная ошибка';
      logger.error(`Failed to update order #${id}`, err);
      setError(msg);
    } finally {
      setBusy(null);
    }
  }, [router]);

  const toggleExpanded = useCallback((id: number) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const statuses: OrderStatus[] = ['new', 'confirmed', 'assembling', 'delivering', 'done', 'cancelled'];
  const shown = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  const getStatusColor = (status: OrderStatus) => {
    const colors: Record<OrderStatus, string> = {
      new: 'bg-blue-100 text-blue-800',
      confirmed: 'bg-purple-100 text-purple-800',
      assembling: 'bg-orange-100 text-orange-800',
      delivering: 'bg-indigo-100 text-indigo-800',
      done: 'bg-green-100 text-green-800',
      cancelled: 'bg-gray-100 text-gray-800',
    };
    return colors[status];
  };

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold text-moss">Онлайн-заказы</h1>
        <p className="mt-1 text-ink/60">Обработка заказов с сайта.</p>
      </header>

      {error && (
        <div className="card mb-4 bg-terra/10 p-4 text-terra">
          {error}
          <button onClick={() => setError(null)} className="float-right text-terra/50 hover:text-terra">✕</button>
        </div>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium ${
            filter === 'all' ? 'bg-moss text-paper' : 'border border-moss/20 bg-paper text-moss'
          }`}
        >
          Все ({orders.length})
        </button>
        {statuses.map((s) => {
          const n = orders.filter((o) => o.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                filter === s ? 'bg-moss text-paper' : 'border border-moss/20 bg-paper text-moss'
              }`}
            >
              {ORDER_STATUS_ICONS[s]} {ORDER_STATUS_LABELS[s]} ({n})
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="py-12 text-center text-ink/50">Заказов не найдено.</p>
      ) : (
        <div className="space-y-3">
          {shown.map((o) => {
            const isOpen = expanded.has(o.id);
            return (
              <div key={o.id} className={`card p-5 ${busy === o.id ? 'opacity-50' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button
                    onClick={() => toggleExpanded(o.id)}
                    className="flex-1 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-semibold text-ink">
                        Заказ #{o.id}
                      </span>
                      <span className={`badge ${getStatusColor(o.status as OrderStatus)}`}>
                        {ORDER_STATUS_ICONS[o.status as OrderStatus]} {ORDER_STATUS_LABELS[o.status as OrderStatus]}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-ink/70">
                      {o.customerName} · {o.phone}
                    </p>
                    <p className="text-xs text-ink/40">{formatDate(new Date(o.createdAt))}</p>
                  </button>
                  <div className="text-right">
                    <p className="font-display text-xl font-semibold text-moss">
                      {formatPrice(o.total)}
                    </p>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-4 border-t border-ink/10 pt-4">
                    {o.address && (
                      <p className="mb-2 text-sm">
                        <span className="font-medium">Адрес:</span> {o.address}
                      </p>
                    )}
                    {o.deliveryDate && (
                      <p className="mb-2 text-sm">
                        <span className="font-medium">Дата доставки:</span> {o.deliveryDate}
                      </p>
                    )}
                    {o.comment && (
                      <p className="mb-3 text-sm">
                        <span className="font-medium">Комментарий:</span> {o.comment}
                      </p>
                    )}
                    {o.items && o.items.length > 0 && (
                      <div className="mb-4">
                        <p className="mb-2 font-medium text-sm">Товары:</p>
                        <ul className="space-y-1 text-sm">
                          {o.items.map((item) => (
                            <li key={item.id} className="text-ink/70">
                              {item.productName} x{item.qty} = {formatPrice(item.price * item.qty)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {statuses.map((s) => (
                        <button
                          key={s}
                          onClick={() => changeStatus(o.id, s)}
                          disabled={o.status === s || busy === o.id}
                          className={`px-3 py-1 text-xs rounded font-medium ${
                            o.status === s
                              ? 'bg-moss/10 text-moss cursor-default'
                              : 'bg-moss text-white hover:bg-moss/90'
                          }`}
                        >
                          {ORDER_STATUS_ICONS[s]} {ORDER_STATUS_LABELS[s]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}