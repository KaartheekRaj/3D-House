import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/authService';
import { ApiResponse } from '../types';

export class AuthController {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);

      const response: ApiResponse = {
        success: true,
        message: 'Login successful',
        data: result,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, name, phone } = req.body;
      const admin = await authService.register(email, password, name, phone);

      const response: ApiResponse = {
        success: true,
        message: 'Admin registered successfully',
        data: admin,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const response: ApiResponse = {
        success: true,
        message: 'Profile retrieved',
        data: req.admin,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();
