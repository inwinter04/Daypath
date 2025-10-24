// 习惯详情编辑弹窗 - 完整的习惯编辑界面
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { HabitDTO } from '../../../shared/lib/types.js';
import { useAppDispatch } from '../hooks.js';
import { updateHabitDetails, setEditingHabit } from '../store/habitSlice.js';
import { X, Palette, Smile } from 'lucide-react';
import EmojiPicker, { Theme, EmojiClickData } from 'emoji-picker-react';
import { toast } from '../utils/toast.js';

interface HabitDetailModalProps {
  habit: HabitDTO | null;
  onClose: () => void;
}

// 预设的颜色和图标
const PRESET_COLORS = [
  '#007aff', '#34c759', '#ff3b30', '#ff9500', '#5ac8fa',
  '#af52de', '#ff2d55', '#a2845e', '#8e8e93', '#000000',
];

const PRESET_ICONS = [
  '💪', '📚', '🏃', '🧘', '💻', '🎨', '🎵', '✍️',
  '🥗', '💤', '🌊', '🔥', '⭐', '🎯', '🌱', '🏆',
];

export default function HabitDetailModal({ habit, onClose }: HabitDetailModalProps) {
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'custom'>('daily');
  const [targetDays, setTargetDays] = useState<number[]>([]);
  const [color, setColor] = useState<string>('#007aff');
  const [icon, setIcon] = useState<string>('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (habit) {
      setName(habit.name);
      setDescription(habit.description || '');
      setFrequency(habit.frequency);
      setTargetDays(habit.targetDays || []);
      setColor(habit.color || '#007aff');
      setIcon(habit.icon || '');
    }
  }, [habit]);

  if (!habit) return null;

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('习惯名称不能为空');
      return;
    }

    setSaving(true);
    try {
      await dispatch(updateHabitDetails({
        id: habit.id,
        updates: {
          name: name.trim(),
          description: description.trim() || undefined,
          frequency,
          targetDays: frequency === 'weekly' && targetDays.length > 0 ? targetDays : undefined,
          color,
          icon: icon || undefined,
        },
      })).unwrap();
      dispatch(setEditingHabit(null));
      toast.success('✅ 习惯更新成功');
      onClose();
    } catch (err: any) {
      toast.error(err?.message || '保存习惯失败，请稍后重试');
    } finally {
      setSaving(false);
    }
  };

  // 切换周几
  const toggleWeekday = (day: number) => {
    if (targetDays.includes(day)) {
      setTargetDays(targetDays.filter(d => d !== day));
    } else {
      setTargetDays([...targetDays, day].sort((a, b) => a - b));
    }
  };

  const weekdayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  const onEmojiClick = (emojiData: EmojiClickData) => {
    setIcon(emojiData.emoji);
    setShowEmojiPicker(false);
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">编辑习惯</h2>
          <button className="modal-close" onClick={onClose} aria-label="关闭">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* 习惯名称 */}
          <div className="form-group">
            <label className="form-label">习惯名称 *</label>
            <input
              type="text"
              className="input input-lg"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="输入习惯名称"
              autoFocus
              maxLength={100}
            />
          </div>

          {/* 习惯描述 */}
          <div className="form-group">
            <label className="form-label">习惯描述</label>
            <textarea
              className="textarea"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="添加习惯的详细描述..."
              rows={3}
              maxLength={500}
            />
          </div>

          {/* 频率选择 */}
          <div className="form-group">
            <label className="form-label">打卡频率</label>
            <div className="chips">
              <button
                type="button"
                className={`chip ${frequency === 'daily' ? 'active' : ''}`}
                onClick={() => setFrequency('daily')}
              >
                📅 每日
              </button>
              <button
                type="button"
                className={`chip ${frequency === 'weekly' ? 'active' : ''}`}
                onClick={() => setFrequency('weekly')}
              >
                📆 每周
              </button>
            </div>
          </div>

          {/* 每周目标天数（仅周频率） */}
          {frequency === 'weekly' && (
            <div className="form-group">
              <label className="form-label">选择打卡日（每周）</label>
              <div className="chips">
                {weekdayNames.map((name, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`chip ${targetDays.includes(index) ? 'active' : ''}`}
                    onClick={() => toggleWeekday(index)}
                  >
                    {name}
                  </button>
                ))}
              </div>
              {targetDays.length === 0 && (
                <p className="helper" style={{ color: 'var(--warning)', marginTop: 8 }}>
                  至少选择一天
                </p>
              )}
            </div>
          )}

          {/* 颜色选择 */}
          <div className="form-group">
            <label className="form-label">
              <Palette size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} />
              颜色标识
            </label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {PRESET_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 'var(--radius)',
                    border: color === c ? '3px solid var(--accent)' : '1px solid var(--border)',
                    background: c,
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast) ease',
                  }}
                  aria-label={`选择颜色 ${c}`}
                />
              ))}
            </div>
          </div>

          {/* 图标选择 */}
          <div className="form-group">
            <label className="form-label">
              <Smile size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} />
              图标
            </label>
            
            {/* 当前选中的图标 */}
            <div style={{ marginBottom: 12 }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 'var(--radius)',
                  background: `${color}20`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 32,
                  border: '2px solid var(--border)',
                }}
              >
                {icon || '❓'}
              </div>
            </div>

            {/* 快速选择图标 */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              {PRESET_ICONS.map(i => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIcon(i)}
                  className={`chip ${icon === i ? 'active' : ''}`}
                  style={{ fontSize: 24, padding: '8px 12px' }}
                >
                  {i}
                </button>
              ))}
            </div>

            {/* 打开emoji picker按钮 */}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              {showEmojiPicker ? '收起' : '更多表情...'}
            </button>

            {/* Emoji Picker */}
            {showEmojiPicker && (
              <div style={{ marginTop: 12 }}>
                <React.Suspense fallback={<div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>加载表情中...</div>}>
                  <EmojiPicker
                    onEmojiClick={onEmojiClick}
                    theme={Theme.AUTO}
                    width="100%"
                    height={350}
                    searchPlaceHolder="搜索表情..."
                    previewConfig={{ showPreview: false }}
                    lazyLoadEmojis={true}
                  />
                </React.Suspense>
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            取消
          </button>
          <button type="button" className="btn" onClick={handleSave} disabled={saving}>
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}


