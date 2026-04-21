import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Bell, Users, Edit, RotateCcw, LayoutGrid, PenTool, Flower2, Grid, ChevronRight, PlusCircle, BellRing, Mail, Palette, Wand2, X, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';

export default function Settings() {
  const [emailNotify, setEmailNotify] = React.useState(true);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = React.useState(false);
  const [categories, setCategories] = React.useState([
    { id: 1, label: '扭扭棒', icon: <PenTool size={16} />, color: 'text-pink-500', bg: 'bg-pink-500/20' },
    { id: 2, label: '毛线', icon: <Flower2 size={16} />, color: 'text-orange-500', bg: 'bg-orange-500/20' },
    { id: 3, label: '拼豆', icon: <Grid size={16} />, color: 'text-yellow-500', bg: 'bg-yellow-500/20' }
  ]);
  const [isUserModalOpen, setIsUserModalOpen] = React.useState(false);
  const [editUser, setEditUser] = React.useState<any>(null);
  const [users, setUsers] = React.useState([
    { id: 1, name: '林晓云', role: '管理员 (Admin)', status: '活跃中', active: true },
    { id: 2, name: '周建国', role: '仓管员 (Staff)', status: '活跃中', active: true },
    { id: 3, name: '陈佩佩', role: '访客 (Guest)', status: '已停用', active: false }
  ]);

  return (
    <>
      <header className="w-full sticky top-0 z-40 bg-surface-lowest/80 backdrop-blur-xl flex justify-between items-center px-8 py-4 shadow-sm shadow-primary/5 border-b border-outline-variant/50">
        <h1 className="text-xl font-bold text-primary tracking-tight font-headline">系统设置</h1>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <span className="absolute inset-y-0 left-3 flex items-center text-on-surface-variant">
              <Search size={16} />
            </span>
            <input className="pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-full text-sm focus:ring-2 focus:ring-primary w-64 transition-all text-on-surface placeholder:text-on-surface-variant" placeholder="搜索设置项..." type="text"/>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={openNotifications}
              className="p-2 text-on-surface-variant hover:bg-surface-container-low rounded-full transition-colors cursor-pointer"
            >
              <Bell size={20} />
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        {/* Bento Grid Section 1: Management */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* User & Permission Management */}
          <div className="lg:col-span-2 bg-surface-lowest rounded-lg p-8 shadow-sm relative overflow-hidden border border-outline-variant">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-container/20 flex items-center justify-center text-primary">
                  <Users size={20} />
                </div>
                <h2 className="text-xl font-bold font-headline text-on-surface">用户与权限管理</h2>
              </div>
              <button 
                onClick={() => setIsUserModalOpen(true)}
                className="px-5 py-2 bg-gradient-to-r from-primary to-pink-400 text-white rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95"
              >
                新增用户
              </button>
            </div>
            <div className="space-y-4">
              {users.map(u => (
                <UserRow 
                  key={u.id} 
                  name={u.name} 
                  role={u.role} 
                  status={u.status} 
                  active={u.active} 
                  onEdit={() => setEditUser(u)}
                />
              ))}
            </div>
          </div>
          {/* Material Classification */}
          <div className="bg-surface-container-lowest rounded-lg p-8 shadow-sm flex flex-col border border-outline-variant">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-500">
                <LayoutGrid size={20} />
              </div>
              <h2 className="text-xl font-bold font-headline text-on-surface">物料分类管理</h2>
            </div>
            <div className="flex-1 space-y-3">
              {categories.map(cat => (
                <CategoryRow key={cat.id} icon={cat.icon} label={cat.label} color={cat.color} bg={cat.bg} />
              ))}
              <div className="mt-4 pt-4 border-t border-outline-variant">
                <button 
                  onClick={() => setIsCategoryModalOpen(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-full border-2 border-dashed border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary transition-all text-sm font-bold"
                >
                  <PlusCircle size={18} /> 添加分类
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* Bento Grid Section 2: Global Configs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Inventory Thresholds */}
          <div className="lg:col-span-2 bg-surface-lowest rounded-lg p-8 shadow-sm border border-outline-variant">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white">
                <BellRing size={20} />
              </div>
              <h2 className="text-xl font-bold font-headline text-on-surface">全局库存预警阈值</h2>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-bold text-on-surface">
                  <span>低库存警戒线</span>
                  <span className="text-primary">20%</span>
                </div>
                <div className="h-4 w-full bg-primary-container/20 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full w-[20%]"></div>
                </div>
                <p className="text-xs text-on-surface-variant">当库存低于总量的20%时，系统将自动触发预警通知。</p>
              </div>
              <div className="flex items-center justify-between p-4 bg-surface-container-lowest rounded-xl border border-outline-variant">
                <div className="flex items-center gap-3">
                  <Mail className="text-orange-500" size={20} />
                  <span className="text-sm font-medium text-on-surface">启用邮件通知</span>
                </div>
                <div 
                  onClick={() => {
                    setEmailNotify(!emailNotify);
                    toast.success(emailNotify ? '已关闭邮件通知' : '已开启邮件通知');
                  }}
                  className={`w-12 h-6 ${emailNotify ? 'bg-primary' : 'bg-surface-container-high'} rounded-full relative cursor-pointer transition-colors`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${emailNotify ? 'right-1' : 'left-1'}`}></div>
                </div>
              </div>
            </div>
          </div>
          {/* Theme Settings Preview */}
          <div className="bg-surface-lowest rounded-lg p-8 shadow-sm border border-outline-variant">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center text-on-surface-variant">
                <Palette size={20} />
              </div>
              <h2 className="text-xl font-bold font-headline text-on-surface">界面主题</h2>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <div 
                onClick={() => toast.success('已应用默认主题')}
                className="border-2 border-primary p-3 rounded-xl cursor-pointer bg-primary-container/10"
              >
                <div className="aspect-video bg-surface-lowest rounded-lg mb-2 flex items-center justify-center shadow-inner overflow-hidden border border-primary/20">
                  <div className="flex gap-1">
                    <div className="w-4 h-4 rounded-full bg-primary"></div>
                    <div className="w-4 h-4 rounded-full bg-amber-400"></div>
                    <div className="w-4 h-4 rounded-full bg-orange-500"></div>
                  </div>
                </div>
                <div className="text-center font-bold text-xs text-on-surface">默认 (暖色科技)</div>
              </div>
              <div 
                onClick={() => toast.info('该主题即将推出，敬请期待！')}
                className="border-2 border-transparent p-3 rounded-xl cursor-pointer hover:bg-surface-container-low transition-colors"
              >
                <div className="aspect-video bg-surface-container-highest rounded-lg mb-2 flex items-center justify-center shadow-inner relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 to-blue-900/20"></div>
                  <Wand2 className="text-on-surface-variant" size={20} />
                </div>
                <div className="text-center font-medium text-on-surface-variant text-xs">匠心魔法 (即将推出)</div>
              </div>
            </div>
          </div>
          {/* System Info Card */}
          <div className="bg-gradient-to-br from-zinc-800 to-zinc-950 dark:from-surface-highest dark:to-surface-high rounded-lg p-8 shadow-xl text-white flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="text-xs font-bold text-zinc-400 tracking-widest uppercase">System Status</span>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[10px] text-emerald-400 font-bold">ONLINE</span>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter">Current Version</div>
                  <div className="text-xl font-headline font-black text-primary">v2.4.0-Stable</div>
                </div>
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter">Last Backup</div>
                  <div className="text-sm font-medium">今天 04:30 AM</div>
                </div>
              </div>
            </div>
            <button 
              onClick={() => toast.info('当前已是最新版本')}
              className="mt-8 w-full py-2 bg-white/10 hover:bg-white/20 rounded-full text-xs font-bold transition-all backdrop-blur-sm"
            >
              检查更新
            </button>
          </div>
        </div>
        {/* Footer Meta */}
        <div className="flex justify-between items-center text-[10px] font-bold text-on-surface-variant uppercase tracking-widest px-4 pb-8">
          <div>© 2024 慧识仓智能仓储系统 - 版权所有</div>
          <div className="flex gap-4">
            <a className="hover:text-primary transition-colors" href="#">隐私权政策</a>
            <a className="hover:text-primary transition-colors" href="#">服务条款</a>
          </div>
        </div>
      </div>
      <AddUserModal 
        isOpen={isUserModalOpen || Boolean(editUser)}
        onClose={() => {
          setIsUserModalOpen(false);
          setEditUser(null);
        }}
        initialData={editUser}
        onAdd={(userData: any) => {
          if (editUser) {
            setUsers(users.map(u => u.id === editUser.id ? { ...u, ...userData } : u));
            toast.success(`已成功修改用户: ${userData.name}`);
          } else {
            setUsers([...users, { id: Date.now(), ...userData, status: '活跃中', active: true }]);
            toast.success(`已成功添加用户: ${userData.name}`);
          }
          setIsUserModalOpen(false);
          setEditUser(null);
        }}
      />
      <AddCategoryModal 
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onAdd={(newCategory: any) => {
          setCategories([...categories, { id: Date.now(), ...newCategory }]);
          toast.success(`已成功添加分类: ${newCategory.label}`);
          setIsCategoryModalOpen(false);
        }}
      />
    </>
  );
}

function AddUserModal({ isOpen, onClose, onAdd, initialData }: any) {
  const [name, setName] = React.useState('');
  const [role, setRole] = React.useState('仓管员 (Staff)');

  React.useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setRole(initialData.role || '仓管员 (Staff)');
    } else {
      setName('');
      setRole('仓管员 (Staff)');
    }
  }, [initialData, isOpen]);
  
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm" />
      <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center p-4">
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-md bg-surface dark:bg-surface-container-low rounded-3xl shadow-2xl flex flex-col pointer-events-auto border border-outline-variant/30 overflow-hidden relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-pink-400/20 to-amber-500/20 blur-xl opacity-50 z-[-1]"></div>
          <div className="px-6 py-6 border-b border-outline-variant/20 flex items-center justify-between bg-gradient-to-r from-zinc-50 to-white dark:from-zinc-800/50 dark:to-zinc-900">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-pink-400 flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <Users size={24} />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-on-surface font-headline tracking-tight">{initialData ? '编辑用户信息' : '新增系统用户'}</h2>
                <p className="text-xs text-on-surface-variant mt-1">设置内部人员的操作权限</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant active:scale-95 transition-all"><X size={20} /></button>
          </div>
          <div className="p-6 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                用户姓名 <span className="text-error">*</span>
              </label>
              <input 
                value={name}
                onChange={e => setName(e.target.value)}
                autoFocus
                placeholder="例如: 王大力"
                className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface placeholder:text-on-surface-variant/50 font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                授权角色 <span className="text-error">*</span>
              </label>
              <select 
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface font-bold"
              >
                <option value="管理员 (Admin)">管理员 (Admin)</option>
                <option value="仓管员 (Staff)">仓管员 (Staff)</option>
                <option value="访客 (Guest)">访客 (Guest)</option>
              </select>
            </div>
          </div>
          <div className="p-6 pt-2 flex gap-3">
            <button onClick={onClose} className="flex-1 py-3 bg-surface-container-low hover:bg-surface-container rounded-full text-sm font-bold text-on-surface-variant transition-colors">取消</button>
            <button 
              onClick={() => {
                if (!name) return toast.error('请输入用户姓名');
                onAdd({ name, role });
              }}
              className="flex-1 py-3 bg-primary hover:bg-primary/90 rounded-full text-sm font-bold text-on-primary shadow-lg shadow-primary/20 transition-all active:scale-95"
            >{initialData ? '确认修改' : '确认添加'}</button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function AddCategoryModal({ isOpen, onClose, onAdd }: any) {
  const [label, setLabel] = React.useState('');
  
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm" />
      <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center p-4">
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-md bg-surface dark:bg-surface-container-low rounded-3xl shadow-2xl flex flex-col pointer-events-auto border border-outline-variant/30 overflow-hidden relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-pink-400/20 to-amber-500/20 blur-xl opacity-50 z-[-1]"></div>
          <div className="px-6 py-6 border-b border-outline-variant/20 flex items-center justify-between bg-gradient-to-r from-zinc-50 to-white dark:from-zinc-800/50 dark:to-zinc-900">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-pink-400 flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <Plus size={24} />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-on-surface font-headline tracking-tight">新建物料分类</h2>
                <p className="text-xs text-on-surface-variant mt-1">定制您的专属标签以更好管理物资</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant active:scale-95 transition-all"><X size={20} /></button>
          </div>
          <div className="p-6 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                分类名称 <span className="text-error">*</span>
              </label>
              <input 
                value={label}
                onChange={e => setLabel(e.target.value)}
                autoFocus
                placeholder="例如: 辅料、包装..."
                className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface placeholder:text-on-surface-variant/50 font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">
                选择图标颜色预设
              </label>
              <div className="flex items-center justify-between gap-2 p-2 bg-surface-container-lowest rounded-xl border border-outline-variant/20">
                <div className="w-10 h-10 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-500 cursor-pointer border-2 border-pink-500">
                  <LayoutGrid size={16} />
                </div>
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 cursor-pointer border-2 border-transparent hover:border-blue-500/30">
                  <LayoutGrid size={16} />
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 cursor-pointer border-2 border-transparent hover:border-emerald-500/30">
                  <LayoutGrid size={16} />
                </div>
                <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500 cursor-pointer border-2 border-transparent hover:border-purple-500/30">
                  <LayoutGrid size={16} />
                </div>
              </div>
            </div>
          </div>
          <div className="p-6 pt-2 flex gap-3">
            <button onClick={onClose} className="flex-1 py-3 bg-surface-container-low hover:bg-surface-container rounded-full text-sm font-bold text-on-surface-variant transition-colors">取消</button>
            <button 
              onClick={() => {
                if (!label) return toast.error('请输入分类名称');
                onAdd({ label, icon: <LayoutGrid size={16} />, color: 'text-pink-500', bg: 'bg-pink-500/20' });
              }}
              className="flex-1 py-3 bg-primary hover:bg-primary/90 rounded-full text-sm font-bold text-on-primary shadow-lg shadow-primary/20 transition-all active:scale-95"
            >确认添加</button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function UserRow({ name, role, status, active, onEdit }: any) {
  return (
    <div className={`flex items-center justify-between p-4 bg-surface-container-lowest rounded-xl hover:shadow-md transition-shadow border border-outline-variant ${!active ? 'opacity-60' : ''}`}>
      <div className="flex items-center gap-4">
        <img className={`w-12 h-12 rounded-full object-cover shadow-inner ${!active ? 'grayscale' : ''}`} src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" alt={name} />
        <div>
          <div className="font-bold text-on-surface">{name}</div>
          <div className="text-xs text-on-surface-variant font-medium">{role}</div>
        </div>
      </div>
      <div className="flex items-center gap-6">
        <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${active ? 'bg-primary-container/20 text-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>
          {status}
        </span>
        <button 
          onClick={onEdit}
          className="text-on-surface-variant hover:text-primary transition-colors"
        >
          {active ? <Edit size={18} /> : <RotateCcw size={18} />}
        </button>
      </div>
    </div>
  );
}

function CategoryRow({ icon, label, color, bg }: any) {
  return (
    <div 
      onClick={() => toast.success(`已打开分类设置: ${label}`)}
      className="flex items-center justify-between p-3 bg-surface-lowest rounded-full group cursor-pointer border border-outline-variant hover:border-primary/50 transition-all shadow-sm"
    >
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-full ${bg} flex items-center justify-center ${color}`}>
          {icon}
        </div>
        <span className="text-sm font-bold text-on-surface">{label}</span>
      </div>
      <ChevronRight className="text-outline-variant group-hover:text-primary" size={18} />
    </div>
  );
}
