import { useCallback, useEffect, useState } from 'react';
import {
  Plus, Search, Edit2, Trash2, X, Filter, BookOpen, History as HistoryIcon,
  CheckCircle2, Clock, Sparkles, User, BookMarked, ArrowRightLeft,
} from 'lucide-react';
import {
  getGlossary, getCorrections, addGlossary, updateGlossary, deleteGlossary, approveCorrection,
} from '@/api/client';
import type { GlossaryEntry, CorrectionRecord, LanguageCode } from '../../shared/types';
import { LANGUAGE_LABELS } from '../../shared/types';
import { cn } from '@/lib/utils';

const SOURCE_BADGE: Record<GlossaryEntry['source'], { label: string; cls: string; icon: typeof User }> = {
  system: { label: '系统', cls: 'bg-brand-50 text-brand-700 border-brand-200', icon: BookMarked },
  manual: { label: '人工', cls: 'bg-success-50 text-success-600 border-success-500/30', icon: User },
  learned: { label: '学习', cls: 'bg-warning-50 text-warning-600 border-warning-500/30', icon: Sparkles },
};

const CATEGORIES = ['产品名称', '产品版本', '行业术语', '技术术语', '业务术语', '财务术语', '物流术语', '服务术语', '岗位名称', '服务指标'];
const LANG_OPTIONS = [{ value: '', label: '全部语言' }, ...Object.entries(LANGUAGE_LABELS).map(([v, l]) => ({ value: v, label: l }))];

