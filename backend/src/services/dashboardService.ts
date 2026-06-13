import { PrismaClient } from '@prisma/client';
import { DashboardStats, BatchStats } from '../types';

const prisma = new PrismaClient();

export class DashboardService {
  async getDashboardStats(month?: Date): Promise<DashboardStats> {
    const currentDate = month || new Date();
    const monthStart = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    );
    const monthEnd = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      0
    );

    // Get total students
    const totalStudents = await prisma.student.count();
    const activeStudents = await prisma.student.count({
      where: { status: 'Active' },
    });

    // Get revenue data
    const totalRevenue = await prisma.payment.aggregate({
      where: { status: 'Completed' },
      _sum: { amount: true },
    });

    // Get pending revenue
    const pendingPayments = await prisma.monthlyFee.aggregate({
      where: { status: 'Pending' },
      _sum: { amount: true },
    });

    // Get this month's collection
    const thisMonthCollection = await prisma.payment.aggregate({
      where: {
        status: 'Completed',
        transactionDate: {
          gte: monthStart,
          lte: monthEnd,
        },
      },
      _sum: { amount: true },
    });

    // Get batch statistics
    const batches = await prisma.batch.findMany({
      include: {
        students: true,
      },
    });

    const batchStats: BatchStats[] = await Promise.all(
      batches.map(async (batch) => {
        const monthlyFees = await prisma.monthlyFee.findMany({
          where: {
            batchId: batch.id,
            month: {
              gte: monthStart,
              lte: monthEnd,
            },
          },
        });

        return {
          batchId: batch.id,
          batchName: batch.batchName,
          totalStudents: batch.students.length,
          paidStudents: monthlyFees.filter((f) => f.status === 'Paid').length,
          pendingStudents: monthlyFees.filter((f) => f.status === 'Pending')
            .length,
          monthlyCollection: monthlyFees
            .filter((f) => f.status === 'Paid')
            .reduce((sum, f) => sum + f.amount, 0),
        };
      })
    );

    return {
      totalStudents,
      activeStudents,
      totalRevenue: totalRevenue._sum.amount || 0,
      pendingRevenue: pendingPayments._sum.amount || 0,
      thisMonthCollection: thisMonthCollection._sum.amount || 0,
      batchStats,
    };
  }

  async getMonthlyTrends(months: number = 6) {
    const trends = [];
    const now = new Date();

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0
      );

      const collection = await prisma.payment.aggregate({
        where: {
          status: 'Completed',
          transactionDate: {
            gte: date,
            lte: monthEnd,
          },
        },
        _sum: { amount: true },
      });

      trends.push({
        month: date.toLocaleDateString('en-US', {
          month: 'short',
          year: 'numeric',
        }),
        collection: collection._sum.amount || 0,
      });
    }

    return trends;
  }
}

export const dashboardService = new DashboardService();
