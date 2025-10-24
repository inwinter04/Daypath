// 领域模型：HabitCompletion（习惯完成记录）
export interface HabitCompletion {
  id: string; // 唯一标识
  habitId: string; // 习惯ID
  userId: string; // 用户ID
  completedAt: string; // 完成时间戳（ISO）
  notes?: string; // 备注
}
