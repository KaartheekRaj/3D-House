import { Request, Response, NextFunction } from 'express';
import { paymentService } from '../services/paymentService';
import { whatsappService } from '../services/whatsappService';
import { ApiResponse } from '../types';
import { verifyRazorpaySignature } from '../utils/helpers';
import { config } from '../config';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export class PaymentController {
  async createPaymentOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const { studentId, parentId, amount, month } = req.body;

      const { payment, order } = await paymentService.createPaymentOrder(
        studentId,
        parentId,
        amount,
        new Date(month)
      );

      const response: ApiResponse = {
        success: true,
        message: 'Payment order created',
        data: {
          payment,
          razorpayOrder: order,
          razorpayKeyId: config.razorpayKeyId,
        },
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async verifyPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const { paymentId, razorpayPaymentId, razorpayOrderId, signature } =
        req.body;

      // Verify signature
      const isValid = verifyRazorpaySignature(
        razorpayOrderId,
        razorpayPaymentId,
        signature,
        config.razorpayKeySecret
      );

      if (!isValid) {
        return res.status(400).json({
          success: false,
          message: 'Invalid signature',
        });
      }

      const payment = await paymentService.verifyPayment(
        paymentId,
        razorpayPaymentId,
        razorpayOrderId,
        signature
      );

      // Send WhatsApp confirmation
      try {
        await whatsappService.sendPaymentConfirmation(
          payment.parent.whatsappNumber,
          `${payment.student.firstName} ${payment.student.lastName}`,
          new Date().toLocaleDateString(),
          payment.amount,
          'RCP-' + Date.now()
        );
      } catch (error) {
        logger.error('Failed to send WhatsApp confirmation', error);
      }

      const response: ApiResponse = {
        success: true,
        message: 'Payment verified successfully',
        data: payment,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async getPaymentHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const studentId = req.query.studentId as string;
      const skip = (page - 1) * limit;

      const { payments, total } = await paymentService.getPaymentHistory(
        studentId,
        skip,
        limit
      );

      const response: ApiResponse = {
        success: true,
        message: 'Payment history retrieved',
        data: {
          payments,
          pagination: {
            total,
            page,
            limit,
            pages: Math.ceil(total / limit),
          },
        },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async razorpayWebhook(req: Request, res: Response, next: NextFunction) {
    try {
      const { event, payload } = req.body;

      logger.info('Razorpay webhook received', { event });

      switch (event) {
        case 'payment.authorized':
          // Handle authorized payment
          break;
        case 'payment.failed':
          // Handle failed payment
          break;
        default:
          logger.warn('Unknown webhook event', { event });
      }

      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  }
}

export const paymentController = new PaymentController();
