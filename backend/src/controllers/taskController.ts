// 控制器：任务
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { TaskService } from '../services/taskService.js';
import { ApiError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

// 优先级枚举
const priorityEnum = z.enum(['low', 'medium', 'high']);

// 创建任务参数校验
const createSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(200, '标题过长'),
  description: z.string().max(1000, '描述过长').optional(),
  dueDate: z.string().optional(),
  priority: priorityEnum.optional().default('medium'),
  tags: z.array(z.string().max(20)).max(10, '标签数量不能超过10个').optional(),
  color: z.string().max(20).optional(),
  icon: z.string().max(10).optional(),
});

// 更新任务参数校验
const updateSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(200, '标题过长').optional(),
  description: z.string().max(1000, '描述过长').optional(),
  completed: z.boolean().optional(),
  dueDate: z.string().optional(),
  priority: priorityEnum.optional(),
  tags: z.array(z.string().max(20)).max(10, '标签数量不能超过10个').optional(),
  archived: z.boolean().optional(),
  color: z.string().max(20).optional(),
  icon: z.string().max(10).optional(),
});

const service = new TaskService();

// 创建任务
export async function createTask(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const parsed = createSchema.parse(req.body);
    const task = await service.create(userId, parsed);
    logger.info('task.create.success', { userId, taskId: task.id, priority: task.priority });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
}

// 查询任务列表
export async function listTasks(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const items = await service.listByUser(userId);
    res.json(items);
  } catch (err) {
    next(err);
  }
}

// 更新任务
export async function updateTask(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const id = req.params.id;
    const parsed = updateSchema.parse(req.body);
    const task = await service.update(userId, id, parsed);
    if (!task) throw new ApiError(404, '未找到对应任务');
    logger.info('task.update.success', { userId, taskId: id, updates: Object.keys(parsed) });
    res.json(task);
  } catch (err) {
    next(err);
  }
}

// 删除任务
export async function deleteTask(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).userId as string;
    const id = req.params.id;
    await service.remove(userId, id);
    logger.info('task.delete.success', { userId, taskId: id });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
