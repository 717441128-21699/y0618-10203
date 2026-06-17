import { useEffect, useState } from 'react';
import {
  MessageSquare,
  Users,
  Edit3,
  Clock,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import {
  getStatsOverview,
  getLanguageDistribution,
  getCorrectionRates,
  getTrends,
} from '../api/client';
import type { StatsOverview, LanguageStat, TrendPoint } from '../../shared/types';
import { cn } from '../lib/utils';

const PIE_COLORS = [
  '#3b82f6',
  '#20C997',
  '#FF9F43',
  '#8b5cf6',
  '#ef4444',
  '#06b6d4',
  '#f59e0b',
  '#ec4899',
  '#10b981',
  '#6366f1',
];

export default function Dashboard() {
  const [overview, setOverview] = useState<StatsOverview | null>(null);
  const [languageDist, setLanguageDist] = useState<LanguageStat[]>([]);
  const [correctionRates, setCorrectionRates] = useState<LanguageStat[]>([]);
  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [overviewData, distData, ratesData, trendsData] = await Promise.all([
          getStatsOverview(),
          getLanguageDistribution(),
          getCorrectionRates(),
          getTrends(30),
        ]);
        setOverview(overviewData);
        setLanguageDist(distData);
        setCorrectionRates(ratesData);
        setTrends(trendsData);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const alerts = correctionRates.filter(
    (stat) => stat.correctionRate > 20 || stat.avgResponseTime > 60
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <OverviewCard
          icon={<MessageSquare className="w-6 h-6" />}
          label="今日服务量"
          value={overview?.todaySessions ?? 0}
          suffix=""
          trend={{ value: 12.5, positive: true }}
          iconBg="bg-brand-50 text-brand-600"
        />
        <OverviewCard
          icon={<Users className="w-6 h-6" />}
          label="活跃会话数"
          value={overview?.activeSessions ?? 0}
          suffix=""
          iconBg="bg-success-50 text-success-600"
        />
        <OverviewCard
          icon={<Edit3 className="w-6 h-6" />}
          label="平均修正率"
          value={overview?.avgCorrectionRate ?? 0}
          suffix="%"
          iconBg="bg-warning-50 text-warning-600"
        />
        <OverviewCard
          icon={<Clock className="w-6 h-6" />}
          label="平均响应时长"
          value={overview?.avgResponseTime ?? 0}
          suffix="s"
          iconBg="bg-purple-50 text-purple-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-card hover:shadow-card-hover transition-shadow duration-300">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">语言服务量分布</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={languageDist}
                  dataKey="sessions"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {languageDist.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-card hover:shadow-card-hover transition-shadow duration-300">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">各语言修正率</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={correctionRates} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" unit="%" />
                <Tooltip formatter={(value: number) => [`${value}%`, '修正率']} />
                <Bar dataKey="correctionRate" radius={[4, 4, 0, 0]}>
                  {correctionRates.map((entry, index) => (
                    <Cell
                      key={`bar-${index}`}
                      fill={entry.correctionRate > 25 ? '#ef4444' : '#3b82f6'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-card hover:shadow-card-hover transition-shadow duration-300">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">近30天趋势</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trends} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#64748b" />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 12 }}
                stroke="#3b82f6"
                label={{ value: '会话数', angle: -90, position: 'insideLeft', fill: '#3b82f6' }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 12 }}
                stroke="#20C997"
                label={{ value: '响应时间(s)', angle: 90, position: 'insideRight', fill: '#20C997' }}
              />
              <Tooltip />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="sessions"
                name="会话数"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="avgResponseTime"
                name="平均响应时间"
                stroke="#20C997"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-card hover:shadow-card-hover transition-shadow duration-300">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-warning-500" />
          <h3 className="text-lg font-semibold text-slate-800">需关注语言对</h3>
        </div>
        {alerts.length === 0 ? (
          <div className="text-slate-500 text-center py-8">暂无需要关注的语言对</div>
        ) : (
          <div className="space-y-3">
            {alerts.map((stat) => (
              <div
                key={stat.language}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getFlag(stat.language)}</span>
                  <div>
                    <p className="font-medium text-slate-800">{stat.label}</p>
                    <p className="text-sm text-slate-500">{stat.language.toUpperCase()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-xs text-slate-500">修正率</p>
                    <p
                      className={cn(
                        'font-semibold',
                        stat.correctionRate > 20 ? 'text-red-500' : 'text-slate-700'
                      )}
                    >
                      {stat.correctionRate}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">平均响应</p>
                    <p
                      className={cn(
                        'font-semibold',
                        stat.avgResponseTime > 60 ? 'text-red-500' : 'text-slate-700'
                      )}
                    >
                      {stat.avgResponseTime}s
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-warning-100 text-warning-600 text-xs font-medium rounded-full">
                    建议补充人工翻译
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function getFlag(lang: string): string {
  const flags: Record<string, string> = {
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
  return flags[lang] || '🌐';
}

interface OverviewCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  suffix: string;
  trend?: { value: number; positive: boolean };
  iconBg: string;
}

function OverviewCard({ icon, label, value, suffix, trend, iconBg }: OverviewCardProps) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 mb-1">{label}</p>
          <p className="text-3xl font-bold text-slate-800">
            {value.toLocaleString()}
            <span className="text-lg font-medium text-slate-400 ml-1">{suffix}</span>
          </p>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className={cn('w-4 h-4', trend.positive ? 'text-success-500' : 'text-red-500')} />
              <span className={cn('text-sm font-medium', trend.positive ? 'text-success-500' : 'text-red-500')}>
                {trend.positive ? '+' : ''}{trend.value}%
              </span>
              <span className="text-sm text-slate-400">较昨日</span>
            </div>
          )}
        </div>
        <div className={cn('p-3 rounded-xl', iconBg)}>{icon}</div>
      </div>
    </div>
  );
}
