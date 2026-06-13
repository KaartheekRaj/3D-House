import { Request, Response, NextFunction } from 'express';
import { dashboardService } from '../services/dashboardService';
import { ApiResponse } from '../types';

export class DashboardController {
  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const month = req.query.month ? new Date(req.query.month as string) : undefined;
      const stats = await dashboardService.getDashboardStats(month);

      const response: ApiResponse = {
        success: true,
        message: 'Dashboard statistics retrieved',
        data: stats,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async getMonthlyTrends(req: Request, res: Response, next: NextFunction) {
    try {
      const months = parseInt(req.query.months as string) || 6;
      const trends = await dashboardService.getMonthlyTrends(months);

      const response: ApiResponse = {
        success: true,
        message: 'Monthly trends retrieved',
        data: trends,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const dashboardController = new DashboardController();
