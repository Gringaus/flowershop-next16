import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import HeroSection from '@/components/HeroSection';
import FeaturedCarousel from '@/components/FeaturedCarousel';
import TestimonialCarousel from '@/components/TestimonialCarousel';
import FAQAccordion from '@/components/FAQAccordion';
import NewsletterSignup from '@/components/NewsletterSignup';
import { ScrollReveal, StaggerContainer } from '@/components/ScrollReveal';
import { generateOrganizationJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Флёр — авторские букеты с доставкой',
  description: 'Авторские букеты и композиции со свежими цветами. Доставляем за 2 часа. Каждый день новые цветы из Нидерландов.',
  keywords: 'букеты, цветы, доставка, свадебные букеты, корпоративные подарки',
  openGraph: {
    title: 'Флёр — авторские букеты',
    description: 'Доставка цветов за 2 часа по городу',
    type: 'website',
    images: [{
      url: 'https://images.unsplash.com/photo-1590080876-1c9b9c9d7f5c?w=1200&h=630&fit=crop',
      width: 1200,
      height: 630,
    }],
  },
};

export default async function HomePage() {
  const featured = await prisma.product.findMany({
    where: { active: true, stock: { gt: 0 } },
    include: { category: true },
    orderBy: [{ createdAt: 'desc' }],
    take: 6,
  });

  return (
    <>
      <SiteHeader />

      {/* Hero Section with carousel */}
      <HeroSection />

      {/* Featured Products Section */}
      <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <FeaturedCarousel products={featured} />
      </section>

      {/* Why Choose Us */}
      <section className="bg-cream py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <ScrollReveal>
            <h2 className="text-center font-display text-3xl font-semibold text-moss md:text-4xl">
              ✨ Почему выбирают нас
            </h2>
          </ScrollReveal>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                icon: '🚚',
                title: 'Быстрая доставка',
                desc: 'Доставляем за 2 часа в пределах города. Заказ в 12:00 — букет в 14:00!',
              },
              {
                icon: '🌸',
                title: 'Свежие цветы',
                desc: 'Закупаем свежайшие цветы из Нидерландов 3 раза в неделю.',
              },
              {
                icon: '🎨',
                title: 'Авторские композиции',
                desc: 'Каждый букет — это произведение искусства наших флористов.',
              },
              {
                icon: '💚',
                title: 'Забота о цветах',
                desc: 'Правильная упаковка и обработка. Букет будет стоять 10-14 дней.',
              },
              {
                icon: '✅',
                title: 'Честные цены',
                desc: 'Без скрытых комиссий. Видишь цену в каталоге — платишь её же.',
              },
              {
                icon: '👥',
                title: 'Личный подход',
                desc: 'Флористы учитывают пожелания и помогают выбрать идеальный букет.',
              },
            ].map((item, i) => (
              <ScrollReveal key={i} delay={i * 0.1} direction="up">
                <div className="card space-y-3 rounded-xl2 border border-moss/10 bg-paper p-6 text-center shadow-soft transition hover:shadow-lift">
                  <div className="text-4xl">{item.icon}</div>
                  <h3 className="font-semibold text-moss">{item.title}</h3>
                  <p className="text-sm text-ink/70">{item.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <TestimonialCarousel />

      {/* Delivery Info */}
      <section id="delivery" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <div className="rounded-2xl border-2 border-moss bg-moss/5 p-8 md:p-12">
          <h2 className="font-display text-3xl font-semibold text-moss">
            📍 Как это работает
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-4">
            {[
              { step: '1', title: 'Выбер букет', desc: 'Найдите понравившуюся композицию или создайте свою' },
              { step: '2', title: 'Оформите заказ', desc: 'Укажите адрес и время доставки' },
              { step: '3', title: 'Оплатите', desc: 'Наличные или карта — выбирайте сами' },
              { step: '4', title: 'Получите букет', desc: 'Флористы собирают и привозят в указанное время' },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-terra text-lg font-bold text-paper">
                  {item.step}
                </div>
                <h3 className="mt-3 font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm text-ink/60">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <FAQAccordion />

      {/* Newsletter */}
      <NewsletterSignup />

      <SiteFooter />

      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateOrganizationJsonLd()),
        }}
      />
    </>
  );
}
