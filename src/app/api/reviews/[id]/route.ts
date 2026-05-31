import { prisma } from '@/lib/db';
import { success, error, handleServerError } from '@/lib/api-utils';
import { logger } from '@/lib/logger';

// PATCH approve/reject review
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { approved } = body;

    if (typeof approved !== 'boolean') {
      return error('Approved must be boolean', undefined, 400);
    }

    const review = await prisma.review.update({
      where: { id: parseInt(id) },
      data: { approved },
    });

    logger.info(`Review #${id} ${approved ? 'approved' : 'rejected'}`);
    return success({ id: review.id, approved: review.approved });
  } catch (err) {
    return handleServerError(err);
  }
}

// DELETE review
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    await prisma.review.delete({
      where: { id: parseInt(id) },
    });

    logger.info(`Review #${id} deleted`);
    return success({ message: 'Review deleted' });
  } catch (err) {
    return handleServerError(err);
  }
}
