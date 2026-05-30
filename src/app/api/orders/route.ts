import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Создание онлайн-заказа с сайта
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { customerName, phone, address, comment, deliveryDate, items } = body as {
      customerName: string;
      phone: string;
      address?: string;
      comment?: string;
      deliveryDate?: string;
      items: { productId: number; qty: number }[];
    };

    if (!customerName?.trim() || !phone?.trim()) {
      return NextResponse.json({ error: 'Имя и телефон обязательны' }, { status: 400 });
    }
    if (!items?.length) {
      return NextResponse.json({ error: 'Корзина пуста' }, { status: 400 });
    }

    const products = await prisma.product.findMany({
      where: { id: { in: items.map((i) => i.productId) } },
    });

    const orderItems = items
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

    const total = orderItems.reduce((s, i) => s + i.price * i.qty, 0);

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          customerName,
          phone,
          address: address ?? '',
          comment: comment ?? '',
          deliveryDate: deliveryDate ?? '',
          total,
          items: { create: orderItems },
        },
      });
      // Резервируем остатки
      for (const it of orderItems) {
        await tx.product.update({
          where: { id: it.productId },
          data: { stock: { decrement: it.qty } },
        });
      }
      return created;
    });

    return NextResponse.json({ id: order.id, total: order.total });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}

// Смена статуса заказа из админки: { id, status }
export async function PATCH(req: Request) {
  try {
    const { id, status } = await req.json();
    const updated = await prisma.order.update({
      where: { id: Number(id) },
      data: { status },
    });
    return NextResponse.json({ id: updated.id, status: updated.status });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}
