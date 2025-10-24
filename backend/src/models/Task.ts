// Task 模型接口定义
export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  completed: boolean;
  completedAt: string | null;
  dueDate: string;
  priority: 'low' | 'medium' | 'high'; // 优先级
  tags: string[]; // 标签列表
  archived: boolean; // 是否已归档
  color?: string; // 任务颜色标识
  icon?: string; // 任务图标emoji
  createdAt: string;
  updatedAt: string;
  syncVersion: number;
}

export interface NewTask {
  title: string;
  description?: string;
  dueDate?: string;
  priority?: 'low' | 'medium' | 'high'; // 优先级（默认 medium）
  tags?: string[]; // 标签列表
  color?: string; // 任务颜色标识
  icon?: string; // 任务图标emoji
}

export interface UpdateTask {
  title?: string;
  description?: string;
  dueDate?: string;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
  completed?: boolean;
  archived?: boolean;
  color?: string;
  icon?: string;
}
