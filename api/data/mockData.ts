import type {
  User,
  Session,
  Message,
  GlossaryEntry,
  CorrectionRecord,
  WhitelistEntry,
  LanguageCode,
  Customer,
  TrendPoint,
} from '../../shared/types';

const now = Date.now();
const mins = (m: number) => now - m * 60 * 1000;
const hours = (h: number) => now - h * 60 * 60 * 1000;
const days = (d: number) => now - d * 24 * 60 * 60 * 1000;

export const mockUsers: User[] = [
  {
    id: 'agent001',
    username: 'agent',
    name: '张小明',
    role: 'agent',
    nativeLanguage: 'zh',
  },
  {
    id: 'admin001',
    username: 'admin',
    name: '李管理',
    role: 'admin',
    nativeLanguage: 'zh',
  },
];

export const userPasswords: Record<string, string> = {
  agent: 'demo123',
  admin: 'demo123',
};

const customers: Customer[] = [
  { id: 'cust001', name: 'John Smith', language: 'en', email: 'john@example.com', country: 'USA' },
  { id: 'cust002', name: '田中太郎', language: 'ja', email: 'tanaka@example.co.jp', country: 'Japan' },
  { id: 'cust003', name: '김민수', language: 'ko', email: 'kim@example.kr', country: 'Korea' },
  { id: 'cust004', name: 'María García', language: 'es', email: 'maria@example.es', country: 'Spain' },
  { id: 'cust005', name: 'Pierre Dubois', language: 'fr', email: 'pierre@example.fr', country: 'France' },
  { id: 'cust006', name: 'Hans Müller', language: 'de', email: 'hans@example.de', country: 'Germany' },
];

function makeMsg(
  id: string,
  sessionId: string,
  type: 'customer' | 'agent',
  original: string,
  originalLang: LanguageCode,
  translated: string,
  translatedLang: LanguageCode,
  ts: number,
  corrected = false,
  quality: 'high' | 'needs_improvement' | null = null
): Message {
  return {
    id,
    sessionId,
    type,
    originalText: original,
    originalLang,
    translatedText: translated,
    translatedLang,
    isCorrected: corrected,
    originalTranslation: corrected ? translated + ' [机器初译]' : undefined,
    quality,
    timestamp: ts,
  };
}

function buildSession(
  idx: number,
  customer: Customer,
  pairs: { orig: string; origLang: LanguageCode; trans: string; transLang: LanguageCode; type: 'customer' | 'agent'; ts: number }[]
): Session {
  const messages = pairs.map((p, i) =>
    makeMsg(
      `msg-${idx}-${i}`,
      `sess-${idx}`,
      p.type,
      p.orig,
      p.origLang,
      p.trans,
      p.transLang,
      p.ts,
      i === pairs.length - 1 && idx === 1
    )
  );
  return {
    id: `sess-${idx}`,
    customer,
    agentId: 'agent001',
    customerLang: customer.language,
    agentLang: 'zh',
    messages,
    status: 'active',
    createdAt: hours(3 + idx),
    updatedAt: messages[messages.length - 1].timestamp,
    messageCount: messages.length,
    unreadCount: idx <= 2 ? 1 : 0,
  };
}

