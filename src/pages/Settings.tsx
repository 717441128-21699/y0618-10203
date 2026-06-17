import { useState, useEffect } from 'react';
import { Shield, Globe, Plus, Trash2, Languages, User as UserIcon } from 'lucide-react';
import * as api from '@/api/client';
import type { WhitelistEntry, User, LanguageCode } from '../../shared/types';
import { LANGUAGE_LABELS, LANGUAGE_FLAGS } from '../../shared/types';

export default function Settings() {
  const [whitelist, setWhitelist] = useState<WhitelistEntry[]>([]);
  const [agents, setAgents] = useState<User[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newWhitelist, setNewWhitelist] = useState({
    agentLang: 'zh' as LanguageCode,
    customerLang: 'en' as LanguageCode,
    description: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [wl, ag] = await Promise.all([
        api.getWhitelist(),
        api.getAgents ? api.getAgents() : Promise.resolve([]),
      ]);
      setWhitelist(Array.isArray(wl) ? wl : []);
      setAgents(Array.isArray(ag) ? ag : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddWhitelist = async () => {
    try {
      await api.addWhitelist(newWhitelist);
      setShowAddModal(false);
      setNewWhitelist({ agentLang: 'zh', customerLang: 'en', description: '' });
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteWhitelist = async (id: string) => {
    try {
      await api.deleteWhitelist(id);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateAgentLang = async (agentId: string, lang: LanguageCode) => {
    try {
      if (api.updateAgent) {
        await api.updateAgent(agentId, { nativeLanguage: lang });
      }
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-slate-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900">系统配置</h1>
        <p className="mt-1 text-slate-500">管理语言白名单、客服语言配置等系统参数</p>
      </div>

      <section className="bg-white rounded-xl shadow-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center">
              <Shield className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">免翻译语言对白名单</h2>
              <p className="text-sm text-slate-500">配置客服精通的双语对，匹配时直接直连不经过翻译</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-brand-900 text-white rounded-lg hover:bg-brand-800 transition-all hover:-translate-y-0.5 hover:shadow-lg text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            添加白名单
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">客服语言</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">客户语言</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">说明</th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody>
              {whitelist.map((entry) => (
                <tr key={entry.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-sm font-medium">
                      <span>{LANGUAGE_FLAGS[entry.agentLang]}</span>
                      {LANGUAGE_LABELS[entry.agentLang]}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-success-50 text-success-600 text-sm font-medium">
                      <span>{LANGUAGE_FLAGS[entry.customerLang]}</span>
                      {LANGUAGE_LABELS[entry.customerLang]}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-600">{entry.description || '-'}</td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => handleDeleteWhitelist(entry.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {whitelist.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">暂无白名单配置</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white rounded-xl shadow-card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-success-50 flex items-center justify-center">
            <Languages className="w-5 h-5 text-success-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">客服语言配置</h2>
            <p className="text-sm text-slate-500">为每位客服设置默认母语</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">客服</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">角色</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">默认母语</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((agent) => (
                <tr key={agent.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-medium">
                        {agent.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{agent.name}</div>
                        <div className="text-xs text-slate-500">@{agent.username}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      agent.role === 'admin' ? 'bg-amber-50 text-amber-700' : 'bg-brand-50 text-brand-700'
                    }`}>
                      {agent.role === 'admin' ? '管理员' : '客服'}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-sm font-medium">
                      <span>{LANGUAGE_FLAGS[agent.nativeLanguage]}</span>
                      {LANGUAGE_LABELS[agent.nativeLanguage]}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <select
                      value={agent.nativeLanguage}
                      onChange={(e) => handleUpdateAgentLang(agent.id, e.target.value as LanguageCode)}
                      className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                    >
                      {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((lang) => (
                        <option key={lang} value={lang}>
                          {LANGUAGE_FLAGS[lang]} {LANGUAGE_LABELS[lang]}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {agents.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <UserIcon className="w-10 h-10 text-slate-300" />
                      <span>暂无客服数据</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center">
                <Globe className="w-5 h-5 text-brand-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">添加语言对白名单</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">客服语言</label>
                <select
                  value={newWhitelist.agentLang}
                  onChange={(e) => setNewWhitelist({ ...newWhitelist, agentLang: e.target.value as LanguageCode })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                >
                  {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((lang) => (
                    <option key={lang} value={lang}>
                      {LANGUAGE_FLAGS[lang]} {LANGUAGE_LABELS[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">客户语言</label>
                <select
                  value={newWhitelist.customerLang}
                  onChange={(e) => setNewWhitelist({ ...newWhitelist, customerLang: e.target.value as LanguageCode })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                >
                  {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((lang) => (
                    <option key={lang} value={lang}>
                      {LANGUAGE_FLAGS[lang]} {LANGUAGE_LABELS[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">说明（可选）</label>
                <input
                  type="text"
                  placeholder="如：资深中英双语客服"
                  value={newWhitelist.description}
                  onChange={(e) => setNewWhitelist({ ...newWhitelist, description: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
              >
                取消
              </button>
              <button
                onClick={handleAddWhitelist}
                className="flex-1 px-4 py-2.5 bg-brand-900 text-white rounded-lg hover:bg-brand-800 transition-colors font-medium"
              >
                确认添加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
