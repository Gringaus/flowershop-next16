'use client';

import { useState } from 'react';
import { useToast } from '@/components/Toast';

export default function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { show } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) throw new Error('Failed to subscribe');
      const data = await res.json();

      if (data.success) {
        show('Спасибо за подписку! 💌', 'success');
        setEmail('');
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      show(
        err instanceof Error ? err.message : 'Ошибка подписки',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-gradient-to-r from-moss to-moss-dark py-12 text-paper md:py-16">
      <div className="mx-auto max-w-2xl px-5 text-center">
        <h2 className="font-display text-2xl font-bold md:text-3xl">
          💌 Подпишитесь на наши новости
        </h2>
        <p className="mt-3 text-paper/90">
          Получайте скидки, новые композиции и советы по уходу за цветами
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row sm:gap-2">
          <input
            type="email"
            placeholder="Ваш email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 rounded-full border border-paper/30 bg-paper/10 px-6 py-3 text-ink placeholder-paper/50 outline-none transition focus:border-paper focus:bg-paper/20"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-terra px-8 py-3 font-semibold text-paper transition hover:bg-terra-dark disabled:opacity-50"
          >
            {loading ? '⏳ Подписка...' : '✓ Подписаться'}
          </button>
        </form>

        <p className="mt-4 text-xs text-paper/70">
          Мы не будем отправлять спам. Отписаться можно в любой момент.
        </p>
      </div>
    </section>
  );
}
