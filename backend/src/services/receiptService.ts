import { PrismaClient } from '@prisma/client';
import PDFDocument from 'pdfkit';
import { Readable } from 'stream';
import { generateReceiptNumber, formatCurrency, getMonthName } from '../utils/helpers';

const prisma = new PrismaClient();

export class ReceiptService {
  async generateReceiptPDF(
    paymentId: string,
    academyName: string = 'Natyam Dance Academy'
  ): Promise<Buffer> {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        student: {
          include: {
            batch: true,
            parent: true,
          },
        },
      },
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    // Create or get existing receipt
    let receipt = await prisma.receipt.findUnique({
      where: { paymentId },
    });

    if (!receipt) {
      receipt = await prisma.receipt.create({
        data: {
          receiptNumber: generateReceiptNumber(),
          amount: payment.amount,
          paymentDate: payment.transactionDate || new Date(),
          paymentId,
          studentId: payment.studentId,
        },
      });
    }

    return this.createPDFBuffer(
      receipt,
      payment,
      academyName
    );
  }

  private createPDFBuffer(
    receipt: any,
    payment: any,
    academyName: string
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          margin: 50,
          size: 'A4',
        });

        const chunks: Buffer[] = [];

        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        // Header
        doc.fontSize(24).font('Helvetica-Bold').text(academyName, { align: 'center' });
        doc.fontSize(10).font('Helvetica').text('Natyam Digital Collection', { align: 'center' });
        doc.moveDown(0.5);

        // Receipt Title and Number
        doc.fontSize(16).font('Helvetica-Bold').text('RECEIPT', { align: 'center' });
        doc.fontSize(10).text(`Receipt #: ${receipt.receiptNumber}`, { align: 'center' });
        doc.moveDown(1);

        // Divider
        doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
        doc.moveDown(0.5);

        // Receipt Details Section
        doc.fontSize(10).font('Helvetica-Bold').text('RECEIPT DETAILS');
        doc.fontSize(9).font('Helvetica');

        const detailsY = doc.y;
        doc.text(`Receipt Date: ${new Date(receipt.generatedAt).toLocaleDateString()}`);
        doc.text(`Payment Date: ${new Date(receipt.paymentDate).toLocaleDateString()}`);
        doc.moveDown(0.5);

        // Student Information
        doc.fontSize(10).font('Helvetica-Bold').text('STUDENT INFORMATION');
        doc.fontSize(9).font('Helvetica');
        doc.text(`Student Name: ${payment.student.firstName} ${payment.student.lastName}`);
        doc.text(`Student ID: ${payment.student.studentId}`);
        doc.text(`Batch: ${payment.student.batch.batchName}`);
        doc.moveDown(0.5);

        // Parent Information
        doc.fontSize(10).font('Helvetica-Bold').text('PARENT INFORMATION');
        doc.fontSize(9).font('Helvetica');
        doc.text(`Father Name: ${payment.student.parent.fatherName}`);
        doc.text(`Mother Name: ${payment.student.parent.motherName}`);
        doc.text(`Email: ${payment.student.parent.email}`);
        doc.text(`Mobile: ${payment.student.parent.mobileNumber}`);
        doc.moveDown(1);

        // Payment Information
        doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
        doc.moveDown(0.5);
        doc.fontSize(10).font('Helvetica-Bold').text('PAYMENT INFORMATION');
        doc.fontSize(9).font('Helvetica');
        doc.text(`Amount Paid: ${formatCurrency(payment.amount)}`);
        doc.text(`Payment Method: ${payment.paymentMethod || 'N/A'}`);
        doc.text(`Transaction ID: ${payment.razorpayPaymentId || 'N/A'}`);
        doc.text(`UTR Number: ${payment.utrNumber || 'N/A'}`);
        doc.moveDown(1);

        // Total Amount (highlighted)
        doc.rect(50, doc.y, 495, 40).fill('#f3f4f6');
        doc.fontSize(12).font('Helvetica-Bold').fillColor('#000000');
        doc.text(`Total Amount: ${formatCurrency(payment.amount)}`, 60, doc.y + 12, {
          width: 475,
        });
        doc.moveDown(2.5);

        // Footer
        doc.fontSize(9).font('Helvetica').text('Thank you for your payment!', { align: 'center' });
        doc.text('This is a computer-generated receipt.', { align: 'center' });

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  async getReceiptHistory(studentId: string) {
    return prisma.receipt.findMany({
      where: { studentId },
      include: {
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const receiptService = new ReceiptService();