export const mockSessions: Session[] = [
  buildSession(1, customers[0], [
    { orig: 'Hello, I would like to inquire about your CloudPro subscription plan.', origLang: 'en', trans: '你好，我想咨询一下你们的 CloudPro 订阅计划。', transLang: 'zh', type: 'customer', ts: mins(45) },
    { orig: '您好，感谢您的咨询。请问您想了解哪方面的信息呢？', origLang: 'zh', trans: 'Hello, thank you for your inquiry. What information would you like to know?', transLang: 'en', type: 'agent', ts: mins(43) },
    { orig: 'What are the differences between the Professional and Enterprise tiers?', origLang: 'en', trans: '专业版和企业版有什么区别？', transLang: 'zh', type: 'customer', ts: mins(40) },
    { orig: '企业版相比专业版提供了更多API调用次数、专属客户经理以及SLA服务保障。', origLang: 'zh', trans: 'The Enterprise tier provides more API calls, dedicated account managers, and SLA service guarantees compared to the Professional tier.', transLang: 'en', type: 'agent', ts: mins(38) },
    { orig: 'I see. Also, is there a free trial available for the Enterprise plan?', origLang: 'en', trans: '明白了。另外，企业版是否提供免费试用？', transLang: 'zh', type: 'customer', ts: mins(35) },
  ]),
  buildSession(2, customers[1], [
    { orig: 'すみません、製品のアップデートについて質問があります。', origLang: 'ja', trans: '您好，我有关于产品更新的问题。', transLang: 'zh', type: 'customer', ts: mins(30) },
    { orig: '您好，请说，我会尽力为您解答。', origLang: 'zh', trans: 'はい、どうぞ。できる限りお答えします。', transLang: 'ja', type: 'agent', ts: mins(28) },
    { orig: '最新バージョンのデータ移行機能はどう使えばいいですか？', origLang: 'ja', trans: '最新版本的数据迁移功能应该如何使用？', transLang: 'zh', type: 'customer', ts: mins(25) },
  ]),
  buildSession(3, customers[2], [
    { orig: '안녕하세요, 결제 관련 문제로 문의드립니다.', origLang: 'ko', trans: '您好，我想咨询支付相关的问题。', transLang: 'zh', type: 'customer', ts: mins(20) },
    { orig: '您好，请问具体遇到了什么问题？', origLang: 'zh', trans: '안녕하세요, 어떤 문제가 있으신가요?', transLang: 'ko', type: 'agent', ts: mins(18) },
    { orig: '신용카드 결제가 계속 실패해요.', origLang: 'ko', trans: '信用卡支付一直失败。', transLang: 'zh', type: 'customer', ts: mins(16) },
  ]),
  buildSession(4, customers[3], [
    { orig: 'Hola, ¿dónde puedo descargar la factura de mi pedido?', origLang: 'es', trans: '您好，请问在哪里可以下载订单发票？', transLang: 'zh', type: 'customer', ts: mins(12) },
    { orig: '您好，发票可以在订单详情页面的"发票"选项卡中下载。', origLang: 'zh', trans: 'Hola, puede descargar la factura en la pestaña "Factura" de la página de detalles del pedido.', transLang: 'es', type: 'agent', ts: mins(10) },
  ]),
  buildSession(5, customers[4], [
    { orig: 'Bonjour, je voudrais annuler mon abonnement.', origLang: 'fr', trans: '您好，我想取消我的订阅。', transLang: 'zh', type: 'customer', ts: mins(8) },
  ]),
  buildSession(6, customers[5], [
    { orig: 'Guten Tag, wie kann ich meine Lieferadresse ändern?', origLang: 'de', trans: '您好，请问如何修改收货地址？', transLang: 'zh', type: 'customer', ts: mins(5) },
  ]),
];

