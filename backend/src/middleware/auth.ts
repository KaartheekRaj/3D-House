import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { AuthenticationError } from '../utils/errors';

declare global {
  namespace Express {
    interface Request {
      admin?: {
        id: string;
        email: string;
        role: string;
      };
    }
  }
}

export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new AuthenticationError('No token provided');
    }

    const decoded = jwt.verify(token, config.jwtSecret) as any;
    req.admin = decoded;
    next();
  } catch (error) {
    next(new AuthenticationError('Invalid token'));
  }
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.admin) {
    return next(new AuthenticationError('Admin authentication required'));
  }
  if (req.admin.role !== 'admin') {
    return next(new AuthenticationError('Admin role required'));
  }
  next();
};
