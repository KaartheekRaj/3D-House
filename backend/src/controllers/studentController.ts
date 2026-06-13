import { Request, Response, NextFunction } from 'express';
import { studentService } from '../services/studentService';
import { ApiResponse, StudentCreateInput } from '../types';
import { logger } from '../utils/logger';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class StudentController {
  async createStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const data: StudentCreateInput = req.body;
      const student = await studentService.createStudent(data);

      // Log audit
      if (req.admin) {
        await prisma.auditLog.create({
          data: {
            action: 'Create',
            entity: 'Student',
            entityId: student.id,
            details: JSON.stringify(student),
            adminId: req.admin.id,
          },
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Student created successfully',
        data: student,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getStudents(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const batchId = req.query.batchId as string;
      const skip = (page - 1) * limit;

      const { students, total } = await studentService.getStudents(
        batchId,
        skip,
        limit
      );

      const response: ApiResponse = {
        success: true,
        message: 'Students retrieved',
        data: {
          students,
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

  async getStudentById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const student = await studentService.getStudentById(id);

      const response: ApiResponse = {
        success: true,
        message: 'Student retrieved',
        data: student,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = req.body;
      const student = await studentService.updateStudent(id, data);

      // Log audit
      if (req.admin) {
        await prisma.auditLog.create({
          data: {
            action: 'Update',
            entity: 'Student',
            entityId: id,
            details: JSON.stringify(data),
            adminId: req.admin.id,
          },
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Student updated successfully',
        data: student,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await studentService.deleteStudent(id);

      // Log audit
      if (req.admin) {
        await prisma.auditLog.create({
          data: {
            action: 'Delete',
            entity: 'Student',
            entityId: id,
            details: JSON.stringify({ deletedAt: new Date() }),
            adminId: req.admin.id,
          },
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Student deleted successfully',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const studentController = new StudentController();
