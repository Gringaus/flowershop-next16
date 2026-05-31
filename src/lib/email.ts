import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendOrderConfirmation(
  email: string,
  orderId: number,
  customerName: string,
  items: Array<{ name: string; qty: number; price: number }>,
  total: number,
  deliveryDate: string,
) {
  if (!resend) {
    console.log('[EMAIL] Resend not configured, skipping email send');
    return;
  }

  const itemsHtml = items
    .map((item) => `<tr><td>${item.name}</td><td>${item.qty}</td><td>${item.price}₽</td></tr>`)
    .join('');

  const html = `
    <h2>Заказ №${orderId} подтвержден!</h2>
    <p>Привет, ${customerName}!</p>
    <p>Спасибо за заказ. Вот детали:</p>

    <table style="width: 100%; border-collapse: collapse;">
      <tr style="border-bottom: 1px solid #ccc;">
        <th style="padding: 8px; text-align: left;">Товар</th>
        <th style="padding: 8px; text-align: left;">Кол-во</th>
        <th style="padding: 8px; text-align: left;">Цена</th>
      </tr>
      ${itemsHtml}
      <tr style="border-top: 2px solid #333;">
        <td colspan="2" style="padding: 8px; font-weight: bold;">Итого:</td>
        <td style="padding: 8px; font-weight: bold;">${total}₽</td>
      </tr>
    </table>

    <p><strong>Дата доставки:</strong> ${deliveryDate}</p>

    <p>Вы можете отследить статус заказа по номеру телефона на нашем сайте.</p>

    <p>Спасибо! 🌿</p>
  `;

  try {
    await resend.emails.send({
      from: 'noreply@flower-shop.ru',
      to: email,
      subject: `Заказ №${orderId} подтвержден`,
      html,
    });
  } catch (err) {
    console.error('[EMAIL] Failed to send confirmation:', err);
  }
}

export async function sendOrderStatusUpdate(
  email: string,
  orderId: number,
  status: string,
  statusLabel: string,
) {
  if (!resend) return;

  const html = `
    <h2>Статус заказа №${orderId} обновлён</h2>
    <p><strong>${statusLabel}</strong></p>
    <p>Вы можете отследить статус на нашем сайте.</p>
  `;

  try {
    await resend.emails.send({
      from: 'noreply@flower-shop.ru',
      to: email,
      subject: `Заказ №${orderId}: ${statusLabel}`,
      html,
    });
  } catch (err) {
    console.error('[EMAIL] Failed to send status update:', err);
  }
}

export async function sendAdminNotification(
  customerName: string,
  phone: string,
  orderId: number,
  total: number,
  itemCount: number,
) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail || !resend) return;

  const html = `
    <h2>Новый заказ №${orderId}</h2>
    <p><strong>Клиент:</strong> ${customerName}</p>
    <p><strong>Телефон:</strong> ${phone}</p>
    <p><strong>Сумма:</strong> ${total}₽</p>
    <p><strong>Товаров:</strong> ${itemCount}</p>
    <p>Перейдите в панель управления для обработки.</p>
  `;

  try {
    await resend.emails.send({
      from: 'noreply@flower-shop.ru',
      to: adminEmail,
      subject: `[Новый заказ] №${orderId} - ${total}₽`,
      html,
    });
  } catch (err) {
    console.error('[EMAIL] Failed to send admin notification:', err);
  }
}
