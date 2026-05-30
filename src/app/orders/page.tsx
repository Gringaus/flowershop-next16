'use client';

import { useState } from 'react';
import { formatPrice, formatDate } from '@/lib/utils';
import { SearchBar } from '@/components/SearchBar';
import { ORDER_STATUS_LABELS, ORDER_STATUS_ICONS } from '@/lib/constants';
import type { Order } from '@/types';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (query: string) => {
    if (!query) {
      setOrders([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const isPhone = /^\d+/.test(query.replace(/\D/g, ''));
      const params = isPhone ? `phone=${query}` : `email=${query}`;

      const res = await fetch(`/api/orders/track?${params}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Ошибка при поиске заказов');
      }

      setOrders(data.data || []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Неизвестная ошибка';
      setError(msg);
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      new: 'bg-blue-100 text-blue-800',
      confirmed: 'bg-purple-100 text-purple-800',
      assembling: 'bg-orange-100 text-orange-800',
      delivering: 'bg-indigo-100 text-indigo-800',
      done: 'bg-green-100 text-green-800',
      cancelled: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto max-w-2xl px-5 py-10">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-semibold text-moss">Отслеживание заказа</h1>
          <p className="mt-2 text-ink/60">Введите номер телефона, чтобы найти свои заказы</p>
        </div>

        <div className="card mb-6 p-6">
          <SearchBar
            onSearch={handleSearch}
            placeholder="Введите номер телефона (напр: +79991234567 или 9991234567)"
          />
        </div>

        {error && (
          <div className="card mb-6 bg-terra/10 p-4 text-terra">
            {error}
          </div>
        )}

        {hasSearched && !isLoading && orders.length === 0 && !error && (
          <div className="card p-8 text-center">
            <p className="text-ink/60">
              😔 Заказов не найдено. Проверьте номер телефона и попробуйте ещё раз.
            </p>
          </div>
        )}

        {orders.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm text-ink/60">Найдено заказов: {orders.length}</p>

            {orders.map((order) => (
              <div key={order.id} className="card p-5">
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-ink">
                      Заказ #{order.id}
                    </h2>
                    <p className="mt-1 text-sm text-ink/60">
                      {formatDate(new Date(order.createdAt))}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`badge ${getStatusColor(order.status)}`}>
                      {ORDER_STATUS_ICONS[order.status as keyof typeof ORDER_STATUS_ICONS]}{' '}
                      {ORDER_STATUS_LABELS[order.status as keyof typeof ORDER_STATUS_LABELS]}
                    </span>
                    <p className="mt-2 font-display text-xl font-semibold text-moss">
                      {formatPrice(order.total)}
                    </p>
                  </div>
                </div>

                {order.items && order.items.length > 0 && (
                  <div className="mb-4 border-t border-ink/10 pt-4">
                    <p className="mb-2 font-medium text-sm">Товары:</p>
                    <ul className="space-y-1 text-sm">
                      {order.items.map((item) => (
                        <li key={item.id} className="flex justify-between text-ink/70">
                          <span>{item.productName} × {item.qty}</span>
                          <span>{formatPrice(item.price * item.qty)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {order.address && (
                  <p className="text-sm text-ink/70">
                    <span className="font-medium">Адрес доставки:</span> {order.address}
                  </p>
                )}

                {order.deliveryDate && (
                  <p className="text-sm text-ink/70">
                    <span className="font-medium">Дата доставки:</span> {order.deliveryDate}
                  </p>
                )}

                {order.comment && (
                  <p className="mt-2 text-sm text-ink/70">
                    <span className="font-medium">Комментарий:</span> {order.comment}
                  </p>
                )}

                <div className="mt-4 border-t border-ink/10 pt-4">
                  <p className="text-xs text-ink/50">
                    ℹ️ Статус вашего заказа обновляется автоматически. Мы свяжемся с вами по телефону
                    в случае вопросов.
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {!hasSearched && orders.length === 0 && !isLoading && (
          <div className="card p-8 text-center">
            <p className="text-xl text-ink/60">🔍</p>
            <p className="mt-2 text-ink/60">Введите номер телефона выше, чтобы найти свои заказы</p>
          </div>
        )}
      </div>
    </div>
  );
}