export default function Glossary() {
  const [tab, setTab] = useState<'glossary' | 'corrections'>('glossary');
  const [keyword, setKeyword] = useState('');
  const [sourceLang, setSourceLang] = useState('');
  const [targetLang, setTargetLang] = useState('');
  const [category, setCategory] = useState('');

  const [glossary, setGlossary] = useState<GlossaryEntry[]>([]);
  const [corrections, setCorrections] = useState<CorrectionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GlossaryEntry | null>(null);
  const [form, setForm] = useState({ sourceLang: 'zh' as LanguageCode, targetLang: 'en' as LanguageCode, sourceTerm: '', targetTerm: '', category: CATEGORIES[0], note: '' });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === 'glossary') {
        const data = await getGlossary({ sourceLang: (sourceLang as LanguageCode) || undefined, targetLang: (targetLang as LanguageCode) || undefined, category: category || undefined, keyword: keyword || undefined });
        setGlossary(Array.isArray(data) ? data : []);
      } else {
        const data = await getCorrections();
        setCorrections(Array.isArray(data) ? data : []);
      }
    } finally { setLoading(false); }
  }, [tab, keyword, sourceLang, targetLang, category]);

  useEffect(() => { loadData(); }, [loadData]);

  function openModal(entry?: GlossaryEntry) {
    setEditing(entry || null);
    setForm(entry
      ? { sourceLang: entry.sourceLang, targetLang: entry.targetLang, sourceTerm: entry.sourceTerm, targetTerm: entry.targetTerm, category: entry.category, note: entry.note || '' }
      : { sourceLang: 'zh', targetLang: 'en', sourceTerm: '', targetTerm: '', category: CATEGORIES[0], note: '' });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.sourceTerm.trim() || !form.targetTerm.trim()) return;
    try {
      if (editing) {
        await updateGlossary(editing.id, form);
      } else {
        await addGlossary(form);
      }
      setModalOpen(false);
      loadData();
    } catch (err) { console.error(err); }
  }

  async function handleDelete(id: string) { if (confirm('确认删除？')) { await deleteGlossary(id); loadData(); } }
  async function handleApprove(c: CorrectionRecord) { await approveCorrection(c.id); loadData(); }

  const filteredCorrections = corrections.filter((c) => {
    if (!keyword.trim()) return true;
    const kw = keyword.toLowerCase();
    return c.originalText.toLowerCase().includes(kw) || c.correctedTranslation.toLowerCase().includes(kw) || c.machineTranslation.toLowerCase().includes(kw);
  });

  const inputCls = 'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100';
  const selectCls = 'rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100';

  return (
    <div className="flex h-full flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold text-slate-900">术语词汇表管理</h1>
          <div className="relative ml-4 flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索术语、译文..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100" />
          </div>
          <button onClick={() => openModal()} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.98]">
            <Plus className="h-4 w-4" />新增术语
          </button>
        </div>
        {tab === 'glossary' && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select value={sourceLang} onChange={(e) => setSourceLang(e.target.value)} className={selectCls}>
              {LANG_OPTIONS.map((o) => <option key={`src-${o.value}`} value={o.value}>源语言: {o.label}</option>)}
            </select>
            <ArrowRightLeft className="h-3.5 w-3.5 text-slate-400" />
            <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)} className={selectCls}>
              {LANG_OPTIONS.map((o) => <option key={`tgt-${o.value}`} value={o.value}>目标语言: {o.label}</option>)}
            </select>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={selectCls}>
              <option value="">分类: 全部分类</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>分类: {c}</option>)}
            </select>
          </div>
        )}
      </header>

      <div className="flex gap-1 border-b border-slate-200 bg-white px-6 pt-3">
        {([
          { k: 'glossary', label: '词汇表', icon: BookOpen, count: glossary.length },
          { k: 'corrections', label: '修正记录', icon: HistoryIcon, count: corrections.length },
        ] as const).map((t) => (
          <button key={t.k} onClick={() => setTab(t.k)}
            className={cn('inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium transition',
              tab === t.k ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-700')}>
            <t.icon className="h-4 w-4" />{t.label}
            <span className={cn('rounded-full px-2 py-0.5 text-xs', tab === t.k ? 'bg-brand-50 text-brand-700' : 'bg-slate-100 text-slate-500')}>{t.count}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-6">
        {tab === 'glossary' ? (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-left text-slate-600">
                <th className="px-4 py-3 font-medium">源术语</th>
                <th className="px-4 py-3 font-medium">目标译文</th>
                <th className="px-4 py-3 font-medium">语言对</th>
                <th className="px-4 py-3 font-medium">分类</th>
                <th className="px-4 py-3 font-medium">来源</th>
                <th className="px-4 py-3 text-right font-medium">操作</th>
              </tr></thead>
              <tbody>
                {loading && !glossary.length ? <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-400">加载中...</td></tr>
                  : !glossary.length ? <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-400">暂无术语数据</td></tr>
                  : glossary.map((g) => {
                    const badge = SOURCE_BADGE[g.source]; const Icon = badge.icon;
                    return (
                      <tr key={g.id} className="border-t border-slate-100 transition hover:bg-brand-50/40">
                        <td className="px-4 py-3 font-medium text-slate-900">{g.sourceTerm}</td>
                        <td className="px-4 py-3 text-slate-700">{g.targetTerm}</td>
                        <td className="px-4 py-3 text-slate-500">{LANGUAGE_LABELS[g.sourceLang]} → {LANGUAGE_LABELS[g.targetLang]}</td>
                        <td className="px-4 py-3"><span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{g.category}</span></td>
                        <td className="px-4 py-3">
                          <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium', badge.cls)}>
                            <Icon className="h-3 w-3" />{badge.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            <button onClick={() => openModal(g)} className="rounded-md p-1.5 text-slate-500 transition hover:bg-brand-50 hover:text-brand-600" title="编辑"><Edit2 className="h-4 w-4" /></button>
                            <button onClick={() => handleDelete(g.id)} className="rounded-md p-1.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600" title="删除"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-left text-slate-600">
                <th className="px-4 py-3 font-medium">原文</th>
                <th className="px-4 py-3 font-medium">机器翻译</th>
                <th className="px-4 py-3 font-medium">修正后译文</th>
                <th className="px-4 py-3 font-medium">语言对</th>
                <th className="px-4 py-3 font-medium">时间</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 text-right font-medium">操作</th>
              </tr></thead>
              <tbody>
                {loading && !filteredCorrections.length ? <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-400">加载中...</td></tr>
                  : !filteredCorrections.length ? <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-400">暂无修正记录</td></tr>
                  : filteredCorrections.map((c) => (
                    <tr key={c.id} className="border-t border-slate-100 transition hover:bg-brand-50/40">
                      <td className="max-w-[200px] px-4 py-3 text-slate-900"><div className="line-clamp-2">{c.originalText}</div></td>
                      <td className="max-w-[200px] px-4 py-3 text-slate-500"><div className="line-clamp-2 line-through">{c.machineTranslation}</div></td>
                      <td className="max-w-[200px] px-4 py-3 font-medium text-slate-900"><div className="line-clamp-2">{c.correctedTranslation}</div></td>
                      <td className="px-4 py-3 text-slate-500">{LANGUAGE_LABELS[c.sourceLang]} → {LANGUAGE_LABELS[c.targetLang]}</td>
                      <td className="px-4 py-3 text-slate-500">{new Date(c.createdAt).toLocaleString('zh-CN', { hour12: false })}</td>
                      <td className="px-4 py-3">
                        {c.approved
                          ? <span className="inline-flex items-center gap-1 rounded-md border border-success-500/30 bg-success-50 px-2 py-0.5 text-xs font-medium text-success-600"><CheckCircle2 className="h-3 w-3" />已采纳</span>
                          : <span className="inline-flex items-center gap-1 rounded-md border border-warning-500/30 bg-warning-50 px-2 py-0.5 text-xs font-medium text-warning-600"><Clock className="h-3 w-3" />待审批</span>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => handleApprove(c)} disabled={c.approved}
                          className={cn('inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition',
                            c.approved ? 'cursor-not-allowed bg-slate-100 text-slate-400' : 'bg-brand-50 text-brand-700 hover:bg-brand-100')}>
                          <CheckCircle2 className="h-3.5 w-3.5" />采纳到词汇表
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl animate-slide-up">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">{editing ? '编辑术语' : '新增术语'}</h3>
              <button onClick={() => setModalOpen(false)} className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">源语言</label>
                  <select value={form.sourceLang} onChange={(e) => setForm({ ...form, sourceLang: e.target.value as LanguageCode })} className={inputCls}>
                    {Object.entries(LANGUAGE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">目标语言</label>
                  <select value={form.targetLang} onChange={(e) => setForm({ ...form, targetLang: e.target.value as LanguageCode })} className={inputCls}>
                    {Object.entries(LANGUAGE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div><label className="mb-1 block text-xs font-medium text-slate-600">源术语</label>
                <input value={form.sourceTerm} onChange={(e) => setForm({ ...form, sourceTerm: e.target.value })} placeholder="请输入源术语" className={inputCls} required />
              </div>
              <div><label className="mb-1 block text-xs font-medium text-slate-600">目标译文</label>
                <input value={form.targetTerm} onChange={(e) => setForm({ ...form, targetTerm: e.target.value })} placeholder="请输入目标译文" className={inputCls} required />
              </div>
              <div><label className="mb-1 block text-xs font-medium text-slate-600">分类</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="mb-1 block text-xs font-medium text-slate-600">备注</label>
                <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="可选备注信息" rows={2} className={cn(inputCls, 'resize-none')} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50">取消</button>
                <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700">{editing ? '保存' : '确认新增'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
