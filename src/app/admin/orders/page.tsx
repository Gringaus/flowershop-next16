import { prisma } from '@/lib/db';
import OrdersManager from '@/components/OrdersManager';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });
  // Сериализуем даты в строки для клиентского компонента
  const serialized = orders.map((o) => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
  }));
  return <OrdersManager orders={serialized} />;
}
