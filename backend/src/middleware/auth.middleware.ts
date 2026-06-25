import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import { AppDataSource } from '../config/datasource';
import { User } from '../entities/user.entity';
import { AppError } from '../exceptions/AppError';

const userRepository = AppDataSource.getRepository(User);

interface JwtPayload {
  userId: string;
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(
      new AppError(
        401,
        'Authentication token is missing'
      )
    );
  }

  const token = authHeader.replace('Bearer ', '');

  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET!
    ) as JwtPayload;

    const user = await userRepository.findOne({
      where: {
        id: payload.userId
      }
    });

    if (!user) {
      return next(
        new AppError(
          401,
          'User not found'
        )
      );
    }

    req.user = user;

    next();

  } catch {

    next(
      new AppError(
        401,
        'Invalid token'
      )
    );

  }
}