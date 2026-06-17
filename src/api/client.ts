import axios from 'axios';
import type {
  User,
  Session,
  Message,
  GlossaryEntry,
  CorrectionRecord,
  StatsOverview,
  LanguageStat,
  TrendPoint,
  WhitelistEntry,
  LanguageCode,
} from '../../shared/types';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use((res) => {
  if (res.data && typeof res.data === 'object' && 'data' in res.data) {
    return { ...res, data: res.data.data };
  }
  return res;
});

export const login = (username: string, password: string) =>
  api.post<{ user: User; token: string }>('/auth/login', { username, password }).then((res) => res.data);

export const getProfile = () =>
  api.get<User>('/auth/profile').then((res) => res.data);

export const getSessions = () =>
  api.get<Session[]>('/sessions').then((res) => res.data);

export const getSession = (id: string) =>
  api.get<Session>(`/sessions/${id}`).then((res) => res.data);

export const sendMessage = (sessionId: string, data: Partial<Message>) =>
  api.post<Message>(`/sessions/${sessionId}/messages`, data).then((res) => res.data);

export const updateMessage = (sessionId: string, msgId: string, data: Partial<Message>) =>
  api.put<Message>(`/sessions/${sessionId}/messages/${msgId}`, data).then((res) => res.data);

export const translate = (data: { text: string; sourceLang: LanguageCode; targetLang: LanguageCode }) =>
  api.post<{ translatedText: string }>('/translate', data).then((res) => res.data);

export const feedback = (data: { sessionId: string; messageId: string; quality: 'high' | 'needs_improvement' }) =>
  api.post('/translate/feedback', data).then((res) => res.data);

export const getGlossary = (params?: { sourceLang?: LanguageCode; targetLang?: LanguageCode; category?: string; keyword?: string }) =>
  api.get<GlossaryEntry[]>('/glossary', { params }).then((res) => res.data);

export const addGlossary = (data: Partial<GlossaryEntry>) =>
  api.post<GlossaryEntry>('/glossary', data).then((res) => res.data);

export const updateGlossary = (id: string, data: Partial<GlossaryEntry>) =>
  api.put<GlossaryEntry>(`/glossary/${id}`, data).then((res) => res.data);

export const deleteGlossary = (id: string) =>
  api.delete(`/glossary/${id}`).then((res) => res.data);

export const getCorrections = () =>
  api.get<CorrectionRecord[]>('/glossary/corrections').then((res) => res.data);

export const approveCorrection = (id: string) =>
  api.post<CorrectionRecord>(`/glossary/corrections/${id}/approve`).then((res) => res.data);

export const getStatsOverview = () =>
  api.get<StatsOverview>('/stats/overview').then((res) => res.data);

export const getLanguageDistribution = () =>
  api.get<LanguageStat[]>('/stats/language-distribution').then((res) => res.data);

export const getCorrectionRates = () =>
  api.get<LanguageStat[]>('/stats/correction-rates').then((res) => res.data);

export const getTrends = (days?: number) =>
  api.get<TrendPoint[]>('/stats/trends', { params: days ? { days } : undefined }).then((res) => res.data);

export const getWhitelist = () =>
  api.get<WhitelistEntry[]>('/settings/whitelist').then((res) => res.data);

export const addWhitelist = (data: Partial<WhitelistEntry>) =>
  api.post<WhitelistEntry>('/settings/whitelist', data).then((res) => res.data);

export const deleteWhitelist = (id: string) =>
  api.delete(`/settings/whitelist/${id}`).then((res) => res.data);

export const getAgents = () =>
  api.get<User[]>('/settings/agents').then((res) => res.data);

export const updateAgent = (id: string, data: { nativeLanguage: LanguageCode }) =>
  api.put<User>(`/settings/agents/${id}`, data).then((res) => res.data);

export const getHistory = (params?: { page?: number; limit?: number }) =>
  api.get<Session[]>('/sessions', { params }).then((res) => res.data);
