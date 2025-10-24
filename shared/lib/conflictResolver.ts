// 冲突解决：默认使用版本优先或时间优先策略
export type ConflictPolicy = 'serverWins' | 'clientWins' | 'latestTimestamp';

export function resolve<T extends { syncVersion?: number; updatedAt?: string }>(
  local: T,
  server: T,
  policy: ConflictPolicy = 'latestTimestamp'
): T {
  if (policy === 'serverWins') return server;
  if (policy === 'clientWins') return local;
  // latestTimestamp
  const lt = local.updatedAt ? Date.parse(local.updatedAt) : 0;
  const st = server.updatedAt ? Date.parse(server.updatedAt) : 0;
  return st >= lt ? server : local;
}
