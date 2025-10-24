// 创建任务弹窗组件
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Palette, Smile } from 'lucide-react';
import EmojiPicker, { Theme, EmojiClickData } from 'emoji-picker-react';
import { useAppDispatch } from '../hooks.js';
import { addTask } from '../store/taskSlice.js';
import { toast } from '../utils/toast.js';
import DateTimePicker from './DateTimePicker.js';

interface CreateTaskModalProps {
  onClose: () => void;
}

// 预设的颜色
const PRESET_COLORS = [
  '#007aff', '#34c759', '#ff3b30', '#ff9500', '#5ac8fa',
  '#af52de', '#ff2d55', '#a2845e', '#8e8e93', '#000000',
];

// 预设的快速图标
const QUICK_ICONS = [
  '📝', '💼', '🎯', '📅', '⚡', '🔔', '📧', '📞',
  '💡', '🔧', '🎓', '🏠', '🛒', '✈️', '🎉', '⭐',
];

export default function CreateTaskModal({ onClose }: CreateTaskModalProps) {
  const dispatch = useAppDispatch();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [color, setColor] = useState<string>('#007aff');
  const [icon, setIcon] = useState<string>('📝');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('任务标题不能为空');
      return;
    }

    setSaving(true);
    try {
      await dispatch(addTask({
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate: dueDate || undefined,
        priority,
        tags: tags.length > 0 ? tags : undefined,
        color,
        icon: icon || undefined,
      })).unwrap();
      toast.success('✅ 任务创建成功');
      onClose();
    } catch (err: any) {
      toast.error(err?.message || '创建任务失败，请稍后重试');
    } finally {
      setSaving(false);
    }
  };

  // 快捷日期设置
  const setQuickDate = (days: number, hour: number = 23, minute: number = 59) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(hour, minute, 0, 0);
    // datetime-local 格式: YYYY-MM-DDTHH:mm
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    setDueDate(`${year}-${month}-${day}T${hours}:${minutes}`);
  };

  const addTag = () => {
    const tag = newTag.trim();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const onEmojiClick = (emojiData: EmojiClickData) => {
    setIcon(emojiData.emoji);
    setShowEmojiPicker(false);
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">创建新任务</h2>
          <button className="modal-close" onClick={onClose} aria-label="关闭">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* 任务标题 */}
          <div className="form-group">
            <label className="form-label">任务标题 *</label>
            <input
              type="text"
              className="input input-lg"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="输入任务标题"
              autoFocus
            />
          </div>

          {/* 任务描述 */}
          <div className="form-group">
            <label className="form-label">任务描述</label>
            <textarea
              className="textarea"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="添加任务详细描述..."
              rows={3}
            />
          </div>

          {/* 截止日期 + 快捷选择 */}
          <div className="form-group">
            <label className="form-label">截止日期</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setQuickDate(0)}>📅 今晚</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setQuickDate(1)}>📆 明晚</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setQuickDate(7)}>🗓️ 下周</button>
            </div>
            <DateTimePicker
              value={dueDate}
              onChange={setDueDate}
              placeholder="选择截止日期和时间"
              showTimeSelect={true}
            />
            <p className="helper" style={{ marginTop: 6 }}>点击输入框选择日期和时间，时间为可选</p>
          </div>

          {/* 优先级 */}
          <div className="form-group">
            <label className="form-label">优先级</label>
            <div className="chips">
              <button
                type="button"
                className={`chip ${priority === 'high' ? 'active' : ''}`}
                onClick={() => setPriority('high')}
              >
                ⚠ 高优先级
              </button>
              <button
                type="button"
                className={`chip ${priority === 'medium' ? 'active' : ''}`}
                onClick={() => setPriority('medium')}
              >
                ● 中优先级
              </button>
              <button
                type="button"
                className={`chip ${priority === 'low' ? 'active' : ''}`}
                onClick={() => setPriority('low')}
              >
                ✓ 低优先级
              </button>
            </div>
          </div>

          {/* 标签管理 */}
          <div className="form-group">
            <label className="form-label">标签</label>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input
                type="text"
                className="input"
                value={newTag}
                onChange={e => setNewTag(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                placeholder="添加标签（回车确认）"
                style={{ flex: 1 }}
              />
              <button type="button" className="btn btn-ghost" onClick={addTag}>添加</button>
            </div>
            {tags.length > 0 && (
              <div className="chips">
                {tags.map(tag => (
                  <div key={tag} className="chip active" style={{ cursor: 'default' }}>
                    {tag}
                    <button
                      onClick={() => removeTag(tag)}
                      style={{ marginLeft: 6, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                      aria-label={`删除标签 ${tag}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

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
              {QUICK_ICONS.map(i => (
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
            {saving ? '创建中...' : '创建任务'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

