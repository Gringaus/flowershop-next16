'use client';

import { useEffect, useState } from 'react';
import RatingStars from './RatingStars';

interface Review {
  id: number;
  rating: number;
  title: string;
  text: string;
  customerName: string;
  helpful: number;
  createdAt: string;
}

interface ReviewStats {
  average: number;
  total: number;
  distribution: Record<number, number>;
}

interface ProductReviewsProps {
  productId: number;
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState<'newest' | 'highest' | 'helpful'>('newest');

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch(`/api/reviews?productId=${productId}&approved=true`);
        if (!res.ok) throw new Error('Failed to fetch reviews');
        const data = await res.json();
        setReviews(data.data.reviews);
        setStats(data.data.stats);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load reviews');
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [productId]);

  if (loading) {
    return <div className="text-center text-ink/60">⏳ Загрузка отзывов...</div>;
  }

  if (!stats) {
    return null;
  }

  const sortedReviews = [...reviews].sort((a, b) => {
    if (sort === 'highest') return b.rating - a.rating;
    if (sort === 'helpful') return b.helpful - a.helpful;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="space-y-8">
      {/* Rating Summary */}
      <div className="rounded-xl border border-ink/10 bg-paper p-6 md:p-8">
        <h3 className="font-display text-2xl font-semibold text-moss">Оценки покупателей</h3>

        <div className="mt-6 grid gap-8 md:grid-cols-2">
          {/* Average rating */}
          <div>
            <div className="flex items-end gap-4">
              <div>
                <p className="text-5xl font-bold text-terra">{stats.average}</p>
                <p className="text-sm text-ink/60">из 5</p>
              </div>
              <div className="mb-2">
                <RatingStars rating={Math.round(stats.average as unknown as number)} size="lg" />
              </div>
            </div>
            <p className="mt-2 text-sm text-ink/70">
              {stats.total} отзывов всего
            </p>
          </div>

          {/* Rating distribution */}
          <div className="space-y-3">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = stats.distribution[rating] || 0;
              const percentage =
                stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;

              return (
                <div key={rating} className="flex items-center gap-3">
                  <span className="w-16 text-right text-sm font-medium">{rating}⭐</span>
                  <div className="h-2 flex-1 bg-ink/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-terra transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-12 text-right text-sm text-ink/60">{percentage}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reviews list */}
      {reviews.length > 0 && (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <h3 className="font-display text-xl font-semibold text-moss">Все отзывы</h3>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as any)}
              className="rounded-lg border border-ink/10 bg-paper px-3 py-2 text-sm"
            >
              <option value="newest">Новые сверху</option>
              <option value="highest">Сначала высокие оценки</option>
              <option value="helpful">Полезные сверху</option>
            </select>
          </div>

          <div className="space-y-4">
            {sortedReviews.map((review) => {
              const date = new Date(review.createdAt);
              const formattedDate = date.toLocaleDateString('ru-RU');

              return (
                <div
                  key={review.id}
                  className="rounded-lg border border-ink/10 bg-paper p-4 md:p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <RatingStars rating={review.rating} />
                        <span className="font-semibold text-moss">{review.title}</span>
                      </div>
                      <p className="mt-2 text-sm text-ink/80">{review.text}</p>
                      <div className="mt-4 flex gap-4 text-xs text-ink/60">
                        <span>{review.customerName}</span>
                        <span>•</span>
                        <span>{formattedDate}</span>
                      </div>
                    </div>
                  </div>

                  {review.helpful > 0 && (
                    <div className="mt-4 text-xs text-ink/60">
                      👍 {review.helpful} человек нашли это полезным
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {reviews.length === 0 && (
        <div className="text-center py-8 text-ink/60">
          Отзывов ещё нет. Будьте первым! 💬
        </div>
      )}

      {error && (
        <div className="text-center text-terra-dark">{error}</div>
      )}
    </div>
  );
}
