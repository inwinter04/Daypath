// 控制器：分析统计
import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from '../services/analyticsService.js';

const svc = new AnalyticsService();

export async function getTaskTrend7(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const data = await svc.taskTrend7(userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getHabitHeatmap7(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const data = await svc.habitHeatmap7(userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getHabitGithubHeatmap(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const days = parseInt(req.query.days as string) || 365;
    const data = await svc.habitGithubHeatmap(userId, days);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getDayCompletions(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const date = req.query.date as string;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: '日期格式不正确，应为 YYYY-MM-DD' });
    }
    const data = await svc.getDayCompletions(userId, date);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getWeeklyCompletionRate(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const data = await svc.weeklyCompletionRate(userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
