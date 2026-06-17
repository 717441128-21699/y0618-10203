import type {
  User,
  Session,
  Message,
  GlossaryEntry,
  CorrectionRecord,
  WhitelistEntry,
  StatsOverview,
  LanguageStat,
  TrendPoint,
  LanguageCode,
  GlossaryEntry as GlossaryEntryType,
} from '../shared/types';
import {
  mockUsers,
  userPasswords,
  mockSessions,
  mockGlossary,
  mockCorrections,
  mockWhitelist,
  generateTrendData,
} from './data/mockData';
import { LANGUAGE_LABELS } from '../shared/types';

interface GlossaryFilters {
  sourceLang?: LanguageCode;
  targetLang?: LanguageCode;
  category?: string;
  keyword?: string;
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const users: User[] = [...mockUsers];
const passwords: Record<string, string> = { ...userPasswords };
const sessions: Session[] = JSON.parse(JSON.stringify(mockSessions));
const glossary: GlossaryEntry[] = [...mockGlossary];
const corrections: CorrectionRecord[] = [...mockCorrections];
const whitelist: WhitelistEntry[] = [...mockWhitelist];

function getUserByUsername(username: string): User | undefined {
  return users.find((u) => u.username === username);
}

function verifyPassword(username: string, password: string): boolean {
  return passwords[username] === password;
}

function getSessions(agentId?: string): Session[] {
  let result = sessions;
  if (agentId) {
    result = sessions.filter((s) => s.agentId === agentId);
  }
  return result.sort((a, b) => b.updatedAt - a.updatedAt);
}

function getSessionById(id: string): Session | undefined {
  return sessions.find((s) => s.id === id);
}

function addMessageToSession(sessionId: string, message: Omit<Message, 'id' | 'timestamp'>): Message | undefined {
  const session = sessions.find((s) => s.id === sessionId);
  if (!session) return undefined;

  const newMessage: Message = {
    ...message,
    id: generateId('msg'),
    timestamp: Date.now(),
  };
  session.messages.push(newMessage);
  session.updatedAt = newMessage.timestamp;
  session.messageCount = session.messages.length;
  return newMessage;
}

function updateMessage(
  sessionId: string,
  msgId: string,
  updates: Partial<Pick<Message, 'translatedText' | 'isCorrected' | 'originalTranslation' | 'quality'>>
): Message | undefined {
  const session = sessions.find((s) => s.id === sessionId);
  if (!session) return undefined;

  const message = session.messages.find((m) => m.id === msgId);
  if (!message) return undefined;

  Object.assign(message, updates);
  session.updatedAt = Date.now();
  return message;
}

function getGlossary(filters?: GlossaryFilters): GlossaryEntry[] {
  let result = [...glossary];

  if (filters) {
    if (filters.sourceLang) {
      result = result.filter((g) => g.sourceLang === filters.sourceLang);
    }
    if (filters.targetLang) {
      result = result.filter((g) => g.targetLang === filters.targetLang);
    }
    if (filters.category) {
      result = result.filter((g) => g.category === filters.category);
    }
    if (filters.keyword) {
      const kw = filters.keyword.toLowerCase();
      result = result.filter(
        (g) =>
          g.sourceTerm.toLowerCase().includes(kw) ||
          g.targetTerm.toLowerCase().includes(kw)
      );
    }
  }

  return result.sort((a, b) => b.createdAt - a.createdAt);
}

function getGlossaryByLangPair(
  sourceLang: LanguageCode,
  targetLang: LanguageCode
): GlossaryEntry[] {
  return glossary.filter(
    (g) => g.sourceLang === sourceLang && g.targetLang === targetLang
  );
}

function addGlossaryEntry(entry: Omit<GlossaryEntryType, 'id' | 'createdAt'>): GlossaryEntryType {
  const newEntry: GlossaryEntryType = {
    ...entry,
    id: generateId('g'),
    createdAt: Date.now(),
  };
  glossary.unshift(newEntry);
  return newEntry;
}

function updateGlossaryEntry(
  id: string,
  updates: Partial<Pick<GlossaryEntryType, 'sourceTerm' | 'targetTerm' | 'category' | 'note'>>
): GlossaryEntryType | undefined {
  const entry = glossary.find((g) => g.id === id);
  if (!entry) return undefined;

  Object.assign(entry, updates);
  return entry;
}

function deleteGlossaryEntry(id: string): boolean {
  const idx = glossary.findIndex((g) => g.id === id);
  if (idx === -1) return false;
  glossary.splice(idx, 1);
  return true;
}

function getCorrections(): CorrectionRecord[] {
  return [...corrections].sort((a, b) => b.createdAt - a.createdAt);
}

function getCorrectionById(id: string): CorrectionRecord | undefined {
  return corrections.find((c) => c.id === id);
}

function addCorrection(record: CorrectionRecord): CorrectionRecord {
  corrections.push(record);
  return record;
}

function approveCorrection(id: string): CorrectionRecord | undefined {
  const record = corrections.find((c) => c.id === id);
  if (!record) return undefined;

  record.approved = true;
  return record;
}

function applyCorrectionToGlossary(id: string): CorrectionRecord | undefined {
  const record = corrections.find((c) => c.id === id);
  if (!record) return undefined;

  record.appliedToGlossary = true;
  return record;
}

function getWhitelist(): WhitelistEntry[] {
  return [...whitelist];
}

function addWhitelistEntry(entry: Omit<WhitelistEntry, 'id'>): WhitelistEntry {
  const newEntry: WhitelistEntry = {
    ...entry,
    id: generateId('wl'),
  };
  whitelist.push(newEntry);
  return newEntry;
}

function deleteWhitelistEntry(id: string): boolean {
  const idx = whitelist.findIndex((w) => w.id === id);
  if (idx === -1) return false;
  whitelist.splice(idx, 1);
  return true;
}

function getOverviewStats(): StatsOverview {
  const now = Date.now();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();

  const todaySessions = sessions.filter((s) => s.createdAt >= todayMs).length;
  const activeSessions = sessions.filter((s) => s.status === 'active').length;

  const allCorrections = corrections.length;
  const approvedCorrections = corrections.filter((c) => c.approved).length;
  const avgCorrectionRate = allCorrections > 0
    ? Math.round((approvedCorrections / allCorrections) * 10000) / 100
    : 0;

  let totalResponseTime = 0;
  let responseCount = 0;
  for (const session of sessions) {
    for (let i = 1; i < session.messages.length; i++) {
      const prev = session.messages[i - 1];
      const curr = session.messages[i];
      if (prev.type !== curr.type) {
        totalResponseTime += curr.timestamp - prev.timestamp;
        responseCount++;
      }
    }
  }
  const avgResponseTime = responseCount > 0
    ? Math.round(totalResponseTime / responseCount / 1000)
    : 0;

  return {
    todaySessions,
    activeSessions,
    avgCorrectionRate,
    avgResponseTime,
  };
}

function getLanguageStats(): LanguageStat[] {
  const langMap = new Map<LanguageCode, { sessions: number; corrections: number; approved: number; totalResponse: number; responseCount: number }>();

  for (const session of sessions) {
    const lang = session.customerLang;
    if (!langMap.has(lang)) {
      langMap.set(lang, { sessions: 0, corrections: 0, approved: 0, totalResponse: 0, responseCount: 0 });
    }
    const stat = langMap.get(lang)!;
    stat.sessions++;

    for (let i = 1; i < session.messages.length; i++) {
      const prev = session.messages[i - 1];
      const curr = session.messages[i];
      if (prev.type !== curr.type) {
        stat.totalResponse += curr.timestamp - prev.timestamp;
        stat.responseCount++;
      }
    }
  }

  for (const corr of corrections) {
    const lang = corr.targetLang;
    if (!langMap.has(lang)) {
      langMap.set(lang, { sessions: 0, corrections: 0, approved: 0, totalResponse: 0, responseCount: 0 });
    }
    const stat = langMap.get(lang)!;
    stat.corrections++;
    if (corr.approved) stat.approved++;
  }

  const result: LanguageStat[] = [];
  for (const [lang, stat] of langMap.entries()) {
    result.push({
      language: lang,
      label: LANGUAGE_LABELS[lang],
      sessions: stat.sessions,
      correctionRate: stat.corrections > 0
        ? Math.round((stat.approved / stat.corrections) * 10000) / 100
        : 0,
      avgResponseTime: stat.responseCount > 0
        ? Math.round(stat.totalResponse / stat.responseCount / 1000)
        : 0,
    });
  }

  return result.sort((a, b) => b.sessions - a.sessions);
}

function getTrendData(days: number): TrendPoint[] {
  return generateTrendData(days);
}

function getUsers(): User[] {
  return [...users];
}

function getUserById(id: string): User | undefined {
  return users.find((u) => u.id === id);
}

function updateUserNativeLanguage(id: string, nativeLanguage: LanguageCode): User | undefined {
  const user = users.find((u) => u.id === id);
  if (!user) return undefined;
  user.nativeLanguage = nativeLanguage;
  return user;
}

const store = {
  getUserByUsername,
  verifyPassword,
  getUsers,
  getUserById,
  updateUserNativeLanguage,
  getSessions,
  getSessionById,
  addMessageToSession,
  updateMessage,
  getGlossary,
  getGlossaryByLangPair,
  addGlossaryEntry,
  updateGlossaryEntry,
  deleteGlossaryEntry,
  getCorrections,
  getCorrectionById,
  addCorrection,
  approveCorrection,
  applyCorrectionToGlossary,
  getWhitelist,
  addWhitelistEntry,
  deleteWhitelistEntry,
  getOverviewStats,
  getLanguageStats,
  getTrendData,
};

export default store;
