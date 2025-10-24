// 控制器：认证
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthService } from '../services/authService.js';

const service = new AuthService();

const registerSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(6).max(100),
  displayName: z.string().min(2).max(50),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password, displayName } = registerSchema.parse(req.body);
    const tokens = await service.register(email, password, displayName);
    res.status(201).json(tokens);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const tokens = await service.login(email, password);
    res.json(tokens);
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({ refreshToken: z.string().min(10) });
    const { refreshToken } = schema.parse(req.body);
    const tokens = await service.refresh(refreshToken);
    res.json(tokens);
  } catch (err) {
    next(err);
  }
}
