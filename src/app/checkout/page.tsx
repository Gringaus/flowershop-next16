'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';

export default function CheckoutPage() {
  const { items, total, clear } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    address: '',
    deliveryDate: '',
    comment: '',
    paymentMethod: 'cash' as 'cash' | 'card',
  });

  const upd = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    setError('');
    if (!form.customerName.trim() || !form.phone.trim()) {
      setError('Укажите имя и телефон.');
      return;
    }
    if (items.length === 0) {
      setError('Корзина пуста.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: form.customerName,
          phone: form.phone,
          address: form.address,
          deliveryDate: form.deliveryDate,
          comment: form.comment,
          items: items.map((i) => ({ productId: i.id, qty: i.qty })),
        }),
      });
      if (!res.ok) throw new Error('Ошибка сервера');
      const response = await res.json();
      if (!response.success) throw new Error(response.error);

      const orderId = response.data.id;
      clear();

      if (form.paymentMethod === 'card') {
        const paymentRes = await fetch('/api/payments/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId }),
        });
        if (!paymentRes.ok) throw new Error('Ошибка платежа');
        const paymentData = await paymentRes.json();
        if (!paymentData.success) throw new Error(paymentData.error);
        window.location.href = paymentData.data.payment.confirmationUrl;
      } else {
        router.push(`/order-success?id=${orderId}`);
      }
    } catch (e) {
      setError('Не удалось оформить заказ. Попробуйте ещё раз.');
      setLoading(false);
    }
  };

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 py-12">
        <h1 className="font-display text-4xl font-semibold text-moss">Оформление</h1>

        {items.length === 0 ? (
          <div className="mt-12 text-center">
            <p className="text-ink/60">Корзина пуста.</p>
            <Link href="/catalog" className="btn-primary mt-6">В каталог</Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 md:grid-cols-[1fr_320px]">
            <div className="card space-y-4 p-6">
              <div>
                <label className="label">Имя получателя *</label>
                <input
                  className="input"
                  value={form.customerName}
                  onChange={(e) => upd('customerName', e.target.value)}
                  placeholder="Например, Анна"
                />
              </div>
              <div>
                <label className="label">Телефон *</label>
                <input
                  className="input"
                  value={form.phone}
                  onChange={(e) => upd('phone', e.target.value)}
                  placeholder="+7 ___ ___-__-__"
                />
              </div>
              <div>
                <label className="label">Адрес доставки</label>
                <input
                  className="input"
                  value={form.address}
                  onChange={(e) => upd('address', e.target.value)}
                  placeholder="Город, улица, дом, квартира"
                />
              </div>
              <div>
                <label className="label">Желаемая дата доставки</label>
                <input
                  type="date"
                  className="input"
                  value={form.deliveryDate}
                  onChange={(e) => upd('deliveryDate', e.target.value)}
                />
              </div>
              <div>
                <label className="label">Комментарий</label>
                <textarea
                  className="input min-h-20"
                  value={form.comment}
                  onChange={(e) => upd('comment', e.target.value)}
                  placeholder="Пожелания к букету, время доставки..."
                />
              </div>

              <div>
                <label className="label">Способ оплаты</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 rounded-lg border border-ink/10 p-3 cursor-pointer hover:bg-paper/50">
                    <input
                      type="radio"
                      name="payment"
                      value="cash"
                      checked={form.paymentMethod === 'cash'}
                      onChange={(e) => upd('paymentMethod', e.target.value)}
                    />
                    <span className="text-sm font-medium">💵 Наличные при доставке</span>
                  </label>
                  <label className="flex items-center gap-3 rounded-lg border border-ink/10 p-3 cursor-pointer hover:bg-paper/50">
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      checked={form.paymentMethod === 'card'}
                      onChange={(e) => upd('paymentMethod', e.target.value)}
                    />
                    <span className="text-sm font-medium">💳 Оплата картой онлайн</span>
                  </label>
                </div>
              </div>

              {error && <p className="text-sm text-terra-dark">{error}</p>}
            </div>

            <aside className="card h-fit p-6">
              <h2 className="font-display text-xl text-moss">Ваш заказ</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {items.map((i) => (
                  <li key={i.id} className="flex justify-between text-ink/70">
                    <span>{i.name} × {i.qty}</span>
                    <span>{formatPrice(i.price * i.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between border-t border-ink/10 pt-4 text-lg font-bold text-moss">
                <span>Итого</span>
                <span>{formatPrice(total)}</span>
              </div>
              <button onClick={submit} disabled={loading} className="btn-primary mt-6 w-full">
                {loading ? 'Отправка...' : 'Подтвердить заказ'}
              </button>
              <p className="mt-3 text-center text-xs text-ink/50">
                Мы перезвоним для подтверждения
              </p>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
