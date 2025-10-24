// 领域模型：同步操作（跨平台离线同步队列）
export interface SyncOperation {
  id: string; // 唯一标识
  userId: string; // 所属用户
  operationType: 'create' | 'update' | 'delete'; // 操作类型
  entityType: 'task' | 'habit'; // 实体类型
  entityId: string; // 目标实体ID
  payload: Record<string, any>; // 操作载荷（差异或完整实体）
  timestamp: string; // ISO时间戳
  synced: boolean; // 是否已同步到服务器侧
  syncedAt?: string | null; // 同步完成时间
  retryCount: number; // 重试次数
}