export const mockGlossary: GlossaryEntry[] = [
  { id: 'g001', sourceLang: 'zh', targetLang: 'en', sourceTerm: '云擎', targetTerm: 'CloudPro', category: '产品名称', source: 'system', createdAt: days(60) },
  { id: 'g002', sourceLang: 'en', targetLang: 'zh', sourceTerm: 'CloudPro', targetTerm: '云擎', category: '产品名称', source: 'system', createdAt: days(60) },
  { id: 'g003', sourceLang: 'zh', targetLang: 'en', sourceTerm: '企业版', targetTerm: 'Enterprise Tier', category: '产品版本', source: 'system', createdAt: days(55) },
  { id: 'g004', sourceLang: 'zh', targetLang: 'en', sourceTerm: '专业版', targetTerm: 'Professional Tier', category: '产品版本', source: 'system', createdAt: days(55) },
  { id: 'g005', sourceLang: 'zh', targetLang: 'en', sourceTerm: '服务等级协议', targetTerm: 'SLA', category: '行业术语', source: 'system', createdAt: days(50) },
  { id: 'g006', sourceLang: 'zh', targetLang: 'ja', sourceTerm: '云擎', targetTerm: 'クラウドプロ', category: '产品名称', source: 'system', createdAt: days(50) },
  { id: 'g007', sourceLang: 'zh', targetLang: 'ko', sourceTerm: '云擎', targetTerm: '클라우드프로', category: '产品名称', source: 'system', createdAt: days(48) },
  { id: 'g008', sourceLang: 'zh', targetLang: 'es', sourceTerm: '云擎', targetTerm: 'CloudPro', category: '产品名称', source: 'system', createdAt: days(48) },
  { id: 'g009', sourceLang: 'zh', targetLang: 'fr', sourceTerm: '云擎', targetTerm: 'CloudPro', category: '产品名称', source: 'system', createdAt: days(45) },
  { id: 'g010', sourceLang: 'zh', targetLang: 'de', sourceTerm: '云擎', targetTerm: 'CloudPro', category: '产品名称', source: 'system', createdAt: days(45) },
  { id: 'g011', sourceLang: 'zh', targetLang: 'en', sourceTerm: '应用程序接口', targetTerm: 'API', category: '技术术语', source: 'system', createdAt: days(40) },
  { id: 'g012', sourceLang: 'zh', targetLang: 'en', sourceTerm: '客户经理', targetTerm: 'Account Manager', category: '岗位名称', source: 'system', createdAt: days(40) },
  { id: 'g013', sourceLang: 'zh', targetLang: 'ja', sourceTerm: '客户经理', targetTerm: 'アカウントマネージャー', category: '岗位名称', source: 'system', createdAt: days(38) },
  { id: 'g014', sourceLang: 'zh', targetLang: 'en', sourceTerm: '退款', targetTerm: 'Refund', category: '业务术语', source: 'system', createdAt: days(35) },
  { id: 'g015', sourceLang: 'zh', targetLang: 'ja', sourceTerm: '退款', targetTerm: '返金', category: '业务术语', source: 'system', createdAt: days(35) },
  { id: 'g016', sourceLang: 'zh', targetLang: 'en', sourceTerm: '订阅计划', targetTerm: 'Subscription Plan', category: '业务术语', source: 'system', createdAt: days(30) },
  { id: 'g017', sourceLang: 'zh', targetLang: 'en', sourceTerm: '免费试用', targetTerm: 'Free Trial', category: '业务术语', source: 'system', createdAt: days(30) },
  { id: 'g018', sourceLang: 'zh', targetLang: 'ja', sourceTerm: '免费试用', targetTerm: '無料トライアル', category: '业务术语', source: 'system', createdAt: days(28) },
  { id: 'g019', sourceLang: 'zh', targetLang: 'en', sourceTerm: '数据迁移', targetTerm: 'Data Migration', category: '技术术语', source: 'manual', createdAt: days(25) },
  { id: 'g020', sourceLang: 'zh', targetLang: 'en', sourceTerm: '开票', targetTerm: 'Invoice', category: '财务术语', source: 'manual', createdAt: days(22) },
  { id: 'g021', sourceLang: 'en', targetLang: 'zh', sourceTerm: 'Invoice', targetTerm: '发票', category: '财务术语', source: 'manual', createdAt: days(22) },
  { id: 'g022', sourceLang: 'zh', targetLang: 'en', sourceTerm: '收货地址', targetTerm: 'Shipping Address', category: '物流术语', source: 'learned', createdAt: days(20) },
  { id: 'g023', sourceLang: 'zh', targetLang: 'ja', sourceTerm: '收货地址', targetTerm: '配送先住所', category: '物流术语', source: 'learned', createdAt: days(18) },
  { id: 'g024', sourceLang: 'zh', targetLang: 'en', sourceTerm: '专属客服', targetTerm: 'Dedicated Support', category: '服务术语', source: 'system', createdAt: days(15) },
  { id: 'g025', sourceLang: 'zh', targetLang: 'en', sourceTerm: '响应时间', targetTerm: 'Response Time', category: '服务指标', source: 'system', createdAt: days(12) },
  { id: 'g026', sourceLang: 'zh', targetLang: 'en', sourceTerm: '工单', targetTerm: 'Support Ticket', category: '服务术语', source: 'system', createdAt: days(10) },
  { id: 'g027', sourceLang: 'zh', targetLang: 'ja', sourceTerm: '工单', targetTerm: 'サポートチケット', category: '服务术语', source: 'system', createdAt: days(10) },
  { id: 'g028', sourceLang: 'zh', targetLang: 'en', sourceTerm: '知识库', targetTerm: 'Knowledge Base', category: '服务术语', source: 'system', createdAt: days(8) },
  { id: 'g029', sourceLang: 'zh', targetLang: 'en', sourceTerm: '批量操作', targetTerm: 'Bulk Operation', category: '技术术语', source: 'system', createdAt: days(5) },
  { id: 'g030', sourceLang: 'zh', targetLang: 'en', sourceTerm: '实名认证', targetTerm: 'Identity Verification', category: '业务术语', source: 'system', createdAt: days(5) },
];

