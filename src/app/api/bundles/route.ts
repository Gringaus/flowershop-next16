import { prisma } from '@/lib/db';
import { success, error, handleServerError } from '@/lib/api-utils';
import { logger } from '@/lib/logger';
import { z } from 'zod';

const CreateBundleSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().max(500),
  imageUrl: z.string().url().optional().default(''),
  price: z.number().int().positive(),
  discountPrice: z.number().int().positive(),
  productIds: z.array(z.number().int().positive()),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const active = searchParams.get('active') === 'true';

    const bundles = await prisma.bundle.findMany({
      where: active ? { active: true } : undefined,
      include: { products: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return success({ bundles });
  } catch (err) {
    return handleServerError(err);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = CreateBundleSchema.parse(body);

    if (validated.discountPrice >= validated.price) {
      return error('Discount price must be less than original price', undefined, 400);
    }

    // Verify all products exist
    const products = await prisma.product.findMany({
      where: { id: { in: validated.productIds } },
    });

    if (products.length !== validated.productIds.length) {
      return error('Some products not found', undefined, 404);
    }

    const bundle = await prisma.bundle.create({
      data: {
        name: validated.name,
        description: validated.description,
        imageUrl: validated.imageUrl,
        price: validated.price,
        discountPrice: validated.discountPrice,
        products: {
          connect: validated.productIds.map((id) => ({ id })),
        },
      },
      include: { products: true },
    });

    logger.info(`Bundle created: ${bundle.name} with ${products.length} products`);
    return success({ id: bundle.id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return error('Validation failed', (err as any).errors[0]?.message || 'Invalid input', 400);
    }
    return handleServerError(err);
  }
}
