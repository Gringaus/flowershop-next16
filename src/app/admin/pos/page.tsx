import { prisma } from '@/lib/db';
import PosTerminal from '@/components/PosTerminal';

export const dynamic = 'force-dynamic';

export default async function PosPage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { active: true },
      include: { category: true },
      orderBy: { name: 'asc' },
    }),
    prisma.category.findMany(),
  ]);

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold text-moss">Касса</h1>
        <p className="mt-1 text-ink/60">
          Выберите товары, примените скидку и проведите оплату.
        </p>
      </header>
      <PosTerminal products={products} categories={categories} />
    </div>
  );
}
