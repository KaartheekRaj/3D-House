import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from '../utils/errors';

export const validateRequest =
  (schema: Joi.Schema) =>
  (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
    });

    if (error) {
      const messages = error.details
        .map((detail) => `${detail.path.join('.')}: ${detail.message}`)
        .join(', ');
      return next(new ValidationError(messages));
    }

    req.body = value;
    next();
  };
