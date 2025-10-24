// Habit 模型接口定义
export interface Habit {
  id: string;
  userId: string;
  name: string;
  description?: string;
  frequency: 'daily' | 'weekly' | 'custom';
  targetDays?: number[]; // 每周的目标天数（0=周日，6=周六）
  startDate: string;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  lastCompletedAt: string | null;
  status: 'active' | 'paused' | 'archived';
  archived: boolean;
  color?: string; // 习惯颜色标识（hex）
  icon?: string; // 习惯图标emoji
  createdAt: string;
  updatedAt: string;
  syncVersion: number;
}

export interface NewHabit {
  name: string;
  description?: string;
  frequency: 'daily' | 'weekly' | 'custom';
  targetDays?: number[];
  startDate?: string;
  color?: string;
  icon?: string;
}

export interface UpdateHabit {
  name?: string;
  description?: string;
  frequency?: 'daily' | 'weekly' | 'custom';
  targetDays?: number[];
  status?: 'active' | 'paused' | 'archived';
  archived?: boolean;
  color?: string;
  icon?: string;
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  userId: string;
  completedAt: string;
  completedDay: string;
  notes?: string;
}
