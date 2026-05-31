import { prisma } from '@/lib/db';
import { verifyWebhook } from '@/lib/payments';
import { logger } from '@/lib/logger';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const signature = req.headers.get('X-Yookassa-Signature');
    const body = await req.text();

    if (!signature || !verifyWebhook(signature, body)) {
      logger.warn('Invalid webhook signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const payload = JSON.parse(body);

    if (payload.event === 'payment.succeeded') {
      const { id: paymentId } = payload.object;
      const orderId = payload.object.metadata?.order_id;

      if (orderId) {
        await prisma.order.update({
          where: { id: orderId },
          data: { paymentStatus: 'paid' },
        });

        logger.info(`Payment #${paymentId} succeeded for order #${orderId}`);
      }
    } else if (payload.event === 'payment.canceled') {
      const orderId = payload.object.metadata?.order_id;
      if (orderId) {
        await prisma.order.update({
          where: { id: orderId },
          data: { paymentStatus: 'failed' },
        });

        logger.warn(`Payment failed for order #${orderId}`);
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    logger.error('Webhook error', err);
    return NextResponse.json({ error: 'Webhook error' }, { status: 500 });
  }
}
