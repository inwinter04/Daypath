// 习惯服务：PostgreSQL（Prisma）实现 - 完整功能版本
import { prisma } from '../lib/prisma.js';
import type { NewHabit, UpdateHabit, HabitCompletion } from '../models/Habit.js';
import { calculateStreak } from '../lib/streakCalculator.js';

export interface HabitDTO {
  id: string;
  userId: string;
  name: string;
  description?: string | null;
  frequency: 'daily' | 'weekly' | 'custom';
  targetDays: number[];
  startDate: string;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  lastCompletedAt: string | null;
  status: 'active' | 'paused' | 'archived';
  archived: boolean;
  color?: string | null;
  icon?: string | null;
  createdAt: string;
  updatedAt: string;
  syncVersion: number;
}

export interface HabitCompletionDTO {
  id: string;
  habitId: string;
  userId: string;
  completedAt: string;
  completedDay: string;
  notes?: string | null;
}

// 转换 Prisma 对象为 DTO
function toDTO(h: any): HabitDTO {
  return {
    id: h.id,
    userId: h.userId,
    name: h.name,
    description: h.description,
    frequency: h.frequency as 'daily' | 'weekly' | 'custom',
    targetDays: h.targetDays || [],
    startDate: new Date(h.startDate).toISOString().slice(0, 10),
    currentStreak: h.currentStreak || 0,
    longestStreak: h.longestStreak || 0,
    totalCompletions: h.totalCompletions || 0,
    lastCompletedAt: h.lastCompletedAt ? new Date(h.lastCompletedAt).toISOString() : null,
    status: (h.status || 'active') as 'active' | 'paused' | 'archived',
    archived: h.archived || false,
    color: h.color,
    icon: h.icon,
    createdAt: new Date(h.createdAt).toISOString(),
    updatedAt: new Date(h.updatedAt).toISOString(),
    syncVersion: h.syncVersion || 0,
  };
}

function completionToDTO(c: any): HabitCompletionDTO {
  return {
    id: c.id,
    habitId: c.habitId,
    userId: c.userId,
    completedAt: new Date(c.completedAt).toISOString(),
    completedDay: new Date(c.completedDay).toISOString().slice(0, 10),
    notes: c.notes,
  };
}

export class HabitService {
  // 创建习惯
  async create(userId: string, input: NewHabit): Promise<HabitDTO> {
    const now = new Date();
    const start = input.startDate ? new Date(input.startDate) : now;
    const created = await prisma.habit.create({
      data: {
        userId,
        name: input.name,
        description: input.description,
        frequency: input.frequency,
        targetDays: input.targetDays || [],
        startDate: start,
        currentStreak: 0,
        longestStreak: 0,
        totalCompletions: 0,
        status: 'active',
        archived: false,
        color: input.color,
        icon: input.icon,
        syncVersion: 0,
      },
    });
    return toDTO(created);
  }

