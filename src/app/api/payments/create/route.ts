import { prisma } from '@/lib/db';
import { createPayment } from '@/lib/payments';
import { success, error } from '@/lib/api-utils';

export async function POST(req: Request) {
  try {
    const { orderId } = await req.json();

    if (!orderId || typeof orderId !== 'number') {
      return error('Order ID is required', undefined, 400);
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return error('Order not found', undefined, 404);
    }

    const payment = await createPayment({
      amount: Math.round(order.total * 100),
      orderId: order.id,
      description: `Оплата заказа №${order.id}`,
      returnUrl: `${req.headers.get('origin')}/orders?status=paid`,
    });

    return success({ payment });
  } catch (err) {
    return error(
      err instanceof Error ? err.message : 'Payment creation failed',
      undefined,
      500,
    );
  }
}
