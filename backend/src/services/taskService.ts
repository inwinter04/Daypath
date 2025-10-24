// 任务服务：PostgreSQL（Prisma）实现
import { prisma } from '../lib/prisma.js';
import type { NewTask, UpdateTask } from '../models/Task.js';

export interface TaskDTO {
  id: string;
  userId: string;
  title: string;
  description?: string;
  completed: boolean;
  completedAt: string | null;
  dueDate: string; // YYYY-MM-DD
  priority: 'low' | 'medium' | 'high';
  tags: string[];
  archived: boolean;
  color?: string;
  icon?: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  syncVersion: number;
}

function toDTO(t: any): TaskDTO {
  return {
    id: t.id,
    userId: t.userId,
    title: t.title,
    description: t.description ?? undefined,
    completed: t.completed,
    completedAt: t.completedAt ? new Date(t.completedAt).toISOString() : null,
    dueDate: new Date(t.dueDate).toISOString().slice(0, 10),
    priority: (t.priority || 'medium') as 'low' | 'medium' | 'high',
    tags: t.tags || [],
    archived: t.archived || false,
    color: t.color ?? undefined,
    icon: t.icon ?? undefined,
    createdAt: new Date(t.createdAt).toISOString(),
    updatedAt: new Date(t.updatedAt).toISOString(),
    syncVersion: t.syncVersion ?? 0,
  };
}

class TaskService {
  // 创建任务
  async create(userId: string, input: NewTask): Promise<TaskDTO> {
    const now = new Date();
    const due = input.dueDate ? new Date(input.dueDate) : now;
    const created = await prisma.task.create({
      data: {
        userId,
        title: input.title,
        description: input.description,
        completed: false,
        completedAt: null,
        dueDate: due,
        priority: input.priority || 'medium',
        tags: input.tags || [],
        archived: false,
        color: input.color,
        icon: input.icon,
        syncVersion: 0,
      },
    });
    return toDTO(created);
  }

  // 按用户查询
  async listByUser(userId: string): Promise<TaskDTO[]> {
    const rows = await prisma.task.findMany({
      where: { userId },
      orderBy: [{ dueDate: 'asc' }, { createdAt: 'desc' }],
    });
    return rows.map(toDTO);
  }

  // 更新任务
  async update(
    userId: string,
    id: string,
    patch: UpdateTask
  ): Promise<TaskDTO | null> {
    const found = await prisma.task.findFirst({ where: { id, userId } });
    if (!found) return null;
    
    const now = new Date();
    const updateData: any = {
      syncVersion: (found.syncVersion ?? 0) + 1,
    };

    // 更新字段
    if (patch.title !== undefined) updateData.title = patch.title;
    if (patch.description !== undefined) updateData.description = patch.description;
    if (patch.dueDate !== undefined) updateData.dueDate = new Date(patch.dueDate);
    if (patch.priority !== undefined) updateData.priority = patch.priority;
    if (patch.tags !== undefined) updateData.tags = patch.tags;
    if (patch.archived !== undefined) updateData.archived = patch.archived;
    if (patch.color !== undefined) updateData.color = patch.color;
    if (patch.icon !== undefined) updateData.icon = patch.icon;

    // 处理完成状态
    if (patch.completed !== undefined) {
      updateData.completed = patch.completed;
      updateData.completedAt = patch.completed ? now : null;
    }

    const updated = await prisma.task.update({
      where: { id },
      data: updateData,
    });
    
    return toDTO(updated);
  }

  // 删除
  async remove(userId: string, id: string): Promise<void> {
    await prisma.task.deleteMany({ where: { id, userId } });
  }
}

export { TaskService };
