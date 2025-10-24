// 简化认证中间件：优先读取Authorization，否则回退到演示用户
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';

export function auth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header) {
    return res.status(401).json({ message: '未认证：缺少令牌' });
  }
  const token = header.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, config.jwtSecret) as any;
    (req as any).userId = payload.sub as string;
    next();
  } catch {
    return res.status(401).json({ message: '身份验证失败或令牌已过期' });
  }
}
