import { prisma } from '@/lib/db';
import OrdersManager from '@/components/OrdersManager';
import type { Order } from '@/types';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });

  const serialized: Order[] = orders.map((o) => ({
    ...o,
    createdAt: o.createdAt.toISOString() as any,
    status: o.status as any,
    items: o.items,
  }));

  return <OrdersManager orders={serialized} />;
}
