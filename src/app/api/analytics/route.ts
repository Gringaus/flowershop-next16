import { prisma } from '@/lib/db';
import { success, error, handleServerError } from '@/lib/api-utils';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get('days') || '7');

    // Revenue by day
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const orders = await prisma.order.findMany({
      where: { createdAt: { gte: startDate } },
      include: { items: true },
    });

    const revenueByDay = Array.from({ length: days })
      .map((_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - days + i + 1);
        const dateStr = date.toISOString().split('T')[0];

        const dayOrders = orders.filter(
          (o) => o.createdAt.toISOString().split('T')[0] === dateStr
        );

        return {
          date: dateStr,
          revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
          orders: dayOrders.length,
        };
      });

    // Payment methods breakdown
    const sales = await prisma.sale.findMany({
      where: { createdAt: { gte: startDate } },
    });

    const paymentMethods = Object.entries(
      sales.reduce(
        (acc, sale) => {
          acc[sale.paymentMethod] = (acc[sale.paymentMethod] || 0) + sale.total;
          return acc;
        },
        {} as Record<string, number>
      )
    ).map(([name, value]) => ({
      name: name === 'cash' ? '💵 Наличные' : '💳 Карта',
      value,
    }));

    // Top products
    const orderItems = await prisma.orderItem.findMany({
      where: { order: { createdAt: { gte: startDate } } },
    });

    const topProducts = Object.entries(
      orderItems.reduce(
        (acc, item) => {
          acc[item.productName] = (acc[item.productName] || { orders: 0, revenue: 0 });
          acc[item.productName].orders += item.qty;
          acc[item.productName].revenue += item.price * item.qty;
          return acc;
        },
        {} as Record<string, { orders: number; revenue: number }>
      )
    )
      .map(([name, data]) => ({
        name,
        ...data,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Summary KPIs
    const totalRevenue = revenueByDay.reduce((sum, d) => sum + d.revenue, 0);
    const totalOrders = revenueByDay.reduce((sum, d) => sum + d.orders, 0);
    const totalSalesRevenue = sales.reduce((sum, s) => sum + s.total, 0);

    return success({
      revenueByDay,
      paymentMethods,
      topProducts,
      summary: {
        totalRevenue,
        totalOrders,
        totalSalesRevenue,
        avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      },
    });
  } catch (err) {
    return handleServerError(err);
  }
}
