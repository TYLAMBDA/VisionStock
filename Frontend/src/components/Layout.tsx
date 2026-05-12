import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import NotificationPanel from './NotificationPanel';
import UserProfilePanel from './UserProfilePanel';
import ProfileModal from './ProfileModal';
import { SITE_LOGO, USER_AVATAR } from '../lib/assets';
import {
  Activity,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  LogOut as LogOutIcon,
  Package,
  Scan,
  Settings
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

  const workbenchActive =
    location.pathname === '/workbench' ||
    location.pathname === '/review' ||
    location.pathname === '/stocktake' ||
    location.pathname === '/alerts' ||
    location.pathname === '/analytics';

  return (
    <div className="flex min-h-screen bg-background font-sans text-on-surface transition-colors">
      <aside className="fixed left-0 top-0 z-50 flex h-screen w-64 flex-col gap-1 overflow-y-auto border-r border-outline-variant/20 bg-surface-lowest p-4 transition-colors">
        <div className="mb-6 px-2">
          <div className="flex items-center gap-3">
            <img src={SITE_LOGO} alt="慧识仓" className="h-11 w-11 rounded-2xl object-cover shadow-sm ring-1 ring-outline-variant/30" />
            <div>
              <h1 className="font-headline text-xl font-extrabold text-primary">慧识仓</h1>
              <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">Intelligent Warehouse</p>
            </div>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          <NavItem to="/monitoring" icon={<LayoutDashboard size={20} />} label="仪表盘" active={location.pathname === '/monitoring'} />
          <NavItem to="/recognition" icon={<Scan size={20} />} label="实时识别" active={location.pathname === '/recognition'} />
          <NavItem to="/inventory" icon={<Package size={20} />} label="物料库" active={location.pathname === '/inventory'} />
          <NavItem to="/inbound" icon={<LogIn size={20} />} label="入库管理" active={location.pathname === '/inbound'} />
          <NavItem to="/outbound" icon={<LogOut size={20} />} label="出库管理" active={location.pathname === '/outbound' || location.pathname === '/outbound/history'} />
          <NavItem to="/workbench" icon={<Activity size={20} />} label="库存智枢" active={workbenchActive} />
          <NavItem to="/history" icon={<History size={20} />} label="识别记录" active={location.pathname === '/history'} />
          <NavItem to="/settings" icon={<Settings size={20} />} label="系统设置" active={location.pathname === '/settings'} />
        </nav>

        <div className="relative mt-auto border-t border-outline-variant/20 pt-6 transition-colors">
          <div
            className="flex cursor-pointer items-center justify-between rounded-xl p-2 transition-colors hover:bg-surface-container-low"
            onClick={() => setIsProfileOpen(true)}
          >
            <div className="flex items-center gap-3">
              <img
                src={USER_AVATAR}
                alt="User"
                className="h-10 w-10 rounded-full object-cover ring-2 ring-primary-fixed"
              />
              <div>
                <p className="text-xs font-bold text-on-surface">林艺人</p>
                <p className="text-[10px] text-on-surface-variant">首席工艺师</p>
              </div>
            </div>
            <button
              onClick={(event) => {
                event.stopPropagation();
                handleLogout();
              }}
              className="rounded-full p-2 text-on-surface-variant transition-colors hover:bg-primary/10 hover:text-primary"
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

      <main className="ml-64 flex min-h-screen flex-1 flex-col pb-8">
        {children}

        <footer className="mt-auto flex items-center justify-between px-8 text-[10px] font-medium text-on-surface-variant transition-colors">
          <div className="flex gap-4">
            <span>系统版本: v4.2.0-Intelli</span>
            <span>最后自动保存: 14:02:31</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>所有识别网关运行正常</span>
          </div>
        </footer>
      </main>

      <NotificationPanel />
      <ProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
    </div>
  );
}

function NavItem({
  to,
  icon,
  label,
  active = false
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition-all duration-200 hover:translate-x-1 ${
        active
          ? 'bg-surface-container-low font-bold text-primary shadow-sm'
          : 'font-medium text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
      }`}
    >
      <span className={active ? 'text-primary' : ''}>{icon}</span>
      <span>{label}</span>
    </Link>
  );
}
