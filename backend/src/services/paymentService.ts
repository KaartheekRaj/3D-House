import { PrismaClient } from '@prisma/client';
import Razorpay from 'razorpay';
import { config } from '../config';
import { generateOrderId } from '../utils/helpers';
import { NotFoundError, ConflictError } from '../utils/errors';

const prisma = new PrismaClient();

const razorpay = new Razorpay({
  key_id: config.razorpayKeyId,
  key_secret: config.razorpayKeySecret,
});

export class PaymentService {
  async createPaymentOrder(
    studentId: string,
    parentId: string,
    amount: number,
    month: Date
  ) {
    // Check if payment already exists for this month
    const existingFee = await prisma.monthlyFee.findUnique({
      where: {
        studentId_month: {
          studentId,
          month: new Date(month.getFullYear(), month.getMonth(), 1),
        },
      },
    });

    if (existingFee && existingFee.status === 'Paid') {
      throw new ConflictError(
        'Payment already made for this month'
      );
    }

    const orderId = generateOrderId();

    const order = await razorpay.orders.create({
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      receipt: orderId,
    });

    const payment = await prisma.payment.create({
      data: {
        razorpayOrderId: order.id,
        amount,
        status: 'Pending',
        studentId,
        parentId,
      },
    });

    return {
      payment,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
    };
  }

  async verifyPayment(
    paymentId: string,
    razorpayPaymentId: string,
    razorpayOrderId: string,
    signature: string
  ) {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new NotFoundError('Payment not found');
    }

    // Verify with Razorpay
    try {
      const paymentDetails = await razorpay.payments.fetch(razorpayPaymentId);

      if (paymentDetails.status !== 'captured') {
        throw new Error('Payment not captured');
      }

      const updatedPayment = await prisma.payment.update({
        where: { id: paymentId },
        data: {
          razorpayPaymentId,
          status: 'Completed',
          transactionDate: new Date(),
          paymentMethod: paymentDetails.method,
        },
        include: {
          student: true,
          parent: true,
        },
      });

      // Update monthly fee status
      const monthlyFee = await prisma.monthlyFee.findFirst({
        where: {
          studentId: payment.studentId,
          status: 'Pending',
        },
      });

      if (monthlyFee) {
        await prisma.monthlyFee.update({
          where: { id: monthlyFee.id },
          data: {
            status: 'Paid',
            paidDate: new Date(),
            paymentId: paymentId,
          },
        });
      }

      return updatedPayment;
    } catch (error) {
      await prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: 'Failed',
          failureReason: error instanceof Error ? error.message : 'Unknown error',
        },
      });
      throw error;
    }
  }

  async getPaymentHistory(studentId?: string, skip: number = 0, take: number = 10) {
    const where: any = { status: 'Completed' };
    if (studentId) where.studentId = studentId;

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          student: true,
          parent: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.payment.count({ where }),
    ]);

    return { payments, total };
  }
}

export const paymentService = new PaymentService();
