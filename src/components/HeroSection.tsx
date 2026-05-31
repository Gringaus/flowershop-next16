'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const images = [
  'https://images.unsplash.com/photo-1594180298987-a2f12dd90209?w=1200&h=600&fit=crop',
  'https://images.unsplash.com/photo-1585414037574-af0539755a13?w=1200&h=600&fit=crop',
  'https://images.unsplash.com/photo-1621937573432-5d81b61e57e2?w=1200&h=600&fit=crop',
];

export default function HeroSection() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-cream">
      {/* Background carousel */}
      <div className="absolute inset-0">
        {images.map((img, i) => (
          <div
            key={i}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              i === current ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              backgroundImage: `url(${img})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        ))}
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* Content */}
      <div className="relative flex h-full flex-col items-center justify-center px-5 text-center">
        <div className="max-w-2xl space-y-6 animate-fade-up">
          <h1 className="font-display text-5xl font-bold text-paper md:text-6xl">
            Авторские букеты <br />с доставкой за 2 часа
          </h1>
          <p className="text-lg text-paper/90 md:text-xl">
            Свежие цветы, собранные вручную мастерами флористики. Идеально для любого случая.
          </p>

          <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:justify-center sm:gap-6">
            <Link
              href="/catalog"
              className="btn-primary inline-block"
            >
              🌸 Смотреть каталог
            </Link>
            <Link
              href="#faq"
              className="btn-ghost inline-block border-paper text-paper hover:bg-paper/10"
            >
              ❓ Узнать больше
            </Link>
          </div>
        </div>
      </div>

      {/* Carousel indicators */}
      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-2">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`h-2 rounded-full transition-all ${
              i === current ? 'w-8 bg-paper' : 'w-2 bg-paper/50'
            }`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 animate-pulse">
        <div className="flex flex-col items-center gap-2 text-paper/70">
          <span className="text-sm">Прокрутите вниз</span>
          <div className="text-2xl">↓</div>
        </div>
      </div>
    </div>
  );
}
