import { prisma } from '@/lib/db';
import InventoryManager from '@/components/InventoryManager';

export const dynamic = 'force-dynamic';

export default async function InventoryPage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ include: { category: true }, orderBy: { name: 'asc' } }),
    prisma.category.findMany(),
  ]);

  return <InventoryManager products={products} categories={categories} />;
}
