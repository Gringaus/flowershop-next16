import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';
import { CreateSaleSchema } from '@/lib/validators';
import { success, error, handleZodError, handleServerError } from '@/lib/api-utils';
import { ZodError } from 'zod';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = CreateSaleSchema.parse(body);

    const products = await prisma.product.findMany({
      where: { id: { in: validated.items.map((i) => i.productId) } },
    });

    const saleItems = validated.items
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

    const subtotal = saleItems.reduce((s, i) => s + i.price * i.qty, 0);
    const disc = Math.max(0, Math.min(subtotal, Math.floor(validated.discount ?? 0)));
    const total = subtotal - disc;

    const sale = await prisma.$transaction(async (tx) => {
      const created = await tx.sale.create({
        data: {
          total,
          discount: disc,
          paymentMethod: validated.paymentMethod,
          cashier: validated.cashier,
          items: { create: saleItems },
        },
        include: { items: true },
      });

      for (const it of saleItems) {
        await tx.product.update({
          where: { id: it.productId },
          data: { stock: { decrement: it.qty } },
        });
      }

      return created;
    });

    logger.info(`Sale completed: #${sale.id}`, { total, discount: disc, itemsCount: saleItems.length });
    return success(sale);
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err);
    }
    if (err instanceof Error) {
      logger.warn(`Sale creation failed: ${err.message}`);
      return error(err.message, undefined, 400);
    }
    return handleServerError(err);
  }
}
