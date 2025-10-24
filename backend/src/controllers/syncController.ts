// 控制器：同步
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { SyncService } from '../services/syncService.js';
import { logger } from '../lib/logger.js';

const submitSchema = z.array(
  z.object({
    id: z.string().min(1),
    operationType: z.enum(['create', 'update', 'delete']),
    entityType: z.enum(['task', 'habit']),
    entityId: z.string().min(1),
    payload: z.record(z.any()),
    timestamp: z.string().min(1),
  })
);

const service = new SyncService();

export async function listOperations(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const limit = Number(req.query.limit || 50);
    const operations = await service.list(userId, limit);
    logger.info('sync.list.success', { userId, limit, count: operations.length });
    res.json({ operations });
  } catch (err) {
    next(err);
  }
}

export async function submitOperations(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const parsed = submitSchema.parse(req.body);
    const result = await service.submit(userId, parsed);
    logger.info('sync.submit.accepted', { userId, accepted: result.accepted.length, rejected: result.rejected.length });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}
