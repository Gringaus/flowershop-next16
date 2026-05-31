import { prisma } from '@/lib/db';
import { success, error, handleServerError } from '@/lib/api-utils';
import { logger } from '@/lib/logger';
import { z } from 'zod';

const SubscribeSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email } = SubscribeSchema.parse(body);

    // Check if already subscribed
    const existing = await prisma.newsletter.findUnique({
      where: { email },
    });

    if (existing && !existing.unsubscribedAt) {
      return error('Email already subscribed', undefined, 400);
    }

    // Create or update
    if (existing) {
      await prisma.newsletter.update({
        where: { email },
        data: { unsubscribedAt: null },
      });
    } else {
      await prisma.newsletter.create({
        data: { email },
      });
    }

    logger.info(`Newsletter subscription: ${email}`);
    return success({ message: 'Subscribed successfully' });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return error('Validation failed', (err as any).errors[0]?.message || 'Invalid input', 400);
    }
    return handleServerError(err);
  }
}
