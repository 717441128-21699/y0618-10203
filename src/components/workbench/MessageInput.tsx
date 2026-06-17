import { useState, useEffect } from 'react';
import { Send, Zap } from 'lucide-react';
import { useSessionStore } from '@/store/sessionStore';
import { LANGUAGE_LABELS } from '../../../shared/types';
import { cn } from '@/lib/utils';

const QUICK_PHRASES = ['您好，请问有什么可以帮您？', '请稍等，我正在为您查询。', '感谢您的耐心等待。', '非常抱歉给您带来不便。'];

function mockTranslate(text: string, targetLang: string): string {
  if (!text.trim()) return '';
  const prefix: Record<string, string> = {
    en: '[EN] ',
    ja: '[JP] ',
    ko: '[KR] ',
    es: '[ES] ',
    fr: '[FR] ',
    de: '[DE] ',
    ru: '[RU] ',
    ar: '[AR] ',
    pt: '[PT] ',
    zh: '',
  };
  return `${prefix[targetLang] || ''}${text}`;
}

interface MessageInputProps {
  onInsertPhrase?: (phrase: string) => void;
}

export default function MessageInput({ onInsertPhrase }: MessageInputProps) {
  const { sessions, currentSessionId, sendMessage } = useSessionStore();
  const session = sessions.find((s) => s.id === currentSessionId);
  const [originalText, setOriginalText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isEditingTranslation, setIsEditingTranslation] = useState(false);
  const [isCorrected, setIsCorrected] = useState(false);

  useEffect(() => {
    if (!session) {
      setOriginalText('');
      setTranslatedText('');
      setIsCorrected(false);
      setIsEditingTranslation(false);
      return;
    }
    if (!isEditingTranslation && !isCorrected) {
      setTranslatedText(mockTranslate(originalText, session.customerLang));
    }
  }, [originalText, session, isEditingTranslation, isCorrected]);

  const handleSend = () => {
    if (!session || !originalText.trim()) return;
    sendMessage(session.id, originalText, session.agentLang, session.customerLang);
    setOriginalText('');
    setTranslatedText('');
    setIsCorrected(false);
    setIsEditingTranslation(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickInsert = (phrase: string) => {
    setOriginalText((prev) => (prev ? prev + phrase : phrase));
    onInsertPhrase?.(phrase);
  };

  if (!session) {
    return <div className="h-[160px] bg-white border-t border-slate-200" />;
  }

  return (
    <div className="bg-white border-t border-slate-200 p-3 flex gap-3 h-[160px]">
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        <textarea
          value={originalText}
          onChange={(e) => {
            setOriginalText(e.target.value);
            if (isCorrected) setIsCorrected(false);
          }}
          onKeyDown={handleKeyDown}
          placeholder="请输入回复内容（中文）..."
          className="w-full flex-1 resize-none p-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
        />

        <div
          className={cn(
            'relative rounded-lg border-2 p-2.5 text-sm cursor-pointer transition-colors',
            isCorrected ? 'border-orange-300 bg-orange-50' : 'border-amber-300 bg-amber-50 hover:bg-amber-100'
          )}
          onClick={() => !isEditingTranslation && setIsEditingTranslation(true)}
        >
          {isCorrected && (
            <span className="absolute -top-2 left-2 text-xs font-medium text-orange-600 bg-white px-1.5 py-0.5 rounded border border-orange-200">
              已人工修正
            </span>
          )}
          {isEditingTranslation ? (
            <textarea
              value={translatedText}
              onChange={(e) => {
                setTranslatedText(e.target.value);
                setIsCorrected(true);
              }}
              onBlur={() => setIsEditingTranslation(false)}
              autoFocus
              className="w-full h-full resize-none bg-transparent text-slate-700 focus:outline-none"
              placeholder="译文预览，点击可编辑"
            />
          ) : (
            <div className="text-slate-600 min-h-[24px]">
              {translatedText || (
                <span className="text-slate-400 italic">
                  译文预览，点击可编辑（{LANGUAGE_LABELS[session.customerLang]}）
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 w-[88px]">
        <button
          onClick={handleSend}
          disabled={!originalText.trim()}
          className={cn(
            'flex-1 flex items-center justify-center gap-1.5 rounded-lg text-white font-medium text-sm transition-all',
            originalText.trim()
              ? 'bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-700 hover:to-brand-600 shadow-md hover:shadow-lg'
              : 'bg-slate-300 cursor-not-allowed'
          )}
        >
          <Send className="w-4 h-4" />
          发送
        </button>

        <div className="flex-1 flex flex-col gap-1 overflow-y-auto">
          <div className="flex items-center gap-1 text-xs text-slate-500 px-1">
            <Zap className="w-3 h-3" />
            快捷短语
          </div>
          {QUICK_PHRASES.map((phrase, i) => (
            <button
              key={i}
              onClick={() => handleQuickInsert(phrase)}
              className="text-left text-xs text-slate-600 px-2 py-1 rounded hover:bg-slate-100 truncate transition-colors"
              title={phrase}
            >
              {phrase}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
