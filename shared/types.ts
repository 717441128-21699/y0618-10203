export type UserRole = 'agent' | 'admin';

export type LanguageCode = 'zh' | 'en' | 'ja' | 'ko' | 'es' | 'fr' | 'de' | 'ru' | 'ar' | 'pt';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  nativeLanguage: LanguageCode;
  avatar?: string;
}

export interface LanguagePair {
  source: LanguageCode;
  target: LanguageCode;
}

export interface Customer {
  id: string;
  name: string;
  language: LanguageCode;
  email?: string;
  country?: string;
}

export type MessageType = 'customer' | 'agent';
export type TranslationQuality = 'high' | 'needs_improvement' | null;

export interface Message {
  id: string;
  sessionId: string;
  type: MessageType;
  originalText: string;
  originalLang: LanguageCode;
  translatedText: string;
  translatedLang: LanguageCode;
  isCorrected: boolean;
  originalTranslation?: string;
  quality: TranslationQuality;
  timestamp: number;
}

export interface Session {
  id: string;
  customer: Customer;
  agentId: string;
  customerLang: LanguageCode;
  agentLang: LanguageCode;
  messages: Message[];
  status: 'active' | 'closed';
  createdAt: number;
  updatedAt: number;
  messageCount: number;
  unreadCount: number;
}

export interface GlossaryEntry {
  id: string;
  sourceLang: LanguageCode;
  targetLang: LanguageCode;
  sourceTerm: string;
  targetTerm: string;
  category: string;
  note?: string;
  source: 'system' | 'manual' | 'learned';
  createdAt: number;
}

export interface CorrectionRecord {
  id: string;
  sessionId: string;
  agentId: string;
  sourceLang: LanguageCode;
  targetLang: LanguageCode;
  originalText: string;
  machineTranslation: string;
  correctedTranslation: string;
  approved: boolean;
  appliedToGlossary: boolean;
  createdAt: number;
}

export interface StatsOverview {
  todaySessions: number;
  activeSessions: number;
  avgCorrectionRate: number;
  avgResponseTime: number;
}

export interface LanguageStat {
  language: LanguageCode;
  label: string;
  sessions: number;
  correctionRate: number;
  avgResponseTime: number;
}

export interface TrendPoint {
  date: string;
  sessions: number;
  avgResponseTime: number;
}

export interface WhitelistEntry {
  id: string;
  agentLang: LanguageCode;
  customerLang: LanguageCode;
  description?: string;
}

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  zh: '中文',
  en: 'English',
  ja: '日本語',
  ko: '한국어',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  ru: 'Русский',
  ar: 'العربية',
  pt: 'Português',
};

export const LANGUAGE_FLAGS: Record<LanguageCode, string> = {
  zh: '🇨🇳',
  en: '🇺🇸',
  ja: '🇯🇵',
  ko: '🇰🇷',
  es: '🇪🇸',
  fr: '🇫🇷',
  de: '🇩🇪',
  ru: '🇷🇺',
  ar: '🇸🇦',
  pt: '🇧🇷',
};
