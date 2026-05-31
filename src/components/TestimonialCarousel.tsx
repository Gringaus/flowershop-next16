'use client';

import { useEffect, useState } from 'react';

interface Testimonial {
  name: string;
  role?: string;
  text: string;
  rating: number;
  emoji: string;
}

const testimonials: Testimonial[] = [
  {
    name: 'Мария С.',
    role: 'Клиент с 2021г',
    text: 'Заказала букет для мамы на день рождения. Доставили ровно в 11 утра, красивая упаковка, цветы свежие. Спасибо!',
    rating: 5,
    emoji: '💐',
  },
  {
    name: 'Иван П.',
    role: 'Постоянный клиент',
    text: 'Уже третий раз заказываю для невесты. Флористы просто волшебники — каждый букет неповторим.',
    rating: 5,
    emoji: '💕',
  },
  {
    name: 'Анна К.',
    role: 'Деловая женщина',
    text: 'Быстро, красиво, качественно. Именно то, что нужно для деловых подарков. Рекомендую!',
    rating: 5,
    emoji: '🌹',
  },
  {
    name: 'Дмитрий Л.',
    role: 'Молодожен',
    text: 'Сделали оформление свадебного кортежа букетами. Гости не переставали делать фотографии!',
    rating: 5,
    emoji: '💒',
  },
];

export default function TestimonialCarousel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const t = testimonials[current];

  return (
    <section className="bg-paper py-16 md:py-24">
      <div className="mx-auto max-w-3xl px-5">
        <h2 className="text-center font-display text-3xl font-semibold text-moss md:text-4xl">
          ❤️ Отзывы клиентов
        </h2>

        <div className="mt-12 rounded-2xl bg-cream p-8 md:p-12 shadow-soft">
          {/* Rating stars */}
          <div className="flex justify-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className="text-2xl md:text-3xl">
                ⭐
              </span>
            ))}
          </div>

          {/* Testimonial */}
          <div className="mt-6 space-y-4 text-center">
            <p className="text-4xl">{t.emoji}</p>
            <blockquote className="text-lg leading-relaxed text-ink md:text-xl">
              "{t.text}"
            </blockquote>
            <div>
              <p className="font-semibold text-moss">{t.name}</p>
              {t.role && <p className="text-sm text-ink/60">{t.role}</p>}
            </div>
          </div>

          {/* Indicators */}
          <div className="mt-8 flex justify-center gap-2">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-2 rounded-full transition-all ${
                  i === current ? 'w-8 bg-moss' : 'w-2 bg-moss/30'
                }`}
                aria-label={`Testimonial ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-4 text-center md:gap-8">
          <div>
            <p className="text-3xl font-bold text-terra md:text-4xl">1200+</p>
            <p className="text-sm text-ink/60 md:text-base">Happy customers</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-terra md:text-4xl">4.9★</p>
            <p className="text-sm text-ink/60 md:text-base">Average rating</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-terra md:text-4xl">2h</p>
            <p className="text-sm text-ink/60 md:text-base">Fast delivery</p>
          </div>
        </div>
      </div>
    </section>
  );
}
