import { Search } from 'lucide-react';
import { useSessionStore } from '@/store/sessionStore';
import { LANGUAGE_FLAGS, LANGUAGE_LABELS } from '../../../shared/types';
import type { Session } from '../../../shared/types';
import { cn } from '@/lib/utils';

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  return `${days}天前`;
}

function truncate(text: string, len: number): string {
  return text.length > len ? text.slice(0, len) + '...' : text;
}

interface SessionCardProps {
  session: Session;
  isActive: boolean;
  onClick: () => void;
}

function SessionCard({ session, isActive, onClick }: SessionCardProps) {
  const lastMsg = session.messages[session.messages.length - 1];
  return (
    <div
      onClick={onClick}
      className={cn(
        'relative cursor-pointer p-3 border-b border-slate-100 transition-colors',
        isActive
          ? 'bg-brand-50 border-l-4 border-l-brand-600 pl-[10px]'
          : 'hover:bg-slate-50 border-l-4 border-l-transparent'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-base">{LANGUAGE_FLAGS[session.customer.language]}</span>
          <span className="font-semibold text-slate-800 truncate">{session.customer.name}</span>
          <span className="text-xs text-slate-500 shrink-0">
            {LANGUAGE_LABELS[session.customer.language]}
          </span>
        </div>
        {session.unreadCount > 0 && (
          <span className="shrink-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
            {session.unreadCount > 99 ? '99+' : session.unreadCount}
          </span>
        )}
      </div>
      <div className="mt-1.5 flex items-start justify-between gap-2">
        <p className="text-sm text-slate-600 truncate">
          {lastMsg ? truncate(lastMsg.originalText, 40) : '暂无消息'}
        </p>
        <span className="text-xs text-slate-400 shrink-0">
          {formatRelativeTime(session.updatedAt)}
        </span>
      </div>
    </div>
  );
}

export default function SessionList() {
  const { sessions, currentSessionId, selectSession } = useSessionStore();
  const activeCount = sessions.filter((s) => s.status === 'active').length;

  return (
    <div className="w-[280px] flex flex-col border-r border-slate-200 bg-white h-full">
      <div className="p-3 border-b border-slate-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="搜索会话..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="px-3 py-2.5 flex items-center justify-between border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-700">活跃会话</h3>
        <span className="bg-brand-100 text-brand-700 text-xs px-2 py-0.5 rounded-full font-medium">
          {activeCount}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {sessions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">暂无会话</div>
        ) : (
          sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              isActive={currentSessionId === session.id}
              onClick={() => selectSession(session.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
