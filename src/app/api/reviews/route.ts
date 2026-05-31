import { prisma } from '@/lib/db';
import { success, error, handleServerError } from '@/lib/api-utils';
import { logger } from '@/lib/logger';
import { z } from 'zod';

const CreateReviewSchema = z.object({
  productId: z.number().int().positive(),
  orderId: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(3).max(100),
  text: z.string().min(10).max(1000),
  customerName: z.string().min(2).max(100),
});

// GET reviews for a product
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');
    const approved = searchParams.get('approved') === 'true';

    if (!productId) {
      return error('Product ID is required', undefined, 400);
    }

    const reviews = await prisma.review.findMany({
      where: {
        productId: parseInt(productId),
        ...(approved && { approved: true }),
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    // Calculate average rating
    const allReviews = await prisma.review.findMany({
      where: {
        productId: parseInt(productId),
        approved: true,
      },
      select: { rating: true },
    });

    const avgRating =
      allReviews.length > 0
        ? (allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(1)
        : 0;

    return success({
      reviews,
      stats: {
        average: parseFloat(avgRating as string),
        total: allReviews.length,
        distribution: {
          5: allReviews.filter((r) => r.rating === 5).length,
          4: allReviews.filter((r) => r.rating === 4).length,
          3: allReviews.filter((r) => r.rating === 3).length,
          2: allReviews.filter((r) => r.rating === 2).length,
          1: allReviews.filter((r) => r.rating === 1).length,
        },
      },
    });
  } catch (err) {
    return handleServerError(err);
  }
}

// POST create review
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = CreateReviewSchema.parse(body);

    // Check if order exists and is completed
    const order = await prisma.order.findUnique({
      where: { id: validated.orderId },
    });

    if (!order) {
      return error('Order not found', undefined, 404);
    }

    if (order.status !== 'done') {
      return error('Can only review completed orders', undefined, 400);
    }

    // Check if product is in order
    const orderItem = await prisma.orderItem.findFirst({
      where: {
        orderId: validated.orderId,
        productId: validated.productId,
      },
    });

    if (!orderItem) {
      return error('Product not found in this order', undefined, 400);
    }

    // Check if already reviewed
    const existing = await prisma.review.findFirst({
      where: {
        orderId: validated.orderId,
        productId: validated.productId,
      },
    });

    if (existing) {
      return error('Already reviewed this product', undefined, 400);
    }

    const review = await prisma.review.create({
      data: validated,
    });

    logger.info(`Review created for product #${validated.productId} from order #${validated.orderId}`);
    return success({ id: review.id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return error('Validation failed', (err as any).errors[0]?.message || 'Invalid input', 400);
    }
    return handleServerError(err);
  }
}
