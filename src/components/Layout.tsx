import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  BarChart3,
  BookOpen,
  History,
  Settings,
  Globe,
  LogOut,
  ChevronRight,
  User,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';

const menuItems = [
  {
    path: '/workbench',
    label: '客服工作台',
    icon: MessageSquare,
    roles: ['agent', 'admin'],
  },
  {
    path: '/dashboard',
    label: '数据仪表盘',
    icon: BarChart3,
    roles: ['admin'],
  },
  {
    path: '/glossary',
    label: '术语管理',
    icon: BookOpen,
    roles: ['admin'],
  },
  {
    path: '/history',
    label: '历史对话',
    icon: History,
    roles: ['agent', 'admin'],
  },
  {
    path: '/settings',
    label: '系统设置',
    icon: Settings,
    roles: ['admin'],
  },
];

const breadcrumbMap: Record<string, string> = {
  '/workbench': '客服工作台',
  '/dashboard': '数据仪表盘',
  '/glossary': '术语管理',
  '/history': '历史对话',
  '/settings': '系统设置',
};

export default function Layout() {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const visibleMenuItems = menuItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  const currentBreadcrumb = breadcrumbMap[location.pathname] || '';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-slate-50">
      <aside className="w-[220px] flex-shrink-0 bg-brand-900 flex flex-col">
        <div className="h-16 flex items-center px-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-white font-semibold text-sm leading-tight">
                LinguaServe
              </div>
              <div className="text-white/60 text-xs leading-tight">
                多语言客服
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-4 px-3 overflow-y-auto">
          <div className="space-y-1">
            {visibleMenuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                      isActive
                        ? 'bg-white/15 text-white shadow-inner'
                        : 'text-white/70 hover:text-white hover:bg-white/8'
                    )
                  }
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User className="w-4 h-4 text-white" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-sm font-medium truncate">
                {user?.name}
              </div>
              <div className="text-white/50 text-xs">
                {user?.role === 'admin' ? '管理员' : '客服'}
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-400">首页</span>
            {currentBreadcrumb && (
              <>
                <ChevronRight className="w-4 h-4 text-slate-300" />
                <span className="text-slate-700 font-medium">
                  {currentBreadcrumb}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <User className="w-4 h-4 text-brand-700" />
                )}
              </div>
              <span className="text-sm text-slate-700 font-medium">
                {user?.name}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span>退出</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <div className="animate-fade-in h-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
