import { useEffect, useState } from 'react';
import {
  Search, Calendar, Languages, User as UserIcon, MessageSquare, X, Download,
  ChevronRight, AlertCircle, CheckCircle2, Clock,
} from 'lucide-react';
import { getSessions } from '@/api/client';
import type { Session, Message, LanguageCode } from '../../shared/types';
import { LANGUAGE_LABELS, LANGUAGE_FLAGS } from '../../shared/types';
import { cn } from '@/lib/utils';

const LANG_PAIRS = [
  { value: '', label: '全部语言对' },
  { value: 'zh-en', label: '中文 ↔ English' },
  { value: 'zh-ja', label: '中文 ↔ 日本語' },
  { value: 'zh-ko', label: '中文 ↔ 한국어' },
  { value: 'zh-es', label: '中文 ↔ Español' },
  { value: 'zh-fr', label: '中文 ↔ Français' },
  { value: 'zh-de', label: '中文 ↔ Deutsch' },
];

function formatTime(ts: number) {
  return new Date(ts).toLocaleString('zh-CN', { hour12: false });
}

function formatTimeRange(start: number, end: number) {
  const s = new Date(start);
  const e = new Date(end);
  const sameDay = s.toDateString() === e.toDateString();
  if (sameDay) {
    return `${s.toLocaleDateString('zh-CN')} ${s.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })} - ${e.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
  }
  return `${s.toLocaleDateString('zh-CN')} ~ ${e.toLocaleDateString('zh-CN')}`;
}

function QualityIcon({ quality }: { quality: Message['quality'] }) {
  if (quality === 'high') {
    return <CheckCircle2 className="h-3.5 w-3.5 text-success-500" />;
  }
  if (quality === 'needs_improvement') {
    return <AlertCircle className="h-3.5 w-3.5 text-warning-500" />;
  }
  return <Clock className="h-3.5 w-3.5 text-slate-400" />;
}

export default function History() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Session | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [langPair, setLangPair] = useState('');
  const [customerQuery, setCustomerQuery] = useState('');
  const [filters, setFilters] = useState({ startDate: '', endDate: '', langPair: '', customerQuery: '' });

  useEffect(() => { loadSessions(); }, []);

  async function loadSessions() {
    setLoading(true);
    try {
      const data = await getSessions();
      setSessions(Array.isArray(data) ? data : []);
    } finally { setLoading(false); }
  }

  function handleSearch() {
    setFilters({ startDate, endDate, langPair, customerQuery });
  }

  function exportSession(s: Session) {
    const content = s.messages.map((m) =>
      `[${formatTime(m.timestamp)}] ${m.type === 'customer' ? '客户' : '客服'}\n原文(${LANGUAGE_LABELS[m.originalLang]}): ${m.originalText}\n译文(${LANGUAGE_LABELS[m.translatedLang]}): ${m.translatedText}${m.isCorrected ? '\n[已修正]' : ''}\n`
    ).join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `会话_${s.customer.name}_${new Date(s.createdAt).toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const filtered = sessions.filter((s) => {
    if (filters.startDate && s.createdAt < new Date(filters.startDate).getTime()) return false;
    if (filters.endDate && s.createdAt > new Date(filters.endDate).getTime() + 86400000) return false;
    if (filters.langPair) {
      const [a, b] = filters.langPair.split('-') as [LanguageCode, LanguageCode];
      const pair = new Set([s.customerLang, s.agentLang]);
      if (!pair.has(a) || !pair.has(b)) return false;
    }
    if (filters.customerQuery && !s.customer.name.toLowerCase().includes(filters.customerQuery.toLowerCase())) return false;
    return true;
  });

  const inputCls = 'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100';

  return (
    <div className="flex h-full flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mb-4 flex items-center gap-3">
          <h1 className="text-xl font-semibold text-slate-900">历史对话归档</h1>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-500">共 {filtered.length} 条会话</span>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4 text-slate-400" />
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputCls} />
            <span className="px-1 text-slate-400">至</span>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputCls} />
          </div>
          <div className="flex items-center gap-1">
            <Languages className="h-4 w-4 text-slate-400" />
            <select value={langPair} onChange={(e) => setLangPair(e.target.value)} className={inputCls}>
              {LANG_PAIRS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={customerQuery} onChange={(e) => setCustomerQuery(e.target.value)} placeholder="搜索客户名..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
          </div>
          <button onClick={handleSearch} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700">
            <Search className="h-4 w-4" />搜索
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="py-20 text-center text-slate-400">加载中...</div>
          ) : !filtered.length ? (
            <div className="py-20 text-center text-slate-400">暂无历史会话</div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((s) => (
                <div key={s.id} onClick={() => setSelected(s)}
                  className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card-hover">
                  <div className="mb-2 flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-lg">
                        {LANGUAGE_FLAGS[s.customerLang]}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{s.customer.name}</div>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Languages className="h-3 w-3" />
                          {LANGUAGE_LABELS[s.customerLang]} ↔ {LANGUAGE_LABELS[s.agentLang]}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-300 transition group-hover:text-brand-500" />
                  </div>
                  <div className="space-y-1 text-xs text-slate-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatTimeRange(s.createdAt, s.updatedAt)}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" />{s.messageCount} 条消息
                      </span>
                      <span className="flex items-center gap-1">
                        <UserIcon className="h-3 w-3" />张小明
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 animate-fade-in">
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="absolute right-0 top-0 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl animate-slide-up" style={{ animationName: 'slideRight' }}>
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-xl">
                  {LANGUAGE_FLAGS[selected.customerLang]}
                </div>
                <div>
                  <div className="font-semibold text-slate-900">{selected.customer.name}</div>
                  <div className="text-xs text-slate-500">{formatTimeRange(selected.createdAt, selected.updatedAt)}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => exportSession(selected)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
                  <Download className="h-4 w-4" />导出对话
                </button>
                <button onClick={() => setSelected(null)} className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-5">
              {selected.messages.map((m) => {
                const isCustomer = m.type === 'customer';
                return (
                  <div key={m.id} className={cn('flex', isCustomer ? 'justify-start' : 'justify-end')}>
                    <div className={cn(
                      'max-w-[85%] rounded-2xl px-4 py-3 shadow-sm',
                      m.isCorrected ? 'border-2 border-warning-400 ring-2 ring-warning-100' : '',
                      isCustomer ? 'bg-white text-slate-900' : 'bg-brand-600 text-white'
                    )}>
                      <div className="mb-1 flex items-center gap-2 text-xs opacity-75">
                        <span>{isCustomer ? '客户' : '客服'}</span>
                        <span>·</span>
                        <span>{formatTime(m.timestamp)}</span>
                        {!isCustomer && <span className="ml-auto"><QualityIcon quality={m.quality} /></span>}
                      </div>
                      <div className="space-y-1.5">
                        <div className="text-sm">
                          <span className="mr-1 text-xs opacity-60">{LANGUAGE_LABELS[m.originalLang]}:</span>
                          <span className={cn(m.isCorrected ? 'font-medium' : '')}>{m.originalText}</span>
                        </div>
                        <div className="border-t border-dashed pt-1.5 text-sm opacity-90" style={{ borderColor: isCustomer ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)' }}>
                          <span className="mr-1 text-xs opacity-60">{LANGUAGE_LABELS[m.translatedLang]}:</span>
                          <span>{m.translatedText}</span>
                        </div>
                        {m.isCorrected && m.originalTranslation && (
                          <div className="text-xs line-through opacity-60">
                            机器初译: {m.originalTranslation}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideRight {
          0% { opacity: 0; transform: translateX(24px); }
          100% { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
