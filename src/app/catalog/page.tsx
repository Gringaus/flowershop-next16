import Link from 'next/link';
import { prisma } from '@/lib/db';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const activeSlug = (await searchParams).category;
  const categories = await prisma.category.findMany();

  const products = await prisma.product.findMany({
    where: {
      active: true,
      ...(activeSlug ? { category: { slug: activeSlug } } : {}),
    },
    include: { category: true },
    orderBy: { name: 'asc' },
  });

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-12">
        <h1 className="font-display text-4xl font-semibold text-moss">Каталог</h1>
        <p className="mt-2 text-ink/60">Выберите букет или композицию.</p>

        {/* Фильтры */}
        <div className="mt-8 flex flex-wrap gap-2">
          <Link
            href="/catalog"
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              !activeSlug
                ? 'bg-moss text-paper'
                : 'border border-moss/20 bg-paper text-moss hover:bg-moss/5'
            }`}
          >
            Все
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/catalog?category=${c.slug}`}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                activeSlug === c.slug
                  ? 'bg-moss text-paper'
                  : 'border border-moss/20 bg-paper text-moss hover:bg-moss/5'
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        {/* Товары */}
        {products.length === 0 ? (
          <p className="mt-16 text-center text-ink/50">В этой категории пока нет товаров.</p>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
