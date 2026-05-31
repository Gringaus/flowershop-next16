import crypto from 'crypto';

const YOOKASSA_URL = 'https://api.yookassa.ru/v3/payments';

interface PaymentData {
  amount: number;
  orderId: number;
  description: string;
  returnUrl: string;
}

export async function createPayment(data: PaymentData) {
  if (!process.env.YOOKASSA_SHOP_ID || !process.env.YOOKASSA_API_KEY) {
    throw new Error('YooKassa not configured');
  }

  const payload = {
    amount: {
      value: (data.amount / 100).toFixed(2),
      currency: 'RUB',
    },
    confirmation: {
      type: 'redirect',
      return_url: data.returnUrl,
    },
    description: data.description,
    metadata: {
      order_id: data.orderId,
    },
  };

  const auth = Buffer.from(
    `${process.env.YOOKASSA_SHOP_ID}:${process.env.YOOKASSA_API_KEY}`,
  ).toString('base64');

  try {
    const response = await fetch(YOOKASSA_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${auth}`,
        'Idempotency-Key': crypto.randomUUID(),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.description || 'YooKassa error');
    }

    const payment = await response.json();
    return {
      id: payment.id,
      confirmationUrl: payment.confirmation.confirmation_url,
    };
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(`Payment creation failed: ${err.message}`);
    }
    throw err;
  }
}

export async function getPaymentStatus(paymentId: string) {
  if (!process.env.YOOKASSA_SHOP_ID || !process.env.YOOKASSA_API_KEY) {
    throw new Error('YooKassa not configured');
  }

  const auth = Buffer.from(
    `${process.env.YOOKASSA_SHOP_ID}:${process.env.YOOKASSA_API_KEY}`,
  ).toString('base64');

  const response = await fetch(`${YOOKASSA_URL}/${paymentId}`, {
    headers: {
      Authorization: `Basic ${auth}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to get payment status');
  }

  const payment = await response.json();
  return {
    id: payment.id,
    status: payment.status,
    amount: payment.amount.value,
  };
}

export function verifyWebhook(
  signature: string,
  body: string,
): boolean {
  if (!process.env.YOOKASSA_API_KEY) return false;

  const hmac = crypto
    .createHmac('sha256', process.env.YOOKASSA_API_KEY)
    .update(body)
    .digest('base64');

  return hmac === signature;
}