  // 按用户查询习惯列表
  async listByUser(userId: string): Promise<HabitDTO[]> {
    const rows = await prisma.habit.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }],
    });
    return rows.map(toDTO);
  }

  // 更新习惯
  async update(userId: string, habitId: string, patch: UpdateHabit): Promise<HabitDTO | null> {
    const found = await prisma.habit.findFirst({ where: { id: habitId, userId } });
    if (!found) return null;

    const updateData: any = {
      syncVersion: (found.syncVersion || 0) + 1,
    };

    if (patch.name !== undefined) updateData.name = patch.name;
    if (patch.description !== undefined) updateData.description = patch.description;
    if (patch.frequency !== undefined) updateData.frequency = patch.frequency;
    if (patch.targetDays !== undefined) updateData.targetDays = patch.targetDays;
    if (patch.status !== undefined) updateData.status = patch.status;
    if (patch.archived !== undefined) updateData.archived = patch.archived;
    if (patch.color !== undefined) updateData.color = patch.color;
    if (patch.icon !== undefined) updateData.icon = patch.icon;

    const updated = await prisma.habit.update({
      where: { id: habitId },
      data: updateData,
    });

    return toDTO(updated);
  }

  // 删除习惯
  async remove(userId: string, habitId: string): Promise<void> {
    // 先删除所有打卡记录
    await prisma.habitCompletion.deleteMany({ where: { habitId, userId } });
    // 再删除习惯
    await prisma.habit.deleteMany({ where: { id: habitId, userId } });
  }

  // 打卡
  async complete(userId: string, habitId: string, notes?: string): Promise<HabitDTO | null> {
    const habit = await prisma.habit.findFirst({ where: { id: habitId, userId } });
    if (!habit) return null;

    const now = new Date();
    const completedDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

    // 创建或更新打卡记录
    await prisma.habitCompletion.upsert({
      where: { habitId_completedDay: { habitId, completedDay } },
      update: { completedAt: now, notes },
      create: { habitId, userId, completedAt: now, completedDay, notes },
    });

    // 重新计算连续天数
    const all = await prisma.habitCompletion.findMany({
      where: { habitId },
      orderBy: { completedDay: 'asc' },
      select: { completedDay: true },
    });
    const dates = all.map(r => new Date(r.completedDay).toISOString().slice(0, 10));
    const { currentStreak, longestStreak } = calculateStreak({ dates });

    // 更新习惯统计
    const updated = await prisma.habit.update({
      where: { id: habitId },
      data: {
        currentStreak,
        longestStreak: Math.max(habit.longestStreak || 0, longestStreak),
        totalCompletions: all.length,
        lastCompletedAt: now,
        syncVersion: (habit.syncVersion || 0) + 1,
      },
    });

    return toDTO(updated);
  }

  // 撤销打卡（删除某一天的打卡记录）
  async uncomplete(userId: string, habitId: string, date: string): Promise<HabitDTO | null> {
    const habit = await prisma.habit.findFirst({ where: { id: habitId, userId } });
    if (!habit) return null;

    const completedDay = new Date(date + 'T00:00:00.000Z');

    // 删除打卡记录
    await prisma.habitCompletion.deleteMany({
      where: { habitId, userId, completedDay },
    });

    // 重新计算连续天数
    const all = await prisma.habitCompletion.findMany({
      where: { habitId },
      orderBy: { completedDay: 'asc' },
      select: { completedDay: true },
    });
    const dates = all.map(r => new Date(r.completedDay).toISOString().slice(0, 10));
    const { currentStreak, longestStreak } = dates.length > 0 ? calculateStreak({ dates }) : { currentStreak: 0, longestStreak: 0 };

    // 更新习惯统计
    const updated = await prisma.habit.update({
      where: { id: habitId },
      data: {
        currentStreak,
        longestStreak: Math.max(habit.longestStreak || 0, longestStreak),
        totalCompletions: all.length,
        lastCompletedAt: all.length > 0 ? new Date(all[all.length - 1].completedDay) : null,
        syncVersion: (habit.syncVersion || 0) + 1,
      },
    });

    return toDTO(updated);
  }

  // 获取打卡历史
  async getCompletions(userId: string, habitId: string, limit: number = 100): Promise<HabitCompletionDTO[]> {
    const completions = await prisma.habitCompletion.findMany({
      where: { habitId, userId },
      orderBy: { completedDay: 'desc' },
      take: limit,
    });

    return completions.map(completionToDTO);
  }

  // 获取某天的打卡记录
  async getCompletionByDay(userId: string, habitId: string, date: string): Promise<HabitCompletionDTO | null> {
    const completedDay = new Date(date + 'T00:00:00.000Z');
    const completion = await prisma.habitCompletion.findUnique({
      where: { habitId_completedDay: { habitId, completedDay } },
    });

    return completion ? completionToDTO(completion) : null;
  }

  // 检查今天是否已打卡
  async isCompletedToday(userId: string, habitId: string): Promise<boolean> {
    const now = new Date();
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    
    const completion = await prisma.habitCompletion.findUnique({
      where: { habitId_completedDay: { habitId, completedDay: today } },
    });

    return !!completion;
  }
}