export const mockCorrections: CorrectionRecord[] = [
  {
    id: 'corr001',
    sessionId: 'sess-1',
    agentId: 'agent001',
    sourceLang: 'zh',
    targetLang: 'en',
    originalText: '企业版相比专业版提供了更多API调用次数、专属客户经理以及SLA服务保障。',
    machineTranslation: 'Enterprise provides more API calls, account managers, and SLA compared to Professional.',
    correctedTranslation: 'The Enterprise tier provides more API call allowances, dedicated account managers, and SLA service guarantees compared to the Professional tier.',
    approved: true,
    appliedToGlossary: true,
    createdAt: mins(38),
  },
  {
    id: 'corr002',
    sessionId: 'sess-2',
    agentId: 'agent001',
    sourceLang: 'zh',
    targetLang: 'ja',
    originalText: '最新版本的数据迁移功能应该如何使用？',
    machineTranslation: '最新バージョンのデータ移行機能はどうやって使いますか？',
    correctedTranslation: '最新バージョンのデータ移行機能の使い方を教えてください。',
    approved: false,
    appliedToGlossary: false,
    createdAt: mins(25),
  },
  {
    id: 'corr003',
    sessionId: 'sess-3',
    agentId: 'agent001',
    sourceLang: 'zh',
    targetLang: 'ko',
    originalText: '请确认您的银行卡信息是否正确。',
    machineTranslation: '은행 카드 정보가 맞는지 확인해 주세요.',
    correctedTranslation: '신용카드 정보가 정확한지 다시 한번 확인해 주시겠어요?',
    approved: true,
    appliedToGlossary: true,
    createdAt: mins(16),
  },
  {
    id: 'corr004',
    sessionId: 'sess-4',
    agentId: 'agent001',
    sourceLang: 'zh',
    targetLang: 'es',
    originalText: '发票可以在订单详情页面下载。',
    machineTranslation: 'La factura se puede descargar en la página del pedido.',
    correctedTranslation: 'Puede descargar la factura en la sección de "Facturas" dentro de los detalles del pedido.',
    approved: true,
    appliedToGlossary: false,
    createdAt: mins(10),
  },
  {
    id: 'corr005',
    sessionId: 'sess-1',
    agentId: 'agent001',
    sourceLang: 'en',
    targetLang: 'zh',
    originalText: 'Is there a free trial available for the Enterprise plan?',
    machineTranslation: '企业计划有免费试用吗？',
    correctedTranslation: '请问企业版是否提供免费试用？',
    approved: true,
    appliedToGlossary: true,
    createdAt: mins(35),
  },
];

export const mockWhitelist: WhitelistEntry[] = [
  { id: 'wl001', agentLang: 'zh', customerLang: 'en', description: '资深中英双语客服可直连' },
  { id: 'wl002', agentLang: 'zh', customerLang: 'zh', description: '同语言无需翻译' },
];

export function generateTrendData(days = 30): TrendPoint[] {
  const points: TrendPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now - i * 24 * 60 * 60 * 1000);
    const dateStr = `${d.getMonth() + 1}/${d.getDate()}`;
    const base = 40 + Math.round(Math.sin(i * 0.5) * 15);
    points.push({
      date: dateStr,
      sessions: base + Math.floor(Math.random() * 20),
      avgResponseTime: 45 + Math.floor(Math.random() * 30),
    });
  }
  return points;
}
