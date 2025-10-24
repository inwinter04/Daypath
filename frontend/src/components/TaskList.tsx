// 完整的任务列表组件 - 包含完整的CRUD、标签、归档等功能
import React, { useEffect, useMemo, useState } from 'react';
import 'react-loading-skeleton/dist/skeleton.css';
import Skeleton from 'react-loading-skeleton';
import { Edit2, Trash2, Archive, CheckCircle2, Circle, AlertCircle, Plus, ArchiveRestore } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../hooks.js';
import {
  addTask,
  fetchTasks,
  setFilter,
  setSortBy,
  toggleTask,
  removeTask,
  toggleSelect,
  clearSelection,
  setEditingTask,
  toggleTagFilter,
  clearTagFilter,
  selectAll,
  archiveTask,
  bulkArchiveTasks,
  updateTaskDetails,
} from '../store/taskSlice.js';
import TaskDetailModal from './TaskDetailModal.js';
import CreateTaskModal from './CreateTaskModal.js';
import ConfirmDialog from './ConfirmDialog.js';
import { toast } from '../utils/toast.js';

export default function TaskList() {
  const dispatch = useAppDispatch();
  const { items, loading, filter, sortBy, selectedIds, selectedTags, editingTask } = useAppSelector(s => s.tasks as any);

  // 本地状态
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [query, setQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; title: string } | null>(null);
  const [showBulkDelete, setShowBulkDelete] = useState(false);

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  // 获取所有标签
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    items.forEach((t: any) => {
      if (t.tags) t.tags.forEach((tag: string) => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [items]);

  // 过滤 + 搜索 + 标签
  const filtered = useMemo(() => {
    let result = items;

    // 状态过滤
    if (filter === 'active') result = result.filter((t: any) => !t.completed && !(t as any).archived);
    else if (filter === 'completed') result = result.filter((t: any) => t.completed && !(t as any).archived);
    else if (filter === 'archived') result = result.filter((t: any) => (t as any).archived);
    else result = result.filter((t: any) => !(t as any).archived);

    // 标签过滤
    if (selectedTags.length > 0) {
      result = result.filter((t: any) => {
        if (!t.tags) return false;
        return selectedTags.some(tag => t.tags.includes(tag));
      });
    }

    // 搜索
    const q = query.trim().toLowerCase();
    if (q) {
      result = result.filter((t: any) => 
        t.title.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q))
      );
    }

    // 排序
    const priRank: Record<string, number> = { high: 0, medium: 1, low: 2 };
    return [...result].sort((a: any, b: any) => {
      if (sortBy === 'dueDate') {
        const av = a.dueDate || '';
        const bv = b.dueDate || '';
        return av.localeCompare(bv);
      } else if (sortBy === 'priority') {
        const ap = priRank[(a.priority || 'medium') as string] ?? 1;
        const bp = priRank[(b.priority || 'medium') as string] ?? 1;
        return ap - bp;
      } else {
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      }
    });
  }, [items, filter, query, sortBy, selectedTags]);

  // 统计数据
  const stats = useMemo(() => {
    const all = items.filter((t: any) => !(t as any).archived);
    const today = new Date().toISOString().slice(0, 10);

    return {
      total: all.length,
      active: all.filter((t: any) => !t.completed).length,
      completed: all.filter((t: any) => t.completed).length,
      overdue: all.filter((t: any) => !t.completed && t.dueDate && t.dueDate < today).length,
      today: all.filter((t: any) => t.dueDate === today).length,
    };
  }, [items]);

  // 判断任务是否过期
  const isOverdue = (task: any) => {
    if (task.completed || !task.dueDate) return false;
    const now = new Date();
    const dueDate = new Date(task.dueDate);
    return dueDate < now;
  };

  // 判断是否即将到期（3天内）
  const isDueSoon = (task: any) => {
    if (task.completed || !task.dueDate) return false;
    const now = new Date();
    const dueDate = new Date(task.dueDate);
    const diffMs = dueDate.getTime() - now.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 3;
  };

  // 格式化日期时间显示
  const formatDueDate = (dateStr: string) => {
    if (!dateStr) return '无截止日期';
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = date.getHours();
      const minutes = String(date.getMinutes()).padStart(2, '0');
      
      // 检查是否有时间（不是默认的00:00）
      const hasTime = !(hours === 0 && minutes === '00') && !(hours === 23 && minutes === '59');
      
      // 今天
      if (date.toDateString() === now.toDateString()) {
        return hasTime ? `今天 ${hours}:${minutes}` : '今天';
      }
      
      // 明天
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      if (date.toDateString() === tomorrow.toDateString()) {
        return hasTime ? `明天 ${hours}:${minutes}` : '明天';
      }
      
      // 昨天
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      if (date.toDateString() === yesterday.toDateString()) {
        return hasTime ? `昨天 ${hours}:${minutes}` : '昨天';
      }
      
      // 其他日期
      const dateStr = `${month}-${day}`;
      return hasTime ? `${dateStr} ${hours}:${minutes}` : dateStr;
    } catch {
      return dateStr;
    }
  };

  // 批量操作
  const handleBulkComplete = async () => {
    const setIds = new Set(selectedIds);
    const toToggle = items.filter((t: any) => setIds.has(t.id) && !t.completed);
    await Promise.all(toToggle.map((t: any) => dispatch(toggleTask({ id: t.id, completed: true })).unwrap().catch(() => null)));
    dispatch(clearSelection());
  };

  const handleBulkArchive = async () => {
    await dispatch(bulkArchiveTasks(selectedIds)).unwrap();
  };

  const handleBulkDelete = async () => {
    const ops = selectedIds.map((id: string) => dispatch(removeTask(id)).unwrap().catch(() => null));
    await Promise.all(ops);
    dispatch(clearSelection());
    setShowBulkDelete(false);
  };

  return (
    <div className="card" style={{ width: '100%', minWidth: '100%' }}>
      <div className="card-body">
        {/* 页面标题和新建按钮 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <h2 className="page-title" style={{ marginBottom: 12 }}>任务管理</h2>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="badge badge-secondary">共 {stats.total} 个</div>
              <div className="badge">进行中 {stats.active}</div>
              <div className="badge badge-success">已完成 {stats.completed}</div>
              {stats.overdue > 0 && <div className="badge badge-error">过期 {stats.overdue}</div>}
              {stats.today > 0 && <div className="badge badge-warning">今日 {stats.today}</div>}
            </div>
          </div>
          <button 
            className="btn btn-lg" 
            onClick={() => setShowCreateModal(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}
          >
            <Plus size={20} />
            新建任务
          </button>
        </div>

        {/* 状态筛选 */}
        <div className="chips" role="tablist" aria-label="筛选任务" style={{ marginBottom: 16 }}>
          <button className={`chip ${filter === 'all' ? 'active' : ''}`} onClick={() => dispatch(setFilter('all'))}>
            📋 全部 ({items.filter((t: any) => !(t as any).archived).length})
          </button>
          <button className={`chip ${filter === 'active' ? 'active' : ''}`} onClick={() => dispatch(setFilter('active'))}>
            ⏳ 进行中 ({stats.active})
          </button>
          <button className={`chip ${filter === 'completed' ? 'active' : ''}`} onClick={() => dispatch(setFilter('completed'))}>
            ✅ 已完成 ({stats.completed})
          </button>
          <button className={`chip ${filter === 'archived' ? 'active' : ''}`} onClick={() => dispatch(setFilter('archived'))}>
            📦 已归档 ({items.filter((t: any) => (t as any).archived).length})
          </button>
        </div>

        {/* 标签过滤 */}
        {allTags.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span className="helper">标签筛选:</span>
              {selectedTags.length > 0 && (
                <button className="btn btn-ghost btn-sm" onClick={() => dispatch(clearTagFilter())}>
                  清除筛选
                </button>
              )}
            </div>
            <div className="chips">
              {allTags.map(tag => (
                <button
                  key={tag}
                  className={`chip ${selectedTags.includes(tag) ? 'active' : ''}`}
                  onClick={() => dispatch(toggleTagFilter(tag))}
                >
                  🏷️ {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 工具栏 */}
        <div className="toolbar" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
          <input
            className="input input-lg input-search"
            placeholder="搜索任务标题或描述..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            aria-label="搜索任务"
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="helper">排序:</span>
            <select className="input" value={sortBy} onChange={e => dispatch(setSortBy(e.target.value as any))} aria-label="排序方式">
              <option value="createdAt">创建时间</option>
              <option value="dueDate">截止日期</option>
              <option value="priority">优先级</option>
            </select>
          </div>
          {selectedIds.length > 0 && (
            <>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="helper">已选 {selectedIds.length} 项</span>
                <button className="btn btn-ghost btn-sm" onClick={handleBulkComplete}>批量完成</button>
                <button className="btn btn-ghost btn-sm" onClick={handleBulkArchive}>批量归档</button>
                <button className="btn btn-danger btn-sm" onClick={() => setShowBulkDelete(true)}>批量删除</button>
                <button className="btn btn-ghost btn-sm" onClick={() => dispatch(clearSelection())}>取消选择</button>
              </div>
            </>
          )}
        </div>

        {/* 快捷全选 */}
        {filtered.length > 0 && filter !== 'archived' && (
          <div style={{ marginBottom: 12 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => dispatch(selectAll())}>
              全选 ({filtered.length} 项)
            </button>
          </div>
        )}

        {/* 任务列表 */}
        {loading ? (
          <div aria-live="polite">
            <Skeleton height={28} width="30%" />
            <div style={{ marginTop: 14 }}>
              <Skeleton count={4} height={60} style={{ marginBottom: 10 }} />
            </div>
          </div>
        ) : (
          <ul className="list">
            {filtered.length === 0 ? (
              <li className="empty-state">
                <div className="empty-state-icon">
                  {query || selectedTags.length > 0 ? '🔍' : filter === 'archived' ? '📦' : '📝'}
                </div>
                <div className="empty-state-title">
                  {query || selectedTags.length > 0
                    ? '没有找到匹配的任务'
                    : filter === 'archived'
                    ? '暂无归档任务'
                    : '暂无任务'}
                </div>
                <div className="empty-state-description">
                  {query || selectedTags.length > 0
                    ? '试试其他关键词或筛选条件'
                    : filter === 'archived'
                    ? '归档的任务会显示在这里'
                    : '开始创建您的第一个任务吧'}
                </div>
              </li>
            ) : (
              filtered.map((t: any) => (
                <li
                  className="item item-lg"
                  key={t.id}
                  style={{
                    borderLeftWidth: 4,
                    borderLeftColor: isOverdue(t)
                      ? 'var(--error)'
                      : isDueSoon(t)
                      ? 'var(--warning)'
                      : (t.color || 'transparent'),
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, width: '100%' }}>
                    {/* 任务图标 */}
                    {t.icon && (
                      <div
                        style={{
                          width: 56,
                          height: 56,
                          borderRadius: 'var(--radius)',
                          background: `${t.color || '#007aff'}20`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 32,
                          flexShrink: 0,
                        }}
                      >
                        {t.icon}
                      </div>
                    )}

                    {/* 完成状态 */}
                    <button
                      onClick={async () => {
                        try {
                          await dispatch(toggleTask({ id: t.id, completed: !t.completed })).unwrap();
                        } catch (err: any) {
                          toast.error(err?.message || '更新任务状态失败');
                        }
                      }}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
                      aria-label={t.completed ? '标记为未完成' : '标记为已完成'}
                    >
                      {t.completed ? (
                        <CheckCircle2 size={24} color="var(--success)" />
                      ) : (
                        <Circle size={24} color="var(--text-tertiary)" />
                      )}
                    </button>

                    {/* 任务信息 */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <span
                          className="item-title"
                          style={{
                            fontSize: 16,
                            fontWeight: 600,
                            textDecoration: t.completed ? 'line-through' : 'none',
                            opacity: t.completed ? 0.6 : 1,
                          }}
                        >
                          {t.title}
                        </span>
                        {isOverdue(t) && <AlertCircle size={16} color="var(--error)" title="已过期" />}
                      </div>

                      {t.description && (
                        <p
                          className="helper"
                          style={{
                            marginBottom: 6,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {t.description}
                        </p>
                      )}

                      <div className="item-meta" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ color: isOverdue(t) ? 'var(--error)' : isDueSoon(t) ? 'var(--warning)' : undefined }}>
                          📅 {formatDueDate(t.dueDate)}
                        </span>
                        <span className={`priority-badge priority-${t.priority || 'medium'}`}>
                          {(t.priority || 'medium') === 'high' ? '⚠ 高' : (t.priority || 'medium') === 'low' ? '✓ 低' : '● 中'}
                        </span>
                        {t.tags && t.tags.length > 0 && (
                          <div style={{ display: 'flex', gap: 4 }}>
                            {t.tags.map((tag: string) => (
                              <span key={tag} className="badge badge-sm badge-secondary">
                                🏷️ {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 操作按钮 */}
                    <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                      {!t.archived ? (
                        <>
                          <input
                            className="checkbox"
                            type="checkbox"
                            aria-label="选择任务"
                            checked={selectedIds.includes(t.id)}
                            onChange={() => dispatch(toggleSelect(t.id))}
                          />
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => dispatch(setEditingTask(t))}
                            aria-label="编辑任务"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={async () => {
                              try {
                                await dispatch(archiveTask(t.id)).unwrap();
                                toast.success('📦 任务已归档');
                              } catch (err: any) {
                                toast.error(err?.message || '归档任务失败');
                              }
                            }}
                            aria-label="归档任务"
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
                                await dispatch(updateTaskDetails({
                                  id: t.id,
                                  updates: { archived: false } as any,
                                })).unwrap();
                                toast.success('✅ 任务已恢复');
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
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => setConfirmDelete({ id: t.id, title: t.title })}
                        aria-label="删除任务"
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

      {/* 创建任务弹窗 */}
      {showCreateModal && (
        <CreateTaskModal onClose={() => setShowCreateModal(false)} />
      )}

      {/* 任务详情弹窗 */}
      {editingTask && (
        <TaskDetailModal task={editingTask} onClose={() => dispatch(setEditingTask(null))} />
      )}

      {/* 删除确认对话框 */}
      {confirmDelete && (
        <ConfirmDialog
          title="确认删除任务"
          message={`确定要删除任务"${confirmDelete.title}"吗？此操作不可撤销。`}
          confirmText="删除"
          onConfirm={() => {
            dispatch(removeTask(confirmDelete.id));
            setConfirmDelete(null);
          }}
          onCancel={() => setConfirmDelete(null)}
          type="danger"
        />
      )}

      {/* 批量删除确认 */}
      {showBulkDelete && (
        <ConfirmDialog
          title="确认批量删除"
          message={`确定要删除选中的 ${selectedIds.length} 个任务吗？此操作不可撤销。`}
          confirmText="删除全部"
          onConfirm={handleBulkDelete}
          onCancel={() => setShowBulkDelete(false)}
          type="danger"
        />
      )}
    </div>
  );
}
