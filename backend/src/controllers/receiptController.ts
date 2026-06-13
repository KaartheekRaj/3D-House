import { Request, Response, NextFunction } from 'express';
import { receiptService } from '../services/receiptService';
import { ApiResponse } from '../types';

export class ReceiptController {
  async generateReceipt(req: Request, res: Response, next: NextFunction) {
    try {
      const { paymentId } = req.params;
      const pdfBuffer = await receiptService.generateReceiptPDF(paymentId);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="Receipt-${Date.now()}.pdf"`
      );
      res.send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  }

  async getReceiptHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const { studentId } = req.params;
      const receipts = await receiptService.getReceiptHistory(studentId);

      const response: ApiResponse = {
        success: true,
        message: 'Receipt history retrieved',
        data: receipts,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const receiptController = new ReceiptController();
