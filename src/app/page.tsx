import Link from 'next/link';
import { prisma } from '@/lib/db';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const featured = await prisma.product.findMany({
    where: { active: true, stock: { gt: 0 } },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
    take: 8,
  });

  const categories = await prisma.category.findMany();

  return (
    <>
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden bg-grain">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
          <div className="animate-fade-up">
            <span className="badge bg-terra/15 text-terra-dark">Доставка за 2 часа</span>
            <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] text-moss md:text-6xl">
              Цветы, которые
              <br />
              <span className="italic text-terra">говорят за вас</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-ink/70">
              Авторские букеты и композиции из свежих цветов. Собираем вручную и
              доставляем по городу в день заказа.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalog" className="btn-primary">Смотреть каталог</Link>
              <Link href="/#delivery" className="btn-ghost">Условия доставки</Link>
            </div>
          </div>
          <div className="relative animate-fade-up" style={{ animationDelay: '0.15s' }}>
            <div className="aspect-[4/5] overflow-hidden rounded-xl2 shadow-lift">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80"
                alt="Букет цветов"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -left-5 hidden rounded-xl2 bg-paper p-4 shadow-lift sm:block">
              <p className="font-display text-2xl font-semibold text-moss">4.9 ★</p>
              <p className="text-xs text-ink/60">2 300+ отзывов</p>
            </div>
          </div>
        </div>
      </section>

      {/* Категории */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="flex flex-wrap gap-3">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/catalog?category=${c.slug}`}
              className="rounded-full border border-moss/20 bg-paper px-5 py-2.5 text-sm font-medium text-moss transition hover:bg-moss hover:text-paper"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Популярное */}
      <section className="mx-auto max-w-6xl px-5">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-display text-3xl font-semibold text-moss md:text-4xl">
            Новинки витрины
          </h2>
          <Link href="/catalog" className="text-sm font-semibold text-terra hover:underline">
            Весь каталог →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Отслеживание заказа */}
      <section className="mx-auto mt-16 max-w-6xl px-5">
        <div className="rounded-xl2 border border-moss/20 bg-moss/5 p-8 text-center md:p-12">
          <p className="text-sm font-medium text-moss">Уже заказали?</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-moss md:text-3xl">
            Отследите ваш заказ
          </h2>
          <p className="mt-2 text-ink/60">
            Введите номер телефона, чтобы узнать статус доставки
          </p>
          <div className="mt-6">
            <Link href="/orders" className="btn-primary">
              Отследить заказ
            </Link>
          </div>
        </div>
      </section>

      {/* Преимущества / доставка */}
      <section id="delivery" className="mx-auto mt-20 max-w-6xl px-5">
        <div className="grid gap-5 rounded-xl2 bg-moss p-8 text-paper md:grid-cols-3 md:p-12">
          {[
            { t: 'Свежесть', d: 'Цветы поступают ежедневно от проверенных поставщиков.' },
            { t: 'Доставка за 2 часа', d: 'Курьеры по всему городу с 8:00 до 22:00.' },
            { t: 'Фото перед отправкой', d: 'Присылаем фото готового букета на согласование.' },
          ].map((b, i) => (
            <div key={i}>
              <div className="font-display text-xl font-semibold text-terra-light">
                0{i + 1}
              </div>
              <h3 className="mt-2 font-display text-xl">{b.t}</h3>
              <p className="mt-2 text-sm text-paper/75">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
