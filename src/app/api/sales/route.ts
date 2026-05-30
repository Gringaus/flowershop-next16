import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Проведение продажи через кассу
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { items, discount, paymentMethod, cashier } = body as {
      items: { productId: number; qty: number }[];
      discount?: number;
      paymentMethod?: 'cash' | 'card';
      cashier?: string;
    };

    if (!items?.length) {
      return NextResponse.json({ error: 'Нет товаров в чеке' }, { status: 400 });
    }

    const products = await prisma.product.findMany({
      where: { id: { in: items.map((i) => i.productId) } },
    });

    const saleItems = items
      .map((i) => {
        const p = products.find((pr) => pr.id === i.productId);
        if (!p) return null;
        const qty = Math.max(1, Math.floor(i.qty));
        return { productId: p.id, productName: p.name, price: p.price, qty };
      })
      .filter(Boolean) as {
      productId: number;
      productName: string;
      price: number;
      qty: number;
    }[];

    const subtotal = saleItems.reduce((s, i) => s + i.price * i.qty, 0);
    const disc = Math.max(0, Math.min(subtotal, Math.floor(discount ?? 0)));
    const total = subtotal - disc;

    const sale = await prisma.$transaction(async (tx) => {
      const created = await tx.sale.create({
        data: {
          total,
          discount: disc,
          paymentMethod: paymentMethod === 'card' ? 'card' : 'cash',
          cashier: cashier?.trim() || 'Кассир',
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

    return NextResponse.json(sale);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}
