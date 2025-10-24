// 某一天的打卡详情弹窗
import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { getDayCompletions, type DayCompletion } from '../services/statsService.js';

interface DayDetailModalProps {
  date: string;
  count: number;
  onClose: () => void;
}

export default function DayDetailModal({ date, count, onClose }: DayDetailModalProps) {
  const [completions, setCompletions] = useState<DayCompletion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getDayCompletions(date);
        setCompletions(data);
      } catch (err) {
        console.error('获取打卡详情失败', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [date]);

  const formattedDate = new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">打卡详情</h3>
            <p className="helper" style={{ marginTop: 4 }}>{formattedDate}</p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="关闭">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
              加载中...
            </div>
          ) : completions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <div className="empty-state-title">这天没有打卡记录</div>
              <div className="empty-state-description">试试点击其他有颜色的格子</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ 
                padding: '12px 16px', 
                background: 'var(--accent-bg)', 
                borderRadius: 'var(--radius)',
                borderLeft: '3px solid var(--accent)',
              }}>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  打卡总数
                </div>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--accent)' }}>
                  {count} 次
                </div>
              </div>

              <div style={{ marginTop: 8 }}>
                <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, color: 'var(--text-primary)' }}>
                  打卡记录
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {completions.map(comp => (
                    <div
                      key={comp.id}
                      style={{
                        padding: 14,
                        background: 'var(--bg-tertiary)',
                        borderRadius: 'var(--radius)',
                        borderLeft: `3px solid ${comp.habitColor || 'var(--accent)'}`,
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--card)';
                        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'var(--bg-tertiary)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 'var(--radius-sm)',
                            background: `${comp.habitColor || '#007aff'}20`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 18,
                            flexShrink: 0,
                          }}
                        >
                          {comp.habitIcon || '✓'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>
                            {comp.habitName}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>
                            {new Date(comp.completedAt).toLocaleTimeString('zh-CN', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </div>
                      </div>
                      {comp.notes && (
                        <div style={{ 
                          marginTop: 8, 
                          padding: 8,
                          background: 'var(--bg-secondary)',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: 13,
                          color: 'var(--text-secondary)',
                          lineHeight: 1.5,
                        }}>
                          💭 {comp.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}

