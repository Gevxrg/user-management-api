import jwt from 'jsonwebtoken';
import { Request, Response } from "express";
import { JWT_SECRET } from '..';

export const chechToken = (req: any, res: Response, next: Function) => {
  const token = req.headers.token;

  if (!token) {
    return res.status(401).send('No token');
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as { userId: string };
    res.locals.userId = payload.userId;
    next();
  } catch {
    return res.status(401).send('Invalid token');
  }
};
