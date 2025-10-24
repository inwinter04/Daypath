// 前端服务：习惯API调用（支持离线入队）- 完整功能版本
import type { HabitDTO, HabitCompletionDTO } from '../../../shared/lib/types.js';
import { apiFetch } from './http.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/v1';

// 查询习惯列表
export async function listHabits(): Promise<HabitDTO[]> {
  const res = await apiFetch(`${API_BASE}/habits`);
  return res.json();
}

// 创建习惯
export async function createHabit(data: {
  name: string;
  description?: string;
  frequency: 'daily' | 'weekly' | 'custom';
  targetDays?: number[];
  startDate?: string;
  color?: string;
  icon?: string;
}): Promise<HabitDTO> {
  const simulate: HabitDTO = {
    id: 'local-' + Math.random().toString(36).slice(2),
    userId: 'demo-user',
    name: data.name,
    description: data.description,
    frequency: data.frequency,
    targetDays: data.targetDays,
    startDate: data.startDate || new Date().toISOString().slice(0, 10),
    currentStreak: 0,
    longestStreak: 0,
    totalCompletions: 0,
    status: 'active',
    archived: false,
    color: data.color,
    icon: data.icon,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    syncVersion: 0,
  } as any;

  try {
    const res = await apiFetch(`${API_BASE}/habits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      enqueueOnFail: true,
      simulate,
    } as any);
    return res.json();
  } catch (e) {
    const { enqueueOp } = await import('../lib/syncManager.js');
    enqueueOp({
      id: 'op-' + Math.random().toString(36).slice(2),
      operationType: 'create',
      entityType: 'habit',
      entityId: simulate.id,
      payload: data,
      timestamp: new Date().toISOString(),
    });
    return simulate;
  }
}

// 更新习惯
export async function updateHabit(id: string, data: {
  name?: string;
  description?: string;
  frequency?: 'daily' | 'weekly' | 'custom';
  targetDays?: number[];
  status?: 'active' | 'paused' | 'archived';
  archived?: boolean;
  color?: string;
  icon?: string;
}): Promise<HabitDTO> {
  try {
    const res = await apiFetch(`${API_BASE}/habits/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      enqueueOnFail: true,
    } as any);
    return res.json();
  } catch (e) {
    const { enqueueOp } = await import('../lib/syncManager.js');
    enqueueOp({
      id: 'op-' + Math.random().toString(36).slice(2),
      operationType: 'update',
      entityType: 'habit',
      entityId: id,
      payload: data,
      timestamp: new Date().toISOString(),
    });
    return { id } as any;
  }
}

// 删除习惯
export async function deleteHabit(id: string): Promise<void> {
  try {
    await apiFetch(`${API_BASE}/habits/${id}`, { method: 'DELETE', enqueueOnFail: true } as any);
  } catch (e) {
    const { enqueueOp } = await import('../lib/syncManager.js');
    enqueueOp({
      id: 'op-' + Math.random().toString(36).slice(2),
      operationType: 'delete',
      entityType: 'habit',
      entityId: id,
      payload: {},
      timestamp: new Date().toISOString(),
    });
  }
}

// 打卡
export async function completeHabit(id: string, notes?: string): Promise<HabitDTO> {
  const res = await apiFetch(`${API_BASE}/habits/${id}/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ notes }),
  });
  return res.json();
}

// 撤销打卡
export async function uncompleteHabit(id: string, date: string): Promise<HabitDTO> {
  const res = await apiFetch(`${API_BASE}/habits/${id}/uncomplete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date }),
  });
  return res.json();
}

// 获取打卡历史
export async function getCompletions(id: string, limit: number = 100): Promise<HabitCompletionDTO[]> {
  const res = await apiFetch(`${API_BASE}/habits/${id}/completions?limit=${limit}`);
  return res.json();
}

// 检查今天是否已打卡
export async function checkTodayCompletion(id: string): Promise<boolean> {
  const res = await apiFetch(`${API_BASE}/habits/${id}/check-today`);
  const data = await res.json();
  return data.isCompleted;
}
