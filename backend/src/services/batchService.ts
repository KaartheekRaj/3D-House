import { PrismaClient } from '@prisma/client';
import { ConflictError, NotFoundError } from '../utils/errors';

const prisma = new PrismaClient();

export class BatchService {
  async createBatch(
    batchName: string,
    description?: string,
    monthlyFee: number = 0
  ) {
    const existingBatch = await prisma.batch.findUnique({
      where: { batchName },
    });

    if (existingBatch) {
      throw new ConflictError(`Batch ${batchName} already exists`);
    }

    const batch = await prisma.batch.create({
      data: {
        batchName,
        description,
        monthlyFee,
      },
    });

    return batch;
  }

  async getBatches() {
    return prisma.batch.findMany({
      include: {
        students: true,
      },
    });
  }

  async getBatchById(id: string) {
    const batch = await prisma.batch.findUnique({
      where: { id },
      include: {
        students: true,
      },
    });

    if (!batch) {
      throw new NotFoundError('Batch not found');
    }

    return batch;
  }

  async updateBatch(id: string, data: any) {
    const batch = await prisma.batch.update({
      where: { id },
      data,
      include: {
        students: true,
      },
    });

    return batch;
  }

  async deleteBatch(id: string) {
    await prisma.batch.delete({
      where: { id },
    });
  }

  async getBatchStats(batchId: string) {
    const batch = await this.getBatchById(batchId);
    const monthlyFees = await prisma.monthlyFee.findMany({
      where: {
        batchId,
        month: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    });

    const totalStudents = batch.students.length;
    const paidStudents = monthlyFees.filter(
      (fee) => fee.status === 'Paid'
    ).length;
    const pendingStudents = monthlyFees.filter(
      (fee) => fee.status === 'Pending'
    ).length;
    const monthlyCollection = monthlyFees
      .filter((fee) => fee.status === 'Paid')
      .reduce((sum, fee) => sum + fee.amount, 0);

    return {
      batchId,
      batchName: batch.batchName,
      totalStudents,
      paidStudents,
      pendingStudents,
      monthlyCollection,
    };
  }
}

export const batchService = new BatchService();
