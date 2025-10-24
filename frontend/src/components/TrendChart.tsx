// 简易 SVG 折线图：展示最近7天/本周的任务完成趋势
import React from 'react';

interface Props {
  data: number[]; // 长度7，按周一->周日或最近7天
  labels?: string[]; // 可选的标签，长度7
  height?: number;
}

export default function TrendChart({ data, labels, height = 140 }: Props) {
  const width = 280; // 每天40宽
  const max = Math.max(1, ...data);
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - (v / max) * (height - 20) - 10; // 上下留白
    return `${x},${y}`;
  }).join(' ');

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 12 }}>
      <svg width={width} height={height} role="img" aria-label="本周完成趋势">
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(10,132,255,0.25)" />
            <stop offset="100%" stopColor="rgba(10,132,255,0.05)" />
          </linearGradient>
        </defs>
        {/* 网格线 */}
        {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => (
          <line key={idx} x1={0} x2={width} y1={height * t} y2={height * t} stroke="rgba(0,0,0,0.06)" />
        ))}
        {/* 折线 */}
        <polyline points={points} fill="none" stroke="#0a84ff" strokeWidth={2} />
        {/* 面积 */}
        <polygon points={`0,${height} ${points} ${width},${height}`} fill="url(#trendFill)" />
        {/* 节点 */}
        {data.map((v, i) => {
          const x = (i / (data.length - 1)) * width;
          const y = height - (v / max) * (height - 20) - 10;
          return <circle key={i} cx={x} cy={y} r={3.5} fill="#0a84ff" />;
        })}
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        {(labels || []).length === data.length ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: 12 }}>
            {labels!.map((l, i) => <span key={i}>{l}</span>)}
          </div>
        ) : null}
        <div className="helper">总计：{data.reduce((a, b) => a + b, 0)}</div>
      </div>
    </div>
  );
}
