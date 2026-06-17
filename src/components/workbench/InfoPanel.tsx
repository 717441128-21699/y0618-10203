import { User, Mail, Globe, BookOpen, Zap } from 'lucide-react';
import { useSessionStore } from '@/store/sessionStore';
import { LANGUAGE_FLAGS, LANGUAGE_LABELS } from '../../../shared/types';
import type { GlossaryEntry } from '../../../shared/types';

const MOCK_GLOSSARY: GlossaryEntry[] = [
  {
    id: '1',
    sourceLang: 'zh',
    targetLang: 'en',
    sourceTerm: '退款',
    targetTerm: 'Refund',
    category: '支付',
    source: 'system',
    createdAt: Date.now(),
  },
  {
    id: '2',
    sourceLang: 'zh',
    targetLang: 'en',
    sourceTerm: '订单',
    targetTerm: 'Order',
    category: '交易',
    source: 'system',
    createdAt: Date.now(),
  },
  {
    id: '3',
    sourceLang: 'zh',
    targetLang: 'en',
    sourceTerm: '优惠券',
    targetTerm: 'Coupon',
    category: '营销',
    source: 'manual',
    createdAt: Date.now(),
  },
];

const SHORTCUT_PHRASES = [
  '感谢您的咨询！',
  '我们会尽快处理。',
  '请问您的订单号是多少？',
  '请提供您的联系方式。',
  '问题已为您记录。',
];

interface InfoPanelProps {
  onInsertPhrase?: (phrase: string) => void;
}

export default function InfoPanel({ onInsertPhrase }: InfoPanelProps) {
  const { sessions, currentSessionId } = useSessionStore();
  const session = sessions.find((s) => s.id === currentSessionId);
  const customer = session?.customer;

  return (
    <div className="w-[260px] flex flex-col border-l border-slate-200 bg-white h-full overflow-y-auto">
      <div className="p-4 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
          <User className="w-4 h-4" />
          客户信息
        </h3>
        {customer ? (
          <div className="bg-gradient-to-br from-brand-50 to-slate-50 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center text-xl font-semibold text-brand-700">
                {customer.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-800 truncate">{customer.name}</p>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <span>{LANGUAGE_FLAGS[customer.language]}</span>
                  {LANGUAGE_LABELS[customer.language]}
                </p>
              </div>
            </div>
            {customer.country && (
              <div className="flex items-center gap-2 text-xs text-slate-600 mb-1.5">
                <Globe className="w-3.5 h-3.5 text-slate-400" />
                {customer.country}
              </div>
            )}
            {customer.email && (
              <div className="flex items-center gap-2 text-xs text-slate-600 truncate">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{customer.email}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-sm text-slate-400 py-6">
            请选择会话查看客户信息
          </div>
        )}
      </div>

      <div className="p-4 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
          <BookOpen className="w-4 h-4" />
          术语提示
        </h3>
        <div className="space-y-2">
          {MOCK_GLOSSARY.map((entry) => (
            <div
              key={entry.id}
              className="bg-slate-50 rounded-lg p-2.5 border border-slate-100"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-slate-800">{entry.sourceTerm}</span>
                <span className="text-xs bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded">
                  {entry.category}
                </span>
              </div>
              <p className="text-xs text-brand-700 font-medium">{entry.targetTerm}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 flex-1">
        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
          <Zap className="w-4 h-4" />
          快捷短语
        </h3>
        <div className="space-y-1.5">
          {SHORTCUT_PHRASES.map((phrase, i) => (
            <button
              key={i}
              onClick={() => onInsertPhrase?.(phrase)}
              className="w-full text-left text-sm text-slate-600 px-3 py-2 rounded-lg bg-slate-50 hover:bg-brand-50 hover:text-brand-700 border border-slate-100 hover:border-brand-200 transition-colors"
            >
              {phrase}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
