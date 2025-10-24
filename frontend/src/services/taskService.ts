// 前端服务：任务API调用（支持离线入队）
import type { TaskDTO } from '../../../shared/lib/types.js';
import { apiFetch } from './http.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/v1';

export async function listTasks(): Promise<TaskDTO[]> {
  const res = await apiFetch(`${API_BASE}/tasks`);
  return res.json();
}

export async function createTask(data: { title: string; description?: string; dueDate?: string; priority?: 'low' | 'medium' | 'high'; tags?: string[] }): Promise<TaskDTO> {
  const simulate: TaskDTO = {
    id: 'local-' + Math.random().toString(36).slice(2),
    userId: 'demo-user',
    title: data.title,
    description: data.description,
    completed: false,
    completedAt: null,
    dueDate: data.dueDate || new Date().toISOString().slice(0, 10),
    priority: data.priority || 'medium',
    tags: data.tags || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    syncVersion: 0,
  } as any;
  try {
    const res = await apiFetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      enqueueOnFail: true,
      simulate,
    } as any);
    return res.json();
  } catch (e) {
    // 离线入队：create-task 操作
    const { enqueueOp } = await import('../lib/syncManager.js');
    enqueueOp({
      id: 'op-' + Math.random().toString(36).slice(2),
      operationType: 'create',
      entityType: 'task',
      entityId: simulate.id,
      payload: data,
      timestamp: new Date().toISOString(),
    });
    return simulate;
  }
}

export async function updateTask(id: string, patch: Partial<Pick<TaskDTO, 'title' | 'description' | 'completed' | 'dueDate' | 'priority' | 'tags'>> | { archived?: boolean }): Promise<TaskDTO> {
  try {
    const res = await apiFetch(`${API_BASE}/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
      enqueueOnFail: true,
    } as any);
    return res.json();
  } catch (e) {
    // 离线入队：update-task 操作
    const { enqueueOp } = await import('../lib/syncManager.js');
    enqueueOp({
      id: 'op-' + Math.random().toString(36).slice(2),
      operationType: 'update',
      entityType: 'task',
      entityId: id,
      payload: patch,
      timestamp: new Date().toISOString(),
    });
    // 返回一个本地“合并”模拟：调用方通常会用服务器返回值覆盖，此处仅返回最简占位
    return { id, title: patch.title || '', description: patch.description, completed: !!patch.completed, completedAt: null, dueDate: patch.dueDate || new Date().toISOString().slice(0,10), priority: patch.priority || 'medium', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), syncVersion: 0 } as any;
  }
}

export async function deleteTask(id: string): Promise<void> {
  try {
    await apiFetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE', enqueueOnFail: true } as any);
  } catch (e) {
    // 离线入队：delete-task 操作
    const { enqueueOp } = await import('../lib/syncManager.js');
    enqueueOp({
      id: 'op-' + Math.random().toString(36).slice(2),
      operationType: 'delete',
      entityType: 'task',
      entityId: id,
      payload: {},
      timestamp: new Date().toISOString(),
    });
  }
}
