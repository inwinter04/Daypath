// 空态组件（可用于任务/习惯列表为空时）
import React from 'react';
import { IconBolt } from './Icons.js';

export default function Empty({ title, helper }: { title: string; helper?: string }) {
  return (
    <div role="status" aria-live="polite" style={{ textAlign: 'center', padding: '16px 0', color: 'var(--text-secondary)' }}>
      <IconBolt style={{ opacity: 0.6 }} />
      <div style={{ fontWeight: 600, marginTop: 8 }}>{title}</div>
      {helper && <div style={{ marginTop: 4 }} className="helper">{helper}</div>}
    </div>
  );
}
