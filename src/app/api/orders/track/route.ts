import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';
import { success, error, handleServerError } from '@/lib/api-utils';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get('phone');
    const email = searchParams.get('email');

    if (!phone && !email) {
      return error('Укажите телефон или email для поиска заказов', undefined, 400);
    }

    const where: any = {};
    if (phone) where.phone = { contains: phone.replace(/\D/g, ''), mode: 'insensitive' };
    if (email) {
      where.OR = [
        { phone: { contains: email.replace(/\D/g, ''), mode: 'insensitive' } },
        { comment: { contains: email, mode: 'insensitive' } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });

    logger.info(`Order tracking query`, { phone, email, found: orders.length });

    return success(orders);
  } catch (err) {
    return handleServerError(err);
  }
}
