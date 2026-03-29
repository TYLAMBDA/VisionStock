import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import NotificationPanel from './NotificationPanel';
import UserProfilePanel from './UserProfilePanel';
import ProfileModal from './ProfileModal';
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

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-background font-sans text-on-surface transition-colors">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-50 flex h-screen w-64 flex-col gap-1 overflow-y-auto border-r border-outline-variant/20 bg-surface-lowest p-4 transition-colors">
        <div className="mb-6 px-2">
          <h1 className="font-headline text-xl font-extrabold text-primary">慧识仓</h1>
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">Intelligent Warehouse</p>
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
        <div className="mt-auto border-t border-outline-variant/20 pt-6 relative transition-colors">
          <div 
            className="flex items-center justify-between p-2 hover:bg-surface-container-low rounded-xl cursor-pointer transition-colors"
            onClick={() => setIsProfileOpen(true)}
          >
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100"
                alt="User"
                className="h-10 w-10 rounded-full object-cover ring-2 ring-primary-fixed"
              />
              <div>
                <p className="text-xs font-bold text-on-surface">林艺云</p>
                <p className="text-[10px] text-on-surface-variant">首席工艺师</p>
              </div>
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); handleLogout(); }}
              className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-full transition-colors"
              title="退出登录"
            >
              <LogOutIcon size={18} />
            </button>
          </div>
          <UserProfilePanel 
            isOpen={isProfileOpen} 
            onClose={() => setIsProfileOpen(false)} 
            onOpenProfile={() => setIsProfileModalOpen(true)}
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex min-h-screen flex-1 flex-col pb-8">
        {children}

        {/* Footer */}
        <footer className="mt-auto flex items-center justify-between px-8 text-[10px] font-medium text-on-surface-variant transition-colors">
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

      <NotificationPanel />
      <ProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
    </div>
  );
}

function NavItem({ to, icon, label, active = false }: { to: string; icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition-all duration-200 hover:translate-x-1 ${
        active
          ? 'bg-surface-container-low text-primary shadow-sm font-bold'
          : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary font-medium'
      }`}
    >
      <span className={active ? 'text-primary' : ''}>{icon}</span>
      <span>{label}</span>
    </Link>
  );
}
