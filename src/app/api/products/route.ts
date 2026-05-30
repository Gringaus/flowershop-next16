import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';
import { CreateProductSchema } from '@/lib/validators';
import { success, error, handleZodError, handleServerError } from '@/lib/api-utils';
import { DEFAULT_PRODUCT_IMAGE } from '@/lib/constants';
import { ZodError } from 'zod';

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-zа-я0-9\s-]/gi, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60) || `tovar-${Date.now()}`;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get('categoryId');
    const search = searchParams.get('q');

    const where: any = { active: true };
    if (categoryId) where.categoryId = parseInt(categoryId);
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { name: 'asc' },
    });

    return success(products);
  } catch (err) {
    return handleServerError(err);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = CreateProductSchema.parse(body);

    let slug = slugify(validated.name);
    const exists = await prisma.product.findUnique({ where: { slug } });
    if (exists) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const product = await prisma.product.create({
      data: {
        name: validated.name,
        slug,
        description: validated.description,
        price: validated.price,
        costPrice: validated.costPrice,
        stock: validated.stock,
        imageUrl: validated.imageUrl || DEFAULT_PRODUCT_IMAGE,
        categoryId: validated.categoryId,
        active: validated.active,
      },
      include: { category: true },
    });

    logger.info(`Product created: ${product.name}`, { id: product.id, price: product.price });
    return success(product);
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err);
    }
    return handleServerError(err);
  }
}
