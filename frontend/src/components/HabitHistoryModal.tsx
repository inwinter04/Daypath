// 打卡历史查看弹窗 - 展示习惯的所有打卡记录
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Calendar, MessageSquare } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../hooks.js';
import { fetchCompletions, doUncompleteHabit } from '../store/habitSlice.js';
import { toast } from '../utils/toast.js';
import Skeleton from 'react-loading-skeleton';

interface HabitHistoryModalProps {
  habitId: string;
  habitName: string;
  onClose: () => void;
}

export default function HabitHistoryModal({ habitId, habitName, onClose }: HabitHistoryModalProps) {
  const dispatch = useAppDispatch();
  const completions = useAppSelector(s => (s as any).habits.completions[habitId] || []);
  const [loading, setLoading] = React.useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await dispatch(fetchCompletions(habitId)).unwrap();
      } catch (err) {
        toast.error('加载打卡历史失败');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [dispatch, habitId]);

  const handleUncomplete = async (date: string) => {
    if (!confirm(`确定要撤销 ${date} 的打卡记录吗？`)) return;

    try {
      await dispatch(doUncompleteHabit({ id: habitId, date })).unwrap();
      toast.success('已撤销打卡');
      // 重新加载历史
      dispatch(fetchCompletions(habitId));
    } catch (err: any) {
      toast.error(err?.message || '撤销打卡失败');
    }
  };

  // 格式化日期显示
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const dateOnly = date.toISOString().slice(0, 10);
    const todayStr = today.toISOString().slice(0, 10);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    if (dateOnly === todayStr) return '今天';
    if (dateOnly === yesterdayStr) return '昨天';

    return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' });
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">📊 {habitName} - 打卡历史</h2>
          <button className="modal-close" onClick={onClose} aria-label="关闭">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div>
              <Skeleton count={5} height={60} style={{ marginBottom: 10 }} />
            </div>
          ) : completions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <div className="empty-state-title">暂无打卡记录</div>
              <div className="empty-state-description">完成第一次打卡后这里会显示历史记录</div>
            </div>
          ) : (
            <ul className="list">
              {completions.map((c: any) => (
                <li className="item" key={c.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Calendar size={18} color="var(--accent)" />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 15 }}>
                          {formatDate(c.completedDay)}
                        </div>
                        <div className="helper" style={{ fontSize: 12 }}>
                          {new Date(c.completedDay).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                      </div>
                    </div>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleUncomplete(c.completedDay)}
                    >
                      撤销
                    </button>
                  </div>
                  {c.notes && (
                    <div style={{ display: 'flex', gap: 8, padding: '8px 12px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
                      <MessageSquare size={16} color="var(--text-secondary)" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span className="helper">{c.notes}</span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          {completions.length > 0 && (
            <div style={{ marginTop: 20, textAlign: 'center' }}>
              <p className="helper">共 {completions.length} 次打卡记录</p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn" onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}


