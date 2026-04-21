import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, LayoutGrid, Mail, Palette, Plus, Search, Shield, UserCog, X } from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';
import { USER_AVATAR } from '../lib/assets';

type UserRole = '管理员' | '仓管员' | '访客';
type UserStatus = '活跃中' | '已停用';

interface ManagedUser {
  id: number;
  name: string;
  role: UserRole;
  status: UserStatus;
}

const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  管理员: ['实时识别', '人工复核', '入库管理', '出库管理', '物料维护', '系统设置', '用户管理'],
  仓管员: ['实时识别', '人工复核', '入库管理', '出库管理', '物料维护'],
  访客: ['监控看板', '识别记录', '物料查看'],
};

export default function Settings() {
  const [emailNotify, setEmailNotify] = React.useState(true);
  const [isUserModalOpen, setIsUserModalOpen] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<ManagedUser | null>(null);
  const [users, setUsers] = React.useState<ManagedUser[]>([
    { id: 1, name: '林晓艺', role: '管理员', status: '活跃中' },
    { id: 2, name: '周建国', role: '仓管员', status: '活跃中' },
    { id: 3, name: '陈佩仪', role: '访客', status: '已停用' },
  ]);

  const selectedUser = editingUser ?? users[0];
  const activePermissions = selectedUser.status === '活跃中' ? ROLE_PERMISSIONS[selectedUser.role] : [];
  const blockedPermissions = ROLE_PERMISSIONS[selectedUser.role].filter((item) => !activePermissions.includes(item));

  const upsertUser = (payload: Omit<ManagedUser, 'id'>) => {
    if (editingUser) {
      setUsers((current) => current.map((item) => (item.id === editingUser.id ? { ...item, ...payload } : item)));
      toast.success(`已更新 ${payload.name} 的账户状态与权限`);
    } else {
      setUsers((current) => [...current, { id: Date.now(), ...payload }]);
      toast.success(`已新增用户 ${payload.name}`);
    }
    setEditingUser(null);
    setIsUserModalOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-outline-variant/30 bg-surface-lowest/85 px-8 py-4 backdrop-blur-xl">
        <div>
          <h1 className="font-headline text-2xl font-extrabold text-on-surface">系统设置</h1>
          <p className="mt-1 text-sm text-on-surface-variant">统一管理用户状态、权限边界、通知策略与物料分类。</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
            <input
              className="w-64 rounded-full bg-surface-container-low py-2 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:ring-2 focus:ring-primary/20"
              placeholder="搜索设置项..."
              type="text"
            />
          </div>
          <button onClick={openNotifications} className="rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-container-low">
            <Bell size={20} />
          </button>
          <ThemeToggle />
        </div>
      </header>

      <div className="space-y-8 px-8 py-8">
        <section className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm xl:col-span-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-headline text-xl font-bold text-on-surface">用户与权限管理</h2>
                <p className="mt-1 text-sm text-on-surface-variant">用户状态变更后，可执行权限会立即收缩或恢复。</p>
              </div>
              <button
                onClick={() => {
                  setEditingUser(null);
                  setIsUserModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm shadow-primary/20 transition-opacity hover:opacity-90"
              >
                <Plus size={14} />
                新增用户
              </button>
            </div>

            <div className="space-y-4">
              {users.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  onEdit={() => {
                    setEditingUser(user);
                    setIsUserModalOpen(true);
                  }}
                  onToggle={() => {
                    setUsers((current) =>
                      current.map((item) =>
                        item.id === user.id
                          ? { ...item, status: item.status === '活跃中' ? '已停用' : '活跃中' }
                          : item
                      )
                    );
                    toast.success(`${user.name} 已切换为${user.status === '活跃中' ? '停用' : '活跃'}状态`);
                  }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-8 xl:col-span-5">
            <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                  <UserCog size={20} />
                </div>
                <div>
                  <h3 className="font-headline text-lg font-bold text-on-surface">权限快照</h3>
                  <p className="text-sm text-on-surface-variant">当前以 {selectedUser.name} 为例展示权限边界。</p>
                </div>
              </div>

              <div className="rounded-2xl bg-surface-container-low p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={USER_AVATAR} alt={selectedUser.name} className="h-12 w-12 rounded-2xl object-cover ring-1 ring-outline-variant/30" />
                    <div>
                      <p className="text-sm font-bold text-on-surface">{selectedUser.name}</p>
                      <p className="text-xs text-on-surface-variant">{selectedUser.role} · {selectedUser.status}</p>
                    </div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-[10px] font-bold ${selectedUser.status === '活跃中' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-zinc-500/10 text-zinc-500'}`}>
                    {selectedUser.status}
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">可执行权限</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {activePermissions.length > 0 ? activePermissions.map((permission) => (
                    <span key={permission} className="rounded-full bg-primary/10 px-3 py-2 text-xs font-bold text-primary">
                      {permission}
                    </span>
                  )) : <span className="text-sm text-on-surface-variant">当前状态为停用，所有操作已冻结。</span>}
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">停用后受限</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {blockedPermissions.length > 0 ? blockedPermissions.map((permission) => (
                    <span key={permission} className="rounded-full bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-500">
                      {permission}
                    </span>
                  )) : <span className="text-sm text-on-surface-variant">当前角色没有额外受限项。</span>}
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-2xl bg-amber-500/10 p-3 text-amber-600">
                  <LayoutGrid size={20} />
                </div>
                <div>
                  <h3 className="font-headline text-lg font-bold text-on-surface">物料分类管理</h3>
                  <p className="text-sm text-on-surface-variant">与物料库图片资料联动的分类结构。</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {[
                  ['毛线类', '适合线材、棉线、卷装库存'],
                  ['拼豆类', '适合盘、板、豆粒与熨烫辅材'],
                  ['工具类', '适合枪、针、剪、夹等操作工具'],
                  ['花艺类', '适合花芯、花艺杆、胶带与造型辅材'],
                ].map(([title, desc]) => (
                  <div key={title} className="rounded-2xl bg-surface-container-low px-4 py-4">
                    <p className="text-sm font-bold text-on-surface">{title}</p>
                    <p className="mt-1 text-xs text-on-surface-variant">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-2xl bg-orange-500/10 p-3 text-orange-600">
                <Mail size={20} />
              </div>
              <div>
                <h3 className="font-headline text-lg font-bold text-on-surface">通知策略</h3>
                <p className="text-sm text-on-surface-variant">控制预警与识别复核的提醒方式。</p>
              </div>
            </div>

            <div className="rounded-2xl bg-surface-container-low p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-on-surface">邮件通知</p>
                  <p className="text-xs text-on-surface-variant">低库存、识别异常与人工复核都会进入通知队列。</p>
                </div>
                <button
                  onClick={() => {
                    setEmailNotify((current) => !current);
                    toast.success(emailNotify ? '已关闭邮件通知' : '已开启邮件通知');
                  }}
                  className={`relative h-6 w-12 rounded-full transition-colors ${emailNotify ? 'bg-primary' : 'bg-surface-container-high'}`}
                >
                  <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${emailNotify ? 'right-1' : 'left-1'}`} />
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                <Shield size={20} />
              </div>
              <div>
                <h3 className="font-headline text-lg font-bold text-on-surface">权限规则</h3>
                <p className="text-sm text-on-surface-variant">停用用户只保留登录留痕，不保留操作权限。</p>
              </div>
            </div>
            <ul className="space-y-3 text-sm text-on-surface">
              <li className="rounded-2xl bg-surface-container-low px-4 py-3">管理员：全量操作与配置权限。</li>
              <li className="rounded-2xl bg-surface-container-low px-4 py-3">仓管员：识别、复核、出入库、物料维护。</li>
              <li className="rounded-2xl bg-surface-container-low px-4 py-3">访客：仅看板、记录与只读查询。</li>
            </ul>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 p-6 text-white shadow-xl">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-zinc-400">System Status</p>
                <h3 className="mt-2 font-headline text-2xl font-extrabold">v4.2.0</h3>
              </div>
              <div className="rounded-full bg-emerald-500/15 px-3 py-1 text-[10px] font-bold text-emerald-400">ONLINE</div>
            </div>
            <div className="space-y-4 text-sm text-zinc-300">
              <p>当前用户权限切换与人工复核流程已经收敛到同一套界面风格里。</p>
              <p>停用账户后，会立即失去识别、复核、出入库与系统设置操作能力。</p>
            </div>
            <button
              onClick={() => toast.info('当前已是最新配置快照')}
              className="mt-8 w-full rounded-full bg-white/10 px-4 py-3 text-sm font-bold backdrop-blur-sm transition-colors hover:bg-white/15"
            >
              检查系统配置
            </button>
          </div>
        </section>
      </div>

      <AddUserModal
        isOpen={isUserModalOpen}
        onClose={() => {
          setIsUserModalOpen(false);
          setEditingUser(null);
        }}
        initialData={editingUser}
        onSave={upsertUser}
      />
    </>
  );
}

function UserRow({ user, onEdit, onToggle }: { user: ManagedUser; onEdit: () => void; onToggle: () => void }) {
  const permissions = user.status === '活跃中' ? ROLE_PERMISSIONS[user.role] : [];

  return (
    <div className={`rounded-2xl border border-outline-variant bg-surface-container-lowest p-4 transition-colors ${user.status === '已停用' ? 'opacity-70' : ''}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
          <img src={USER_AVATAR} alt={user.name} className="h-12 w-12 rounded-2xl object-cover ring-1 ring-outline-variant/30" />
          <div>
            <p className="text-sm font-bold text-on-surface">{user.name}</p>
            <p className="text-xs text-on-surface-variant">{user.role}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-[10px] font-bold ${user.status === '活跃中' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-zinc-500/10 text-zinc-500'}`}>
            {user.status}
          </span>
          <button onClick={onEdit} className="rounded-full border border-outline-variant px-3 py-2 text-xs font-bold text-on-surface hover:bg-surface-container-low">
            编辑
          </button>
          <button onClick={onToggle} className="rounded-full bg-primary px-3 py-2 text-xs font-bold text-white">
            {user.status === '活跃中' ? '停用' : '激活'}
          </button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {permissions.length > 0 ? permissions.map((permission) => (
          <span key={permission} className="rounded-full bg-surface-container-low px-3 py-1.5 text-[10px] font-bold text-on-surface">
            {permission}
          </span>
        )) : <span className="text-xs text-on-surface-variant">该账户已停用，当前不具备任何业务权限。</span>}
      </div>
    </div>
  );
}

function AddUserModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: Omit<ManagedUser, 'id'>) => void;
  initialData: ManagedUser | null;
}) {
  const [name, setName] = React.useState('');
  const [role, setRole] = React.useState<UserRole>('仓管员');
  const [status, setStatus] = React.useState<UserStatus>('活跃中');

  React.useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setRole(initialData.role);
      setStatus(initialData.status);
    } else {
      setName('');
      setRole('仓管员');
      setStatus('活跃中');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm" />
      <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="pointer-events-auto relative w-full max-w-lg overflow-hidden rounded-3xl border border-outline-variant/30 bg-surface shadow-2xl dark:bg-surface-container-low"
        >
          <div className="absolute -inset-1 z-[-1] bg-gradient-to-r from-primary/20 via-secondary/20 to-tertiary/20 opacity-50 blur-xl" />
          <div className="flex items-center justify-between border-b border-outline-variant/20 bg-gradient-to-r from-zinc-50 to-white px-6 py-6 dark:from-zinc-800/50 dark:to-zinc-900">
            <div>
              <h2 className="font-headline text-xl font-extrabold text-on-surface">{initialData ? '编辑账户' : '新增账户'}</h2>
              <p className="mt-1 text-xs text-on-surface-variant">状态不同，系统权限会自动联动。</p>
            </div>
            <button onClick={onClose} className="rounded-full p-2 text-on-surface-variant hover:bg-surface-container">
              <X size={18} />
            </button>
          </div>

          <div className="space-y-5 p-6">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant">用户姓名</label>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:ring-2 focus:ring-primary/20"
                placeholder="例如：王艺晨"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant">角色</label>
                <select value={role} onChange={(event) => setRole(event.target.value as UserRole)} className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:ring-2 focus:ring-primary/20">
                  <option value="管理员">管理员</option>
                  <option value="仓管员">仓管员</option>
                  <option value="访客">访客</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant">状态</label>
                <select value={status} onChange={(event) => setStatus(event.target.value as UserStatus)} className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:ring-2 focus:ring-primary/20">
                  <option value="活跃中">活跃中</option>
                  <option value="已停用">已停用</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-outline-variant/20 bg-surface-container-lowest px-6 py-5 dark:bg-surface-container">
            <button onClick={onClose} className="rounded-full px-5 py-2.5 text-sm font-bold text-on-surface-variant hover:bg-surface-container">
              取消
            </button>
            <button
              onClick={() => {
                if (!name.trim()) {
                  toast.error('请输入用户姓名');
                  return;
                }
                onSave({ name: name.trim(), role, status });
              }}
              className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-primary/20"
            >
              保存账户
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
