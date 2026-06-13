import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { ApiResponse } from '../types';
import { logger } from '../utils/logger';

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error('Error occurred', error);

  if (error instanceof AppError) {
    const response: ApiResponse = {
      success: false,
      message: error.message,
      error: error.message,
    };
    return res.status(error.statusCode).json(response);
  }

  const response: ApiResponse = {
    success: false,
    message: 'Internal Server Error',
    error: error.message,
  };
  res.status(500).json(response);
};
