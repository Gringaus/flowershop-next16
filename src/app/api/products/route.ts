import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-zа-я0-9\s-]/gi, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60) || `tovar-${Date.now()}`;
}

export async function GET() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { name: 'asc' },
  });
  return NextResponse.json(products);
}

// Создание нового товара из админки
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const name = String(b.name ?? '').trim();
    if (!name) return NextResponse.json({ error: 'Название обязательно' }, { status: 400 });

    let slug = slugify(name);
    // гарантируем уникальность slug
    const exists = await prisma.product.findUnique({ where: { slug } });
    if (exists) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description: String(b.description ?? ''),
        price: Math.max(0, Math.floor(Number(b.price) || 0)),
        costPrice: Math.max(0, Math.floor(Number(b.costPrice) || 0)),
        stock: Math.max(0, Math.floor(Number(b.stock) || 0)),
        imageUrl:
          String(b.imageUrl ?? '') ||
          'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80',
        categoryId: Number(b.categoryId),
        active: b.active !== false,
      },
    });
    return NextResponse.json(product);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}
