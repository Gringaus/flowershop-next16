'use client';

import { useState } from 'react';

interface FAQ {
  id: string;
  question: string;
  answer: string;
}

const faqs: FAQ[] = [
  {
    id: 'delivery',
    question: '🚚 Как быстро можно доставить букет?',
    answer:
      'Мы доставляем за 2 часа в пределах города. Заказ принимается до 19:00, доставка с 8:00 до 21:00. Точное время согласовывается с клиентом.',
  },
  {
    id: 'flowers',
    question: '🌸 Откуда вы берёте цветы?',
    answer:
      'Все цветы закупаются свежими из лучших теплиц и импортируются из Нидерландов, Кении и других стран. Поступают в наш магазин 3 раза в неделю.',
  },
  {
    id: 'care',
    question: '💧 Как ухаживать за букетом?',
    answer:
      'Поставьте букет в прохладное место подальше от отопления и прямых солнечных лучей. Меняйте воду каждый день и обрезайте стебли на 2-3 см. Букет будет стоять 7-14 дней.',
  },
  {
    id: 'custom',
    question: '🎨 Могу ли я заказать букет по своему эскизу?',
    answer:
      'Конечно! Вы можете описать свою идею при заказе или позвонить нам. Наши флористы воплотят любую задумку с учётом наличия цветов.',
  },
  {
    id: 'price',
    question: '💰 Есть ли скидки на оптовые заказы?',
    answer:
      'Да! От 10 букетов даём скидку 10%. От 20+ букетов — 15%. Свяжитесь с нами для уточнения деталей и времени доставки.',
  },
  {
    id: 'occasions',
    question: '🎁 На какие случаи вы делаете букеты?',
    answer:
      'День рождения, годовщину, свадьбу, День святого Валентина, 8 Марта, похороны и просто так. Есть букеты на все случаи жизни.',
  },
];

export default function FAQAccordion() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section id="faq" className="bg-cream py-16 md:py-24">
      <div className="mx-auto max-w-2xl px-5">
        <h2 className="text-center font-display text-3xl font-semibold text-moss md:text-4xl">
          ❓ Часто спрашивают
        </h2>

        <div className="mt-12 space-y-3">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              className="rounded-xl border border-ink/10 bg-paper shadow-soft overflow-hidden transition-all"
            >
              <button
                onClick={() => setOpen(open === faq.id ? null : faq.id)}
                className="flex w-full items-center justify-between px-6 py-4 text-left hover:bg-paper/50 transition"
              >
                <span className="font-semibold text-ink">{faq.question}</span>
                <span
                  className={`text-xl transition-transform ${
                    open === faq.id ? 'rotate-180' : ''
                  }`}
                >
                  ▼
                </span>
              </button>

              {open === faq.id && (
                <div className="border-t border-ink/5 px-6 py-4 bg-paper/50 text-ink/80 leading-relaxed animate-in fade-in slide-in-from-top-2 duration-300">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-ink/70">Остались вопросы?</p>
          <a
            href="tel:+7-999-000-00-00"
            className="mt-2 inline-block text-lg font-semibold text-terra hover:text-terra-dark"
          >
            📞 Позвоните нам
          </a>
        </div>
      </div>
    </section>
  );
}
