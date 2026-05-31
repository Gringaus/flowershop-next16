import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import AddToCartButton from '@/components/AddToCartButton';
import ProductCard from '@/components/ProductCard';
import ProductReviews from '@/components/ProductReviews';
import ReviewForm from '@/components/ReviewForm';
import { generateProductMetadata, generateProductJsonLd } from '@/lib/seo';
import { formatPrice, LOW_STOCK_THRESHOLD } from '@/lib/utils';

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const id = Number((await params).id);
  if (Number.isNaN(id)) return {};

  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!product) return {};

  return generateProductMetadata({
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    imageUrl: product.imageUrl,
    category: product.category,
  });
}

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (Number.isNaN(id)) notFound();

  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: { categoryId: product.categoryId, id: { not: product.id }, active: true },
    include: { category: true },
    take: 4,
  });

  const out = product.stock <= 0;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-10">
        <nav className="mb-6 text-sm text-ink/50">
          <Link href="/catalog" className="hover:text-moss">Каталог</Link>
          <span className="mx-2">/</span>
          <span>{product.category.name}</span>
        </nav>

        <div className="grid gap-10 md:grid-cols-2">
          <div className="overflow-hidden rounded-xl2 shadow-soft">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.imageUrl} alt={product.name} className="w-full object-cover" />
          </div>

          <div>
            <span className="badge bg-moss/10 text-moss">{product.category.name}</span>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink">{product.name}</h1>
            <p className="mt-4 text-lg leading-relaxed text-ink/70">{product.description}</p>

            <div className="mt-8 flex items-baseline gap-3">
              <span className="font-display text-4xl font-semibold text-moss">
                {formatPrice(product.price)}
              </span>
            </div>

            <div className="mt-4 text-sm">
              {out ? (
                <span className="text-terra-dark">Нет в наличии</span>
              ) : product.stock <= LOW_STOCK_THRESHOLD ? (
                <span className="text-terra-dark">Осталось {product.stock} шт — успейте заказать</span>
              ) : (
                <span className="text-moss">В наличии</span>
              )}
            </div>

            <div className="mt-8 max-w-xs">
              {out ? (
                <button disabled className="btn-ghost w-full">Нет в наличии</button>
              ) : (
                <AddToCartButton product={product} label="Добавить в корзину" />
              )}
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 border-t border-ink/10 pt-6 text-sm">
              <div>
                <p className="font-semibold text-moss">Доставка</p>
                <p className="text-ink/60">от 2 часов по городу</p>
              </div>
              <div>
                <p className="font-semibold text-moss">Гарантия свежести</p>
                <p className="text-ink/60">фото букета перед отправкой</p>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-6 font-display text-2xl font-semibold text-moss">
              Похожие товары
            </h2>
            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Reviews Section */}
        <section className="mt-20 space-y-12">
          <h2 className="font-display text-2xl font-semibold text-moss">
            ⭐ Отзывы покупателей
          </h2>
          <ProductReviews productId={product.id} />

          {/* Review form - would need order context */}
          <div className="mt-12 border-t border-ink/10 pt-12">
            <p className="text-sm text-ink/70 mb-6">
              💬 Оставить отзыв могут только те, кто заказал этот товар.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />

      {/* JSON-LD Product Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateProductJsonLd({
            id: product.id,
            name: product.name,
            description: product.description,
            price: product.price,
            imageUrl: product.imageUrl,
          })),
        }}
      />
    </>
  );
}
