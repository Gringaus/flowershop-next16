import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';
import { UpdateProductSchema } from '@/lib/validators';
import { success, error, handleZodError, handleServerError } from '@/lib/api-utils';
import { ZodError } from 'zod';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = Number((await params).id);
    if (!id) return error('Product ID обязателен', undefined, 400);

    const body = await req.json();
    const validated = UpdateProductSchema.parse(body);

    const product = await prisma.product.update({
      where: { id },
      data: validated,
      include: { category: true },
    });

    logger.info(`Product updated: #${id}`, { name: product.name });
    return success(product);
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err);
    }
    return handleServerError(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = Number((await params).id);
    if (!id) return error('Product ID обязателен', undefined, 400);

    await prisma.product.update({
      where: { id },
      data: { active: false },
    });

    logger.info(`Product deactivated: #${id}`);
    return success({ ok: true });
  } catch (err) {
    return handleServerError(err);
  }
}
