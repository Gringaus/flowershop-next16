'use client';

import { useState } from 'react';
import { useToast } from './Toast';
import RatingStars from './RatingStars';

interface ReviewFormProps {
  productId: number;
  orderId: number;
  onSuccess?: () => void;
}

export default function ReviewForm({ productId, orderId, onSuccess }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [loading, setLoading] = useState(false);
  const { show } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !text.trim() || !customerName.trim()) {
      show('Заполните все поля', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          orderId,
          rating,
          title,
          text,
          customerName,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to submit review');
      }

      show('Спасибо за отзыв! Он появится после модерации. 👍', 'success');
      setTitle('');
      setText('');
      setCustomerName('');
      setRating(5);
      onSuccess?.();
    } catch (err) {
      show(err instanceof Error ? err.message : 'Ошибка при отправке', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-ink/10 bg-paper p-6 md:p-8">
      <h3 className="font-display text-xl font-semibold text-moss">Напишите отзыв</h3>

      {/* Rating */}
      <div>
        <label className="label">Ваша оценка *</label>
        <div className="mt-3">
          <RatingStars rating={rating} interactive onRate={setRating} size="lg" />
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="label">Заголовок отзыва *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Например: Прекрасный букет!"
          maxLength={100}
          className="input"
          required
        />
        <p className="mt-1 text-xs text-ink/50">{title.length}/100</p>
      </div>

      {/* Review text */}
      <div>
        <label className="label">Ваш отзыв *</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Расскажите о вашем опыте. Что вам понравилось?"
          maxLength={1000}
          rows={5}
          className="input"
          required
        />
        <p className="mt-1 text-xs text-ink/50">{text.length}/1000</p>
      </div>

      {/* Name */}
      <div>
        <label className="label">Ваше имя *</label>
        <input
          type="text"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="Иван И."
          maxLength={100}
          className="input"
          required
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full"
      >
        {loading ? '⏳ Отправка...' : '✓ Отправить отзыв'}
      </button>

      <p className="text-xs text-ink/60">
        Отзыв будет опубликован после модерации. Спасибо за помощь! 💬
      </p>
    </form>
  );
}
