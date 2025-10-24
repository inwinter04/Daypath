// 同步服务单元测试：模拟 Prisma
import { SyncService } from '../services/syncService.js';

jest.mock('../lib/prisma.js', () => ({
  prisma: {
    syncOperation: {
      create: jest.fn(async () => ({})),
      findMany: jest.fn(async () => ([{
        id: '1', userId: 'u1', operationType: 'create', entityType: 'task', entityId: 't1', payload: {},
        timestamp: new Date('2025-10-20T10:00:00Z'), synced: false, retryCount: 0, syncedAt: null
      }]))
    }
  }
}));

describe('SyncService', () => {
  const svc = new SyncService();

  it('submit 应接受与拒绝部分操作', async () => {
    const result = await svc.submit('u1', [{
      id: 'op-1', operationType: 'create', entityType: 'task', entityId: 't1', payload: {}, timestamp: '2025-10-20T10:00:00Z'
    }]);
    expect(result.accepted).toContain('op-1');
    expect(Array.isArray(result.rejected)).toBeTruthy();
  });

  it('list 返回已格式化的时间字段', async () => {
    const rows = await svc.list('u1', 10);
    expect(rows[0].timestamp).toMatch('2025-10-20T10:00:00.000Z');
  });
});
