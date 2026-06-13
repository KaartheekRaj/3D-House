import { PrismaClient } from '@prisma/client';
import { StudentCreateInput } from '../types';
import { generateStudentId } from '../utils/helpers';
import { NotFoundError, ConflictError } from '../utils/errors';

const prisma = new PrismaClient();

export class StudentService {
  async createStudent(data: StudentCreateInput) {
    // Check if parent exists
    let parent = await prisma.parent.findUnique({
      where: { email: data.email },
    });

    if (!parent) {
      parent = await prisma.parent.create({
        data: {
          fatherName: data.fatherName,
          motherName: data.motherName,
          email: data.email,
          mobileNumber: data.mobileNumber,
          whatsappNumber: data.whatsappNumber,
          address: data.address,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
        },
      });
    }

    const student = await prisma.student.create({
      data: {
        studentId: generateStudentId(),
        firstName: data.firstName,
        lastName: data.lastName,
        dateOfBirth: new Date(data.dateOfBirth),
        gender: data.gender,
        joiningDate: new Date(data.joiningDate),
        batchId: data.batchId,
        parentId: parent.id,
      },
      include: {
        batch: true,
        parent: true,
      },
    });

    return student;
  }

  async getStudents(batchId?: string, skip: number = 0, take: number = 10) {
    const where: any = {};
    if (batchId) where.batchId = batchId;

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        include: {
          batch: true,
          parent: true,
          payments: true,
        },
        skip,
        take,
      }),
      prisma.student.count({ where }),
    ]);

    return { students, total };
  }

  async getStudentById(id: string) {
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        batch: true,
        parent: true,
        payments: true,
        monthlyFees: true,
      },
    });

    if (!student) {
      throw new NotFoundError('Student not found');
    }

    return student;
  }

  async updateStudent(id: string, data: any) {
    const student = await prisma.student.update({
      where: { id },
      data,
      include: {
        batch: true,
        parent: true,
      },
    });

    return student;
  }

  async deleteStudent(id: string) {
    await prisma.student.delete({
      where: { id },
    });
  }

  async getStudentsByBatch(batchId: string) {
    return prisma.student.findMany({
      where: { batchId },
      include: {
        parent: true,
        monthlyFees: true,
      },
    });
  }
}

export const studentService = new StudentService();
