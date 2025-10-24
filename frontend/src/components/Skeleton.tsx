// 加载骨架屏组件
import React from 'react';

export function SkeletonLine({ width = '100%' }: { width?: string }) {
  return <div className="skeleton" style={{ width }} aria-hidden="true" />;
}

export function SkeletonList({ count = 4 }: { count?: number }) {
  return (
    <ul className="list" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i} className="item">
          <SkeletonLine width="30%" />
          <SkeletonLine width="20%" />
        </li>
      ))}
    </ul>
  );
}
