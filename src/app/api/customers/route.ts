import { prisma } from '@/lib/db';
import { success, handleServerError } from '@/lib/api-utils';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');

    // Get unique customers from orders
    const orders = await prisma.order.findMany({
      where: search
        ? {
            OR: [
              { customerName: { contains: search } },
              { phone: { contains: search } },
            ],
          }
        : undefined,
      select: {
        customerName: true,
        phone: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    // Group by phone to get unique customers
    const customerMap = new Map<string, {
      name: string;
      phone: string;
      lastOrder: Date;
      orderCount: number;
    }>();

    for (const order of orders) {
      const existing = customerMap.get(order.phone);
      if (existing) {
        existing.orderCount += 1;
      } else {
        customerMap.set(order.phone, {
          name: order.customerName,
          phone: order.phone,
          lastOrder: order.createdAt,
          orderCount: 1,
        });
      }
    }

    const customers = Array.from(customerMap.values());

    // Calculate LTV and metrics
    const customerDetails = await Promise.all(
      customers.map(async (customer) => {
        const customerOrders = await prisma.order.findMany({
          where: { phone: customer.phone },
          select: { total: true },
        });
        const ltv = customerOrders.reduce((sum, o) => sum + o.total, 0);

        return {
          ...customer,
          ltv,
          avgOrder: customerOrders.length > 0 ? ltv / customerOrders.length : 0,
        };
      })
    );

    return success({
      customers: customerDetails.sort((a, b) => b.ltv - a.ltv),
      total: customerDetails.length,
    });
  } catch (err) {
    return handleServerError(err);
  }
}
