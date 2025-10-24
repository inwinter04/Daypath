// 简易 7 天热力图：按行展示习惯，列为最近7天是否打卡
import React from 'react';

interface Props {
  rows: { name: string; days: boolean[] }[]; // days 长度7，最近 -> 最远
  dayLabels?: string[]; // 可选，长度7
}

export default function Heatmap7({ rows, dayLabels }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {dayLabels && dayLabels.length === 7 ? (
        <div style={{ display: 'grid', gridTemplateColumns: '120px repeat(7, 1fr)', gap: 6, color: 'var(--text-secondary)', fontSize: 12 }}>
          <div></div>
          {dayLabels.map((d, i) => <div key={i} style={{ textAlign: 'center' }}>{d}</div>)}
        </div>
      ) : null}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {rows.map((r, idx) => (
          <div key={idx} style={{ display: 'grid', gridTemplateColumns: '120px repeat(7, 1fr)', gap: 6, alignItems: 'center' }}>
            <div style={{ fontSize: 13, color: 'var(--text)' }}>{r.name}</div>
            {r.days.map((on, j) => (
              <div key={j} style={{ height: 20, borderRadius: 6, background: on ? 'rgba(10,132,255,0.65)' : 'rgba(0,0,0,0.06)', border: '1px solid var(--border)' }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
