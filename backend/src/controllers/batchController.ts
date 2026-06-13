import { Request, Response, NextFunction } from 'express';
import { batchService } from '../services/batchService';
import { ApiResponse } from '../types';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class BatchController {
  async createBatch(req: Request, res: Response, next: NextFunction) {
    try {
      const { batchName, description, monthlyFee } = req.body;
      const batch = await batchService.createBatch(
        batchName,
        description,
        monthlyFee
      );

      if (req.admin) {
        await prisma.auditLog.create({
          data: {
            action: 'Create',
            entity: 'Batch',
            entityId: batch.id,
            details: JSON.stringify(batch),
            adminId: req.admin.id,
          },
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Batch created successfully',
        data: batch,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getBatches(req: Request, res: Response, next: NextFunction) {
    try {
      const batches = await batchService.getBatches();

      const response: ApiResponse = {
        success: true,
        message: 'Batches retrieved',
        data: batches,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async getBatchById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const batch = await batchService.getBatchById(id);

      const response: ApiResponse = {
        success: true,
        message: 'Batch retrieved',
        data: batch,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async getBatchStats(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const stats = await batchService.getBatchStats(id);

      const response: ApiResponse = {
        success: true,
        message: 'Batch statistics retrieved',
        data: stats,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateBatch(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = req.body;
      const batch = await batchService.updateBatch(id, data);

      if (req.admin) {
        await prisma.auditLog.create({
          data: {
            action: 'Update',
            entity: 'Batch',
            entityId: id,
            details: JSON.stringify(data),
            adminId: req.admin.id,
          },
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Batch updated successfully',
        data: batch,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteBatch(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await batchService.deleteBatch(id);

      if (req.admin) {
        await prisma.auditLog.create({
          data: {
            action: 'Delete',
            entity: 'Batch',
            entityId: id,
            details: JSON.stringify({ deletedAt: new Date() }),
            adminId: req.admin.id,
          },
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Batch deleted successfully',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const batchController = new BatchController();
