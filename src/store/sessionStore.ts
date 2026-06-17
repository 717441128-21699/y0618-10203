import { create } from 'zustand';
import type { Session, Message, LanguageCode, TranslationQuality } from '../../shared/types';
import * as api from '../api/client';

interface SessionState {
  sessions: Session[];
  currentSessionId: string | null;
  loading: boolean;
  fetchSessions: () => Promise<void>;
  selectSession: (id: string) => void;
  fetchSessionDetail: (id: string) => Promise<void>;
  sendMessage: (
    sessionId: string,
    originalText: string,
    originalLang: LanguageCode,
    translatedLang: LanguageCode
  ) => Promise<void>;
  updateMessageTranslation: (
    sessionId: string,
    msgId: string,
    translatedText: string
  ) => Promise<void>;
  markQuality: (
    sessionId: string,
    msgId: string,
    quality: TranslationQuality
  ) => Promise<void>;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  sessions: [],
  currentSessionId: null,
  loading: false,

  fetchSessions: async () => {
    set({ loading: true });
    try {
      const sessions = await api.getSessions();
      set({ sessions });
    } finally {
      set({ loading: false });
    }
  },

  selectSession: (id: string) => {
    set({ currentSessionId: id });
  },

  fetchSessionDetail: async (id: string) => {
    set({ loading: true });
    try {
      const session = await api.getSession(id);
      set((state) => ({
        sessions: state.sessions.map((s) => (s.id === id ? session : s)),
        currentSessionId: id,
      }));
    } finally {
      set({ loading: false });
    }
  },

  sendMessage: async (
    sessionId: string,
    originalText: string,
    originalLang: LanguageCode,
    translatedLang: LanguageCode
  ) => {
    const newMessage = await api.sendMessage(sessionId, {
      originalText,
      originalLang,
      translatedLang,
      type: 'agent',
    });
    set((state) => ({
      sessions: state.sessions.map((s) =>
        s.id === sessionId
          ? { ...s, messages: [...s.messages, newMessage], updatedAt: Date.now() }
          : s
      ),
    }));
  },

  updateMessageTranslation: async (
    sessionId: string,
    msgId: string,
    translatedText: string
  ) => {
    const updatedMessage = await api.updateMessage(sessionId, msgId, {
      translatedText,
      isCorrected: true,
    });
    set((state) => ({
      sessions: state.sessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              messages: s.messages.map((m) =>
                m.id === msgId ? updatedMessage : m
              ),
            }
          : s
      ),
    }));
  },

  markQuality: async (
    sessionId: string,
    msgId: string,
    quality: TranslationQuality
  ) => {
    const updatedMessage = await api.updateMessage(sessionId, msgId, { quality });
    set((state) => ({
      sessions: state.sessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              messages: s.messages.map((m) =>
                m.id === msgId ? updatedMessage : m
              ),
            }
          : s
      ),
    }));
  },
}));
