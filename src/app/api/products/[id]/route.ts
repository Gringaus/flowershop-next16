import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Обновление товара (цена, остаток, и т.д.)
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = Number((await params).id);
    const b = await req.json();
    const data: Record<string, unknown> = {};

    if (b.name !== undefined) data.name = String(b.name);
    if (b.description !== undefined) data.description = String(b.description);
    if (b.price !== undefined) data.price = Math.max(0, Math.floor(Number(b.price)));
    if (b.costPrice !== undefined) data.costPrice = Math.max(0, Math.floor(Number(b.costPrice)));
    if (b.stock !== undefined) data.stock = Math.max(0, Math.floor(Number(b.stock)));
    if (b.imageUrl !== undefined) data.imageUrl = String(b.imageUrl);
    if (b.categoryId !== undefined) data.categoryId = Number(b.categoryId);
    if (b.active !== undefined) data.active = Boolean(b.active);

    const product = await prisma.product.update({ where: { id }, data });
    return NextResponse.json(product);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = Number((await params).id);
    // мягкое удаление — снимаем с витрины, чтобы не порвать историю продаж
    await prisma.product.update({ where: { id }, data: { active: false } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}
