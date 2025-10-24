// 跨端共享类型定义
export type UUID = string;

export type EntityType = 'task' | 'habit';
export type OperationType = 'create' | 'update' | 'delete';

export interface SyncOperationDTO {
  id: UUID;
  operationType: OperationType;
  entityType: EntityType;
  entityId: UUID;
  payload: Record<string, any>;
  timestamp: string; // ISO 字符串
}

export interface SubmitResultDTO {
  accepted: UUID[];
  rejected: Array<{ id: UUID; reason: string }>;
}

export interface TaskDTO {
  id: UUID;
  title: string;
  description?: string | null;
  completed: boolean;
  completedAt?: string | null;
  dueDate: string; // yyyy-mm-dd
  priority: 'low' | 'medium' | 'high'; // 优先级（必填，默认 medium）
  tags: string[]; // 标签列表
  archived: boolean; // 是否已归档
  color?: string | null; // 任务颜色标识
  icon?: string | null; // 任务图标emoji
  createdAt: string;
  updatedAt: string;
  syncVersion: number;
}

export interface HabitDTO {
  id: UUID;
  name: string;
  description?: string | null;
  frequency: 'daily' | 'weekly' | 'custom';
  targetDays?: number[] | null;
  startDate: string; // yyyy-mm-dd
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  lastCompletedAt?: string | null;
  status: 'active' | 'paused' | 'archived'; // 习惯状态
  archived: boolean; // 是否已归档
  color?: string | null; // 习惯颜色标识
  icon?: string | null; // 习惯图标emoji
  createdAt: string;
  updatedAt: string;
  syncVersion: number;
}

export interface HabitCompletionDTO {
  id: UUID;
  habitId: UUID;
  userId: UUID;
  completedAt: string;
  completedDay: string; // yyyy-mm-dd
  notes?: string | null;
}
