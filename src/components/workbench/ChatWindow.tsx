import { useState } from 'react';
import { ThumbsUp, AlertCircle, Pencil, User } from 'lucide-react';
import { useSessionStore } from '@/store/sessionStore';
import { LANGUAGE_FLAGS, LANGUAGE_LABELS } from '../../../shared/types';
import type { Message, Session } from '../../../shared/types';
import { cn } from '@/lib/utils';

function formatTime(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

interface MessageBubbleProps {
  msg: Message;
  session: Session;
}

function MessageBubble({ msg, session }: MessageBubbleProps) {
  const isCustomer = msg.type === 'customer';
  const { markQuality, updateMessageTranslation } = useSessionStore();
  const [showActions, setShowActions] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(msg.translatedText);

  const handleSave = () => {
    if (editText.trim() && editText !== msg.translatedText) {
      updateMessageTranslation(session.id, msg.id, editText.trim());
    }
    setEditing(false);
  };

  return (
    <div
      className={cn('flex mb-4', isCustomer ? 'justify-start' : 'justify-end')}
      onMouseEnter={() => !isCustomer && setShowActions(true)}
      onMouseLeave={() => !isCustomer && setShowActions(false)}
    >
      <div className={cn('max-w-[70%] relative group', isCustomer ? 'mr-auto' : 'ml-auto')}>
        {!isCustomer && showActions && !editing && (
          <div className="absolute -top-9 right-0 flex items-center gap-1 bg-white rounded-lg shadow-card border border-slate-200 p-1 z-10">
            <button
              onClick={() => markQuality(session.id, msg.id, 'high')}
              className={cn(
                'p-1.5 rounded hover:bg-slate-100 transition-colors',
                msg.quality === 'high' ? 'text-brand-600 bg-brand-50' : 'text-slate-500'
              )}
              title="标记高质量"
            >
              <ThumbsUp className="w-4 h-4" />
            </button>
            <button
              onClick={() => markQuality(session.id, msg.id, 'needs_improvement')}
              className={cn(
                'p-1.5 rounded hover:bg-slate-100 transition-colors',
                msg.quality === 'needs_improvement' ? 'text-warning-600 bg-warning-50' : 'text-slate-500'
              )}
              title="需改进"
            >
              <AlertCircle className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setEditText(msg.translatedText);
                setEditing(true);
              }}
              className="p-1.5 rounded hover:bg-slate-100 text-slate-500 transition-colors"
              title="编辑译文"
            >
              <Pencil className="w-4 h-4" />
            </button>
          </div>
        )}

        <div
          className={cn(
            'rounded-2xl px-4 py-2.5',
            isCustomer
              ? 'bg-slate-100 text-slate-800 rounded-tl-sm'
              : 'bg-brand-900 text-white rounded-tr-sm'
          )}
        >
          {isCustomer && (
            <div className="flex items-center gap-1 mb-1">
              <span className="text-xs font-medium text-brand-700 bg-brand-100 px-1.5 py-0.5 rounded">
                译文
              </span>
              <span className="text-xs text-slate-400">
                {LANGUAGE_FLAGS[msg.originalLang]} {LANGUAGE_LABELS[msg.originalLang]}
              </span>
            </div>
          )}

          {editing ? (
            <div>
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full p-2 rounded bg-white text-slate-800 text-sm border border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
                rows={3}
                autoFocus
              />
              <div className="flex justify-end gap-2 mt-2">
                <button
                  onClick={() => setEditing(false)}
                  className="text-xs px-3 py-1 rounded bg-slate-200 text-slate-700 hover:bg-slate-300"
                >
                  取消
                </button>
                <button
                  onClick={handleSave}
                  className="text-xs px-3 py-1 rounded bg-brand-600 text-white hover:bg-brand-700"
                >
                  保存
                </button>
              </div>
            </div>
          ) : (
            <>
              {!isCustomer && msg.isCorrected && (
                <div className="mb-1">
                  <span className="text-xs font-medium text-orange-600 bg-orange-100 px-1.5 py-0.5 rounded">
                    已修正
                  </span>
                </div>
              )}
              {isCustomer && (
                <p className="text-sm mb-1.5 text-brand-700">{msg.translatedText}</p>
              )}
              <p className="text-sm leading-relaxed">
                {isCustomer ? msg.originalText : msg.translatedText}
              </p>
              {!isCustomer && msg.originalText !== msg.translatedText && (
                <p className="text-xs mt-1 opacity-60">{msg.originalText}</p>
              )}
            </>
          )}

          <div
            className={cn(
              'mt-1.5 text-right text-xs',
              isCustomer ? 'text-slate-400' : 'text-white/50'
            )}
          >
            {formatTime(msg.timestamp)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChatWindow() {
  const { sessions, currentSessionId } = useSessionStore();
  const session = sessions.find((s) => s.id === currentSessionId);

  if (!session) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <div className="text-center text-slate-400">
          <User className="w-16 h-16 mx-auto mb-3 opacity-40" />
          <p className="text-sm">请选择一个会话开始对话</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-w-0">
      <div className="flex items-center justify-between px-5 py-3 bg-white border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-lg">{LANGUAGE_FLAGS[session.customer.language]}</span>
          <span className="font-semibold text-slate-800">{session.customer.name}</span>
          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            {LANGUAGE_LABELS[session.customerLang]} → {LANGUAGE_LABELS[session.agentLang]}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-success-500" />
          <span className="text-xs text-slate-500">在线</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        {session.messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-slate-400">
            暂无消息
          </div>
        ) : (
          session.messages.map((msg) => (
            <MessageBubble key={msg.id} msg={msg} session={session} />
          ))
        )}
      </div>
    </div>
  );
}
