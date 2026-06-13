import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';
import { whatsappService } from './whatsappService';
import { config } from '../config';
import { logger } from '../utils/logger';
import { getMonthName } from '../utils/helpers';

const prisma = new PrismaClient();

export class NotificationScheduler {
  /**
   * Start notification scheduler
   * Sends reminders on 20th and 25th of every month
   */
  start() {
    logger.info('Starting notification scheduler');

    // Send reminders on 20th at 10:00 AM
    cron.schedule('0 10 20 * *', () => {
      this.sendPendingPaymentReminders('20th');
    });

    // Send reminders on 25th at 2:00 PM
    cron.schedule('0 14 25 * *', () => {
      this.sendPendingPaymentReminders('25th');
    });

    logger.info('Notification scheduler started');
  }

  private async sendPendingPaymentReminders(scheduledDay: string) {
    try {
      logger.info(`Sending payment reminders on ${scheduledDay}`);

      // Get all pending monthly fees
      const pendingFees = await prisma.monthlyFee.findMany({
        where: { status: 'Pending' },
        include: {
          student: {
            include: {
              parent: true,
              batch: true,
            },
          },
        },
      });

      if (pendingFees.length === 0) {
        logger.info('No pending fees to remind');
        return;
      }

      const currentMonth = getMonthName();
      const paymentLink = `${config.frontendUrl}/pay/${'{studentId}'}`;

      // Send reminders to each parent
      for (const fee of pendingFees) {
        try {
          const { student } = fee;
          const { parent } = student;

          // Send WhatsApp reminder
          const sent = await whatsappService.sendPaymentReminder(
            parent.whatsappNumber,
            `${student.firstName} ${student.lastName}`,
            currentMonth,
            paymentLink.replace('{studentId}', student.id)
          );

          // Log notification
          if (sent) {
            await prisma.notification.create({
              data: {
                type: 'Reminder',
                messageContent: `Payment reminder sent for ${currentMonth}`,
                status: 'Sent',
                sentAt: new Date(),
                parentId: parent.id,
              },
            });
            logger.info(`Reminder sent to ${parent.whatsappNumber}`);
          } else {
            await prisma.notification.create({
              data: {
                type: 'Reminder',
                messageContent: `Failed to send payment reminder for ${currentMonth}`,
                status: 'Failed',
                parentId: parent.id,
              },
            });
          }
        } catch (error) {
          logger.error('Failed to send reminder', error);
        }
      }

      logger.info(
        `Payment reminders sent to ${pendingFees.length} parents on ${scheduledDay}`
      );
    } catch (error) {
      logger.error('Error in notification scheduler', error);
    }
  }
}

export const notificationScheduler = new NotificationScheduler();
