// 完整的习惯列表组件 - 包含完整的CRUD、打卡、历史等功能
import React, { useEffect, useMemo, useState } from 'react';
import 'react-loading-skeleton/dist/skeleton.css';
import Skeleton from 'react-loading-skeleton';
import { Edit2, Trash2, Archive, History, Pause, Play, Plus, ArchiveRestore } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../hooks.js';
import {
  addHabit,
  doCompleteHabit,
  fetchHabits,
  setFilter,
  setEditingHabit,
  setViewingHistory,
  removeHabit,
  updateHabitDetails,
} from '../store/habitSlice.js';
import HabitDetailModal from './HabitDetailModal.js';
import HabitHistoryModal from './HabitHistoryModal.js';
import NoteInputModal from './NoteInputModal.js';
import ConfirmDialog from './ConfirmDialog.js';
import CreateHabitModal from './CreateHabitModal.js';
import { toast } from '../utils/toast.js';

export default function HabitList() {
  const dispatch = useAppDispatch();
  const { items, loading, filter, editingHabit, viewingHistory } = useAppSelector(s => (s as any).habits);

  // 本地状态
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showNoteInput, setShowNoteInput] = useState<string | null>(null); // 当前打卡的习惯ID
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; name: string } | null>(null);
  const [completedToday, setCompletedToday] = useState<Set<string>>(new Set()); // 今天已打卡的习惯

  useEffect(() => {
    dispatch(fetchHabits());
  }, [dispatch]);

  // 检查今天已打卡的习惯
  useEffect(() => {
    const checkCompletions = () => {
      const completed = new Set<string>();
      const today = new Date().toISOString().slice(0, 10);
      
      for (const habit of items) {
        // 检查 lastCompletedAt 是否是今天
        if (habit.lastCompletedAt) {
          const lastDate = new Date(habit.lastCompletedAt).toISOString().slice(0, 10);
          if (lastDate === today) {
            completed.add(habit.id);
          }
        }
      }
      setCompletedToday(completed);
    };
    
    if (items.length > 0) {
      checkCompletions();
    }
  }, [items]);

  // 过滤习惯
  const filtered = useMemo(() => {
    if (filter === 'active') return items.filter((h: any) => !h.archived && h.status === 'active');
    if (filter === 'paused') return items.filter((h: any) => !h.archived && h.status === 'paused');
    if (filter === 'archived') return items.filter((h: any) => h.archived);
    return items.filter((h: any) => !h.archived);
  }, [items, filter]);

  // 统计数据
  const stats = useMemo(() => {
    const all = items.filter((h: any) => !h.archived);
    return {
      total: all.length,
      active: all.filter((h: any) => h.status === 'active').length,
      paused: all.filter((h: any) => h.status === 'paused').length,
      archived: items.filter((h: any) => h.archived).length,
    };
  }, [items]);

  // 处理打卡
  const handleComplete = async (habitId: string, note?: string) => {
    // 检查今天是否已打卡
    if (completedToday.has(habitId)) {
      toast.warning('今天已经打过卡了 ✓');
      return;
    }

    try {
      const result = await dispatch(doCompleteHabit({ id: habitId, notes: note })).unwrap();
      
      // 标记为今天已打卡
      setCompletedToday(prev => new Set(prev).add(habitId));
      
      toast.success(`🎉 打卡成功！(连续 ${result.currentStreak} 天)`);
    } catch (err: any) {
      toast.error(err?.message || '打卡失败，请稍后重试');
    }
  };

  // 暂停/恢复习惯
  const handleTogglePause = async (habit: any) => {
    const newStatus = habit.status === 'paused' ? 'active' : 'paused';
    try {
      await dispatch(updateHabitDetails({
        id: habit.id,
        updates: { status: newStatus },
      })).unwrap();
      toast.success(newStatus === 'paused' ? '习惯已暂停' : '习惯已恢复');
    } catch (err: any) {
      toast.error('操作失败');
    }
  };

  // 归档习惯
  const handleArchive = async (habitId: string) => {
    try {
      await dispatch(updateHabitDetails({
        id: habitId,
        updates: { archived: true },
      })).unwrap();
      toast.success('📦 习惯已归档');
    } catch (err: any) {
      toast.error('归档失败');
    }
  };

  return (
    <div className="card" style={{ width: '100%', minWidth: '100%' }}>
      <div className="card-body">
        {/* 页面标题和新建按钮 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <h2 className="page-title" style={{ marginBottom: 12 }}>习惯管理</h2>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="badge badge-secondary">共 {stats.total} 个</div>
              <div className="badge">活跃 {stats.active}</div>
              <div className="badge badge-warning">暂停 {stats.paused}</div>
              <div className="badge badge-secondary">归档 {stats.archived}</div>
            </div>
          </div>
          <button 
            className="btn btn-lg" 
            onClick={() => setShowCreateModal(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}
          >
            <Plus size={20} />
            新建习惯
          </button>
        </div>

        {/* 状态筛选 */}
        <div className="chips" role="tablist" aria-label="筛选习惯" style={{ marginBottom: 16 }}>
          <button className={`chip ${filter === 'all' ? 'active' : ''}`} onClick={() => dispatch(setFilter('all'))}>
            📋 全部 ({stats.total})
          </button>
          <button className={`chip ${filter === 'active' ? 'active' : ''}`} onClick={() => dispatch(setFilter('active'))}>
            ✅ 活跃 ({stats.active})
          </button>
          <button className={`chip ${filter === 'paused' ? 'active' : ''}`} onClick={() => dispatch(setFilter('paused'))}>
            ⏸ 暂停 ({stats.paused})
          </button>
          <button className={`chip ${filter === 'archived' ? 'active' : ''}`} onClick={() => dispatch(setFilter('archived'))}>
            📦 归档 ({stats.archived})
          </button>
        </div>

        {/* 习惯列表 */}
        {loading ? (
          <div aria-live="polite">
            <Skeleton height={28} width="30%" />
            <div style={{ marginTop: 14 }}>
              <Skeleton count={4} height={80} style={{ marginBottom: 10 }} />
            </div>
          </div>
        ) : (
          <ul className="list">
            {filtered.length === 0 ? (
              <li className="empty-state">
                <div className="empty-state-icon">
                  {filter === 'archived' ? '📦' : filter === 'paused' ? '⏸' : '🌱'}
                </div>
                <div className="empty-state-title">
                  {filter === 'archived'
                    ? '暂无归档习惯'
                    : filter === 'paused'
                    ? '暂无暂停的习惯'
                    : '还没有习惯'}
                </div>
                <div className="empty-state-description">
                  {filter === 'archived'
                    ? '归档的习惯会显示在这里'
                    : filter === 'paused'
                    ? '暂停的习惯会显示在这里'
                    : '从今天开始，培养一个好习惯吧'}
                </div>
              </li>
            ) : (
              filtered.map((h: any) => (
                <li
                  className="item item-lg"
                  key={h.id}
                  style={{
                    borderLeftWidth: 4,
                    borderLeftColor: h.color || 'var(--accent)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, width: '100%' }}>
                    {/* 习惯图标 */}
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 'var(--radius)',
                        background: `${h.color || '#007aff'}20`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 32,
                        flexShrink: 0,
                      }}
                    >
                      {h.icon || '💪'}
                    </div>

                    {/* 习惯信息 */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <span style={{ fontWeight: 700, fontSize: 16 }}>{h.name}</span>
                        {h.status === 'paused' && (
                          <span className="badge badge-warning">⏸ 已暂停</span>
                        )}
                      </div>

                      {h.description && (
                        <p className="helper" style={{ marginBottom: 8 }}>
                          {h.description}
                        </p>
                      )}

                      <div className="item-meta" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span className="badge badge-secondary">
                          {h.frequency === 'weekly' ? '📆 每周' : '📅 每日'}
                        </span>
                        {completedToday.has(h.id) && (
                          <span className="badge badge-success">✓ 今日已打卡</span>
                        )}
                        <span>🔥 连续 {h.currentStreak} 天</span>
                        <span>🏆 最长 {h.longestStreak} 天</span>
                        <span>📊 总计 {h.totalCompletions} 次</span>
                        {h.lastCompletedAt && (
                          <span className="helper">
                            上次: {new Date(h.lastCompletedAt).toLocaleDateString('zh-CN')}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 操作按钮 */}
                    <div style={{ display: 'flex', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>
                      {!h.archived ? (
                        <>
                          {/* 打卡按钮 */}
                          {h.status === 'active' && (
                            <button
                              className="btn btn-ghost btn-lg"
                              onClick={() => setShowNoteInput(h.id)}
                              disabled={completedToday.has(h.id)}
                              style={{ opacity: completedToday.has(h.id) ? 0.5 : 1 }}
                            >
                              {completedToday.has(h.id) ? '✓ 已打卡' : '✓ 今日打卡'}
                            </button>
                          )}

                          {/* 编辑按钮 */}
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => dispatch(setEditingHabit(h))}
                            aria-label="编辑习惯"
                          >
                            <Edit2 size={16} />
                          </button>

                          {/* 历史按钮 */}
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => dispatch(setViewingHistory({ habitId: h.id, habitName: h.name }))}
                            aria-label="查看历史"
                          >
                            <History size={16} />
                          </button>

                          {/* 暂停/恢复按钮 */}
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={async () => {
                              const newStatus = h.status === 'paused' ? 'active' : 'paused';
                              try {
                                await dispatch(updateHabitDetails({
                                  id: h.id,
                                  updates: { status: newStatus },
                                })).unwrap();
                                toast.success(newStatus === 'paused' ? '⏸ 习惯已暂停' : '▶️ 习惯已恢复');
                              } catch (err: any) {
                                toast.error('操作失败');
                              }
                            }}
                            aria-label={h.status === 'paused' ? '恢复习惯' : '暂停习惯'}
                          >
                            {h.status === 'paused' ? <Play size={16} /> : <Pause size={16} />}
                          </button>

                          {/* 归档按钮 */}
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={async () => {
                              try {
                                await dispatch(updateHabitDetails({
                                  id: h.id,
                                  updates: { archived: true },
                                })).unwrap();
                                toast.success('📦 习惯已归档');
                              } catch (err: any) {
                                toast.error('归档失败');
                              }
                            }}
                            aria-label="归档习惯"
                          >
                            <Archive size={16} />
                          </button>
                        </>
                      ) : (
                        <>
                          {/* 取消归档按钮 */}
                          <button
                            className="btn btn-ghost btn-lg"
                            onClick={async () => {
                              try {
                                await dispatch(updateHabitDetails({
                                  id: h.id,
                                  updates: { archived: false },
                                })).unwrap();
                                toast.success('✅ 习惯已恢复');
                              } catch (err: any) {
                                toast.error('恢复失败');
                              }
                            }}
                            aria-label="取消归档"
                          >
                            <ArchiveRestore size={16} />
                            恢复
                          </button>
                        </>
                      )}

                      {/* 删除按钮 */}
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => setConfirmDelete({ id: h.id, name: h.name })}
                        aria-label="删除习惯"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        )}
      </div>

      {/* 创建习惯弹窗 */}
      {showCreateModal && (
        <CreateHabitModal onClose={() => setShowCreateModal(false)} />
      )}

      {/* 习惯编辑弹窗 */}
      {editingHabit && (
        <HabitDetailModal habit={editingHabit} onClose={() => dispatch(setEditingHabit(null))} />
      )}

      {/* 打卡历史弹窗 */}
      {viewingHistory && (
        <HabitHistoryModal
          habitId={viewingHistory.habitId}
          habitName={viewingHistory.habitName}
          onClose={() => dispatch(setViewingHistory(null))}
        />
      )}

      {/* 备注输入弹窗 */}
      {showNoteInput && (
        <NoteInputModal
          title="今日打卡"
          placeholder="填写今日备注（可选）..."
          onConfirm={note => {
            handleComplete(showNoteInput, note);
            setShowNoteInput(null);
          }}
          onCancel={() => setShowNoteInput(null)}
        />
      )}

      {/* 删除确认对话框 */}
      {confirmDelete && (
        <ConfirmDialog
          title="确认删除习惯"
          message={`确定要删除习惯"${confirmDelete.name}"吗？所有打卡记录也会被删除，此操作不可撤销。`}
          confirmText="删除"
          onConfirm={async () => {
            try {
              await dispatch(removeHabit(confirmDelete.id)).unwrap();
              toast.success('习惯已删除');
            } catch (err: any) {
              toast.error('删除失败');
            }
            setConfirmDelete(null);
          }}
          onCancel={() => setConfirmDelete(null)}
          type="danger"
        />
      )}
    </div>
  );
}
