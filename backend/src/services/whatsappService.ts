import axios from 'axios';
import { config } from '../config';
import { logger } from '../utils/logger';

interface WhatsAppMessage {
  messaging_product: string;
  recipient_type: string;
  to: string;
  type: string;
  text?: {
    body: string;
  };
}

export class WhatsAppService {
  private businessAccountId = config.whatsappBusinessAccountId;
  private accessToken = config.whatsappAccessToken;
  private phoneNumberId = config.whatsappPhoneNumberId;
  private apiUrl = `https://graph.instagram.com/v18.0/${this.businessAccountId}/messages`;

  async sendMessage(phoneNumber: string, message: string): Promise<boolean> {
    try {
      const payload: WhatsAppMessage = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: phoneNumber,
        type: 'text',
        text: {
          body: message,
        },
      };

      const response = await axios.post(this.apiUrl, payload, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      logger.info('WhatsApp message sent successfully', {
        phoneNumber,
        messageId: response.data.messages[0].id,
      });

      return true;
    } catch (error) {
      logger.error('Failed to send WhatsApp message', error);
      return false;
    }
  }

  sendPaymentReminder(
    phoneNumber: string,
    studentName: string,
    currentMonth: string,
    paymentLink: string
  ): Promise<boolean> {
    const message = `Gentle Reminder,\n\nPlease pay the fee for ${currentMonth}.\n\nIf you have already paid, kindly ignore this message.\n\nPayment Link: ${paymentLink}`;
    return this.sendMessage(phoneNumber, message);
  }

  sendPaymentConfirmation(
    phoneNumber: string,
    studentName: string,
    month: string,
    amount: number,
    receiptNumber: string
  ): Promise<boolean> {
    const message = `Dear Parent,\n\nPayment received successfully.\n\nStudent: ${studentName}\nMonth: ${month}\nAmount: ₹${amount}\n\nReceipt Number: ${receiptNumber}\n\nThank you.`;
    return this.sendMessage(phoneNumber, message);
  }
}

export const whatsappService = new WhatsAppService();
