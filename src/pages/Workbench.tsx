import { useEffect } from 'react';
import SessionList from '@/components/workbench/SessionList';
import ChatWindow from '@/components/workbench/ChatWindow';
import MessageInput from '@/components/workbench/MessageInput';
import InfoPanel from '@/components/workbench/InfoPanel';
import { useSessionStore } from '@/store/sessionStore';

export default function Workbench() {
  const { fetchSessions, currentSessionId, fetchSessionDetail } = useSessionStore();

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  useEffect(() => {
    if (currentSessionId) {
      fetchSessionDetail(currentSessionId);
    }
  }, [currentSessionId, fetchSessionDetail]);

  const handleInsertPhrase = (phrase: string) => {
    // phrase 可通过外部状态传递给 MessageInput，这里为简洁演示
    console.log('Insert phrase:', phrase);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 overflow-hidden">
      <header className="h-14 bg-white border-b border-slate-200 flex items-center px-5 shrink-0">
        <h1 className="text-lg font-bold text-brand-900">客服工作台</h1>
      </header>

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <SessionList />

        <div className="flex-1 flex flex-col min-w-0">
          <ChatWindow />
          <MessageInput onInsertPhrase={handleInsertPhrase} />
        </div>

        <InfoPanel onInsertPhrase={handleInsertPhrase} />
      </div>
    </div>
  );
}
