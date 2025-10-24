// 简易环形图：完成率
import React from 'react';

interface Props {
  completed: number;
  total: number;
  size?: number;
}

export default function DonutChart({ completed, total, size = 160 }: Props) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const radius = size / 2 - 12;
  const circumference = 2 * Math.PI * radius;
  const dash = (pct / 100) * circumference;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 12, alignItems: 'center' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="完成率">
        <circle cx={size/2} cy={size/2} r={radius} stroke="rgba(0,0,0,0.08)" strokeWidth={12} fill="none" />
        <circle cx={size/2} cy={size/2} r={radius} stroke="#0a84ff" strokeWidth={12} fill="none" strokeDasharray={`${dash} ${circumference - dash}`} strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`} />
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" fontSize={22} fontWeight={800} fill="currentColor">{pct}%</text>
      </svg>
      <div>
        <div className="helper">完成 {completed} / 总计 {total}</div>
        <div className="helper">提升完成率可前往“任务”页处理未完成项</div>
      </div>
    </div>
  );
}
