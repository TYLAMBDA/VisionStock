import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import {
  LayoutDashboard,
  Scan,
  Package,
  LogIn,
  LogOut,
  Activity,
  ClipboardCheck,
  AlertTriangle,
  History,
  BarChart2,
  Settings,
  Search,
  Bell,
  Plus,
  LogOut as LogOutIcon
} from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-background font-sans text-on-surface">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-50 flex h-screen w-64 flex-col gap-1 overflow-y-auto border-r border-zinc-100 bg-zinc-50 p-4">
        <div className="mb-6 px-2">
          <h1 className="font-headline text-xl font-extrabold text-primary">慧识仓</h1>
          <p className="text-[10px] uppercase tracking-widest text-zinc-400">Intelligent Warehouse</p>
        </div>
        <nav className="flex flex-col gap-1">
          <NavItem to="/monitoring" icon={<LayoutDashboard size={20} />} label="仪表盘" active={location.pathname === '/monitoring'} />
          <NavItem to="/recognition" icon={<Scan size={20} />} label="实时识别" active={location.pathname === '/recognition'} />
          <NavItem to="/inventory" icon={<Package size={20} />} label="物料库" active={location.pathname === '/inventory'} />
          <NavItem to="/inbound" icon={<LogIn size={20} />} label="入库管理" active={location.pathname === '/inbound'} />
          <NavItem to="/outbound" icon={<LogOut size={20} />} label="出库管理" active={location.pathname === '/outbound'} />
          <NavItem to="/stocktake" icon={<ClipboardCheck size={20} />} label="盘点中心" active={location.pathname === '/stocktake'} />
          <NavItem to="/alerts" icon={<AlertTriangle size={20} />} label="预警中心" active={location.pathname === '/alerts'} />
          <NavItem to="/history" icon={<History size={20} />} label="识别记录" active={location.pathname === '/history'} />
          <NavItem to="/analytics" icon={<BarChart2 size={20} />} label="数据分析" active={location.pathname === '/analytics'} />
          <NavItem to="/settings" icon={<Settings size={20} />} label="系统设置" active={location.pathname === '/settings'} />
        </nav>
        <div className="mt-auto border-t border-zinc-100 pt-6">
          <div className="flex items-center justify-between p-2">
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100"
                alt="User"
                className="h-10 w-10 rounded-full object-cover ring-2 ring-primary-fixed"
              />
              <div>
                <p className="text-xs font-bold text-on-surface">林艺云</p>
                <p className="text-[10px] text-zinc-400">首席工艺师</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 text-zinc-400 hover:text-primary hover:bg-pink-50 rounded-full transition-colors"
              title="退出登录"
            >
              <LogOutIcon size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex min-h-screen flex-1 flex-col pb-8">
        {children}

        {/* Footer */}
        <footer className="mt-auto flex items-center justify-between px-8 text-[10px] font-medium text-zinc-400">
          <div className="flex gap-4">
            <span>系统版本: v4.2.0-Intelli</span>
            <span>最后自动保存: 14:02:31</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
            <span>所有识别网关运行正常</span>
          </div>
        </footer>
      </main>

      {/* FAB */}
      <button 
        onClick={() => toast.success('快速添加功能已准备就绪')}
        className="fixed bottom-8 right-8 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-on-secondary-container shadow-lg shadow-secondary/30 transition-all hover:scale-110 active:scale-90"
      >
        <Plus size={32} />
      </button>
    </div>
  );
}

function NavItem({ to, icon, label, active = false }: { to: string; icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition-all duration-200 hover:translate-x-1 ${
        active
          ? 'bg-white text-primary shadow-sm'
          : 'text-zinc-600 hover:bg-zinc-100 hover:text-primary'
      }`}
    >
      <span className={active ? 'text-primary' : ''}>{icon}</span>
      <span className="font-medium">{label}</span>
    </Link>
  );
}
