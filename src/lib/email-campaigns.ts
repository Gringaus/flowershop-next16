import { prisma } from '@/lib/db';
import { logger } from './logger';

// Types for email campaigns
export interface EmailCampaign {
  id: string;
  name: string;
  subject: string;
  content: string;
  recipientList: string[]; // customer phones
  sentAt?: Date;
  openCount?: number;
  clickCount?: number;
}

// Abandoned cart campaign
export async function sendAbandonedCartEmails() {
  try {
    // Find orders in cart for more than 24 hours (for future: when we have session tracking)
    logger.info('Checking for abandoned carts...');
    // Implementation would need session/cart tracking in database
  } catch (err) {
    logger.error('Error in abandoned cart campaign', err);
  }
}

// Birthday/anniversary campaign
export async function sendBirthdayEmails() {
  try {
    // Future: would need customer birthdate in database
    logger.info('Checking for birthdays...');
  } catch (err) {
    logger.error('Error in birthday campaign', err);
  }
}

// Win-back campaign for inactive customers
export async function sendWinBackCampaign(daysInactive: number = 30) {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysInactive);

    const inactiveCustomers = await prisma.order.groupBy({
      by: ['phone'],
      where: {
        createdAt: { lt: cutoffDate },
      },
      _max: { createdAt: true },
      having: {
        createdAt: { _max: { lt: cutoffDate } },
      },
    });

    logger.info(`Found ${inactiveCustomers.length} inactive customers`, {
      daysInactive,
    });

    // Would send campaign to these customers
  } catch (err) {
    logger.error('Error in win-back campaign', err);
  }
}

// Newsletter subscription management
export async function subscribeToNewsletter(email: string) {
  try {
    const existing = await prisma.newsletter.findUnique({
      where: { email },
    });

    if (existing && !existing.unsubscribedAt) {
      return { success: false, message: 'Already subscribed' };
    }

    if (existing && existing.unsubscribedAt) {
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
    return { success: true, message: 'Subscribed successfully' };
  } catch (err) {
    logger.error('Newsletter subscription error', err);
    return { success: false, message: 'Subscription failed' };
  }
}

export async function unsubscribeFromNewsletter(email: string) {
  try {
    await prisma.newsletter.update({
      where: { email },
      data: { unsubscribedAt: new Date() },
    });
    logger.info(`Newsletter unsubscription: ${email}`);
    return { success: true };
  } catch (err) {
    logger.error('Newsletter unsubscription error', err);
    return { success: false };
  }
}

// Get newsletter stats
export async function getNewsletterStats() {
  try {
    const total = await prisma.newsletter.count();
    const subscribed = await prisma.newsletter.count({
      where: { unsubscribedAt: null },
    });

    return {
      total,
      subscribed,
      unsubscribed: total - subscribed,
      conversionRate: total > 0 ? (subscribed / total) * 100 : 0,
    };
  } catch (err) {
    logger.error('Error getting newsletter stats', err);
    return { total: 0, subscribed: 0, unsubscribed: 0, conversionRate: 0 };
  }
}
