// 同步服务：提供离线操作的存取与接收
import { prisma } from '../lib/prisma.js';

export class SyncService {
  // 提交本地操作队列（批量）
  async submit(userId: string, ops: Array<{
    id: string;
    operationType: 'create' | 'update' | 'delete';
    entityType: 'task' | 'habit';
    entityId: string;
    payload: Record<string, any>;
    timestamp: string;
  }>) {
    const accepted: string[] = [];
    const rejected: Array<{ id: string; reason: string }> = [];

    for (const op of ops) {
      try {
        await prisma.syncOperation.create({
          data: {
            id: op.id,
            userId,
            operationType: op.operationType,
            entityType: op.entityType,
            entityId: op.entityId,
            payload: op.payload,
            timestamp: new Date(op.timestamp),
            synced: false,
            retryCount: 0,
          },
        });
        accepted.push(op.id);
      } catch (e: any) {
        rejected.push({ id: op.id, reason: e?.message || 'DB_ERROR' });
      }
    }
    return { accepted, rejected };
  }

  // 获取待同步操作（分页）
  async list(userId: string, limit = 50) {
    const rows = await prisma.syncOperation.findMany({
      where: { userId },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
    return rows.map(r => ({
      ...r,
      timestamp: r.timestamp.toISOString(),
      syncedAt: r.syncedAt?.toISOString() ?? null,
    }));
  }
}
