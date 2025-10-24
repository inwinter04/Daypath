// 全局错误处理中间件（返回统一JSON格式，中文信息）
import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiError, badRequest, internal } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  // 参数校验错误
  if (err instanceof ZodError) {
    const e = badRequest('请求参数不合法', err.issues);
    return res.status(e.status).json({ code: e.code, message: e.message, details: e.details });
  }
  if (err instanceof ApiError) {
    return res.status(err.status).json({ code: err.code, message: err.message, details: err.details });
  }
  logger.error('unhandled.error', { err });
  const e = internal();
  return res.status(e.status).json({ code: e.code, message: e.message });
}
