// 基础校验工具（可替换为 zod）
import type { SyncOperationDTO } from './types.js';

export function isISODateString(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(.\d+)?Z$/.test(s);
}

export function validateSyncOp(op: SyncOperationDTO): void {
  if (!op.id) throw new Error('id 不能为空');
  if (!['create', 'update', 'delete'].includes(op.operationType)) throw new Error('operationType 非法');
  if (!['task', 'habit'].includes(op.entityType)) throw new Error('entityType 非法');
  if (!op.entityId) throw new Error('entityId 不能为空');
  if (!isISODateString(op.timestamp)) throw new Error('timestamp 必须为 ISO 字符串');
}
