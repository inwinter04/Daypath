// 控制器：习惯 - 完整功能版本
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { HabitService } from '../services/habitService.js';
import { ApiError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

// 频率枚举
const frequencyEnum = z.enum(['daily', 'weekly', 'custom']);
const statusEnum = z.enum(['active', 'paused', 'archived']);

// 创建习惯参数校验
const createSchema = z.object({
  name: z.string().min(1, '习惯名称不能为空').max(100, '习惯名称过长'),
  description: z.string().max(500, '描述过长').optional(),
  frequency: frequencyEnum.default('daily'),
  targetDays: z.array(z.number().int().min(0).max(6)).max(7).optional(),
  startDate: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, '颜色格式不正确').optional(),
  icon: z.string().max(10).optional(),
});

// 更新习惯参数校验
const updateSchema = z.object({
  name: z.string().min(1, '习惯名称不能为空').max(100, '习惯名称过长').optional(),
  description: z.string().max(500, '描述过长').optional(),
  frequency: frequencyEnum.optional(),
  targetDays: z.array(z.number().int().min(0).max(6)).max(7).optional(),
  status: statusEnum.optional(),
  archived: z.boolean().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, '颜色格式不正确').optional(),
  icon: z.string().max(10).optional(),
});

// 打卡参数校验
const completeSchema = z.object({
  notes: z.string().max(200, '备注过长').optional(),
});

// 撤销打卡参数校验
const uncompleteSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '日期格式不正确'),
});

const service = new HabitService();

// 创建习惯
export async function createHabit(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const parsed = createSchema.parse(req.body);
    const habit = await service.create(userId, parsed);
    logger.info('habit.create.success', { userId, habitId: habit.id, frequency: habit.frequency });
    res.status(201).json(habit);
  } catch (err) {
    next(err);
  }
}

// 查询习惯列表
export async function listHabits(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const items = await service.listByUser(userId);
    logger.info('habit.list.success', { userId, count: items.length });
    res.json(items);
  } catch (err) {
    next(err);
  }
}

// 更新习惯
export async function updateHabit(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const id = req.params.id;
    const parsed = updateSchema.parse(req.body);
    const habit = await service.update(userId, id, parsed);
    if (!habit) throw new ApiError(404, '未找到对应习惯');
    logger.info('habit.update.success', { userId, habitId: id, updates: Object.keys(parsed) });
    res.json(habit);
  } catch (err) {
    next(err);
  }
}

// 删除习惯
export async function deleteHabit(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const id = req.params.id;
    await service.remove(userId, id);
    logger.info('habit.delete.success', { userId, habitId: id });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

// 打卡
export async function completeHabit(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const id = req.params.id;
    const parsed = completeSchema.parse(req.body || {});
    const updated = await service.complete(userId, id, parsed.notes);
    if (!updated) throw new ApiError(404, '未找到对应习惯');
    logger.info('habit.complete.success', { userId, habitId: id });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

// 撤销打卡
export async function uncompleteHabit(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const id = req.params.id;
    const parsed = uncompleteSchema.parse(req.body);
    const updated = await service.uncomplete(userId, id, parsed.date);
    if (!updated) throw new ApiError(404, '未找到对应习惯');
    logger.info('habit.uncomplete.success', { userId, habitId: id, date: parsed.date });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

// 获取打卡历史
export async function getCompletions(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const id = req.params.id;
    const limit = parseInt(req.query.limit as string) || 100;
    const completions = await service.getCompletions(userId, id, limit);
    logger.info('habit.completions.success', { userId, habitId: id, count: completions.length });
    res.json(completions);
  } catch (err) {
    next(err);
  }
}

// 检查今天是否已打卡
export async function checkTodayCompletion(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const id = req.params.id;
    const isCompleted = await service.isCompletedToday(userId, id);
    res.json({ isCompleted });
  } catch (err) {
    next(err);
  }
}
