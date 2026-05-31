import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';
import { CreateOrderSchema, UpdateOrderSchema } from '@/lib/validators';
import { success, error, handleZodError, handleServerError } from '@/lib/api-utils';
import { sendOrderConfirmation, sendAdminNotification, sendOrderStatusUpdate } from '@/lib/email';
import { ZodError } from 'zod';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = CreateOrderSchema.parse(body);

    const products = await prisma.product.findMany({
      where: { id: { in: validated.items.map((i) => i.productId) } },
    });

    const orderItems = validated.items
      .map((i) => {
        const p = products.find((pr) => pr.id === i.productId);
        if (!p) return null;
        const qty = Math.max(1, Math.floor(i.qty));
        if (p.stock < qty) {
          throw new Error(`Недостаточно товара "${p.name}" (осталось ${p.stock})`);
        }
        return { productId: p.id, productName: p.name, price: p.price, qty };
      })
      .filter(Boolean) as {
      productId: number;
      productName: string;
      price: number;
      qty: number;
    }[];

    const total = orderItems.reduce((s, i) => s + i.price * i.qty, 0);

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          customerName: validated.customerName,
          phone: validated.phone,
          address: validated.address,
          comment: validated.comment,
          deliveryDate: validated.deliveryDate,
          total,
          items: { create: orderItems },
        },
      });

      for (const it of orderItems) {
        await tx.product.update({
          where: { id: it.productId },
          data: { stock: { decrement: it.qty } },
        });
      }

      return created;
    });

    logger.info(`Order created: #${order.id}`, { total, itemsCount: orderItems.length });

    const itemNames = orderItems.map((i) => ({ name: i.productName, qty: i.qty, price: i.price }));

    sendOrderConfirmation(
      validated.phone,
      order.id,
      validated.customerName,
      itemNames,
      order.total,
      validated.deliveryDate,
    ).catch((err) => logger.error('Email send failed', err));

    sendAdminNotification(
      validated.customerName,
      validated.phone,
      order.id,
      order.total,
      orderItems.length,
    ).catch((err) => logger.error('Admin email send failed', err));

    return success({ id: order.id, total: order.total, createdAt: order.createdAt });
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err);
    }
    if (err instanceof Error) {
      logger.warn(`Order creation failed: ${err.message}`);
      return error(err.message, undefined, 400);
    }
    return handleServerError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id } = body;

    if (!id || typeof id !== 'number') {
      return error('Order ID обязателен', undefined, 400);
    }

    const validated = UpdateOrderSchema.parse({ status: body.status });
    const updated = await prisma.order.update({
      where: { id },
      data: { status: validated.status },
    });

    logger.info(`Order status updated: #${id} -> ${validated.status}`);

    const statusLabels: Record<string, string> = {
      new: '🆕 Новый заказ',
      confirmed: '✅ Подтвержден',
      assembling: '🔧 Собирается',
      delivering: '🚚 В доставке',
      done: '✨ Доставлен',
      cancelled: '❌ Отменён',
    };

    sendOrderStatusUpdate(
      updated.phone,
      updated.id,
      updated.status,
      statusLabels[updated.status] || updated.status,
    ).catch((err) => logger.error('Email send failed', err));

    return success({ id: updated.id, status: updated.status });
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err);
    }
    return handleServerError(err);
  }
}
