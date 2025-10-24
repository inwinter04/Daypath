// 控制器：仪表盘
import { Request, Response, NextFunction } from 'express';
import { DashboardService } from '../services/dashboardService.js';
import { logger } from '../lib/logger.js';

const service = new DashboardService();

export async function getToday(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const data = await service.today(userId);
    logger.info('dashboard.today.success', { userId, tasks: data.tasks?.length ?? 0, habits: data.habits?.length ?? 0 });
    res.json(data);
  } catch (err) {
    next(err);
  }
}
