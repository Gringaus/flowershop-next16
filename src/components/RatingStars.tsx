'use client';

interface RatingStarsProps {
  rating: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
}

export default function RatingStars({
  rating,
  interactive = false,
  onRate,
  size = 'md',
}: RatingStarsProps) {
  const sizes = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  return (
    <div className={`flex gap-1 ${sizes[size]}`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const starRating = i + 1;
        const isFilled = starRating <= rating;

        return (
          <button
            key={i}
            onClick={() => interactive && onRate?.(starRating)}
            disabled={!interactive}
            className={`transition ${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
          >
            {isFilled ? '⭐' : '☆'}
          </button>
        );
      })}
    </div>
  );
}
