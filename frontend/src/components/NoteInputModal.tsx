// 备注输入弹窗 - 替代原始的 prompt()
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface NoteInputModalProps {
  title?: string;
  placeholder?: string;
  onConfirm: (note: string | undefined) => void;
  onCancel: () => void;
}

export default function NoteInputModal({
  title = '添加备注',
  placeholder = '输入备注内容（可选）...',
  onConfirm,
  onCancel,
}: NoteInputModalProps) {
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = note.trim();
    onConfirm(trimmed || undefined);
  };

  return createPortal(
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 500 }}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button className="modal-close" onClick={onCancel} aria-label="关闭">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <textarea
              className="textarea"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={placeholder}
              rows={4}
              autoFocus
              maxLength={200}
            />
            <div className="helper" style={{ marginTop: 8, textAlign: 'right' }}>
              {note.length}/200 字符
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              取消
            </button>
            <button type="submit" className="btn">
              确认
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}


