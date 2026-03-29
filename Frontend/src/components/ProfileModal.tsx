import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  BadgeCheck, 
  Lock, 
  Bell, 
  Moon, 
  Globe, 
  ChevronDown, 
  HelpCircle, 
  LogOut,
  ArrowLeft,
  KeyRound,
  Unlock,
  Key,
  ShieldCheck,
  Info
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTheme } from './ThemeProvider';
import { toast } from 'sonner';

type ViewState = 'profile' | 'change-password';

export default function ProfileModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [view, setView] = useState<ViewState>('profile');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/login');
    onClose();
  };

  // Reset view when modal closes
  React.useEffect(() => {
    if (!isOpen) {
      setTimeout(() => setView('profile'), 300);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
          />
          <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-end p-6 lg:p-12">
            <motion.div
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-full max-w-md bg-surface dark:bg-surface-container-low rounded-xl shadow-2xl flex flex-col h-full max-h-[850px] overflow-hidden border border-outline-variant/20 pointer-events-auto relative"
            >
              <button 
                onClick={onClose}
                className="absolute top-6 right-8 text-on-surface-variant hover:text-on-surface z-10 transition-colors"
              >
                <X size={24} />
              </button>

              <AnimatePresence mode="wait">
                {view === 'profile' ? (
                  <motion.div 
                    key="profile"
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -20, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col h-full"
                  >
                    {/* 1. Header: Profile Info */}
                    <div className="relative pt-12 pb-8 px-8 flex flex-col items-center text-center">
                      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-primary to-primary-container opacity-10"></div>
                      <div className="relative mb-4">
                        <div className="w-24 h-24 rounded-full border-4 border-surface dark:border-surface-container-low shadow-lg overflow-hidden ring-4 ring-primary/10">
                          <img 
                            alt="林晓云" 
                            className="w-full h-full object-cover" 
                            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200"
                          />
                        </div>
                        <div className="absolute bottom-0 right-0 bg-secondary-container text-on-secondary-container w-8 h-8 rounded-full border-2 border-surface dark:border-surface-container-low flex items-center justify-center">
                          <BadgeCheck size={16} className="fill-current text-white dark:text-on-secondary-container" />
                        </div>
                      </div>
                      <h2 className="text-2xl font-bold text-on-surface tracking-tight">林晓云</h2>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">超级管理员</span>
                        <span className="text-on-surface-variant text-sm font-medium">• 已入职 482 天</span>
                      </div>
                    </div>

                    {/* Scrollable Content */}
                    <div className="no-scrollbar flex-1 overflow-y-auto px-8 pb-8 space-y-8">
                      {/* 2. Account Settings Area */}
                      <section>
                        <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-4 flex items-center gap-2">
                          <span className="w-4 h-[1px] bg-outline-variant/50"></span> 账号设置
                        </h3>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-4 bg-surface-container-lowest dark:bg-surface-container border border-outline-variant/20 rounded-lg group hover:bg-surface-container-low dark:hover:bg-surface-container-high transition-all">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-surface dark:bg-surface-container-low flex items-center justify-center text-on-surface-variant group-hover:text-primary transition-colors">
                                <Lock size={20} />
                              </div>
                              <div>
                                <div className="text-sm font-bold text-on-surface">登录密码</div>
                                <div className="text-xs text-on-surface-variant">上次修改于 3 个月前</div>
                              </div>
                            </div>
                            <button 
                              onClick={() => setView('change-password')}
                              className="text-primary text-sm font-bold hover:underline"
                            >
                              修改
                            </button>
                          </div>
                        </div>
                      </section>

                      {/* 3. Preferences Area */}
                      <section>
                        <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-4 flex items-center gap-2">
                          <span className="w-4 h-[1px] bg-outline-variant/50"></span> 偏好设置
                        </h3>
                        <div className="bg-surface-container-lowest dark:bg-surface-container border border-outline-variant/30 rounded-lg divide-y divide-outline-variant/10">
                          <div className="flex items-center justify-between p-4">
                            <div className="flex items-center gap-3">
                              <Bell size={20} className="text-on-surface-variant" />
                              <span className="text-sm font-medium text-on-surface">系统通知</span>
                            </div>
                            <div 
                              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                              className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${notificationsEnabled ? 'bg-primary' : 'bg-surface-container-highest dark:bg-surface-container-highest'}`}
                            >
                              <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${notificationsEnabled ? 'right-1' : 'left-1'}`}></div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between p-4">
                            <div className="flex items-center gap-3">
                              <Moon size={20} className="text-on-surface-variant" />
                              <span className="text-sm font-medium text-on-surface">深色模式预览</span>
                            </div>
                            <div 
                              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                              className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${theme === 'dark' ? 'bg-primary' : 'bg-surface-container-highest dark:bg-surface-container-highest'}`}
                            >
                              <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${theme === 'dark' ? 'right-1' : 'left-1'}`}></div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between p-4">
                            <div className="flex items-center gap-3">
                              <Globe size={20} className="text-on-surface-variant" />
                              <span className="text-sm font-medium text-on-surface">多语言切换</span>
                            </div>
                            <div 
                              onClick={() => toast.info('多语言功能正在开发中')}
                              className="flex items-center gap-1 text-xs text-on-surface-variant font-bold cursor-pointer hover:text-primary transition-colors"
                            >
                              <span>简体中文</span>
                              <ChevronDown size={16} />
                            </div>
                          </div>
                        </div>
                      </section>

                      {/* 4. Activity Abstract */}
                      <section>
                        <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-4 flex items-center gap-2">
                          <span className="w-4 h-[1px] bg-outline-variant/50"></span> 最近活动摘要
                        </h3>
                        <div className="space-y-4 relative pl-4 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-[1px] before:bg-outline-variant/30">
                          <div className="relative">
                            <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-secondary ring-4 ring-surface dark:ring-surface-container-low"></div>
                            <div className="text-xs text-on-surface-variant mb-1">1 小时前</div>
                            <div className="text-sm text-on-surface leading-snug">识别并入库了 <span className="font-bold text-primary">50 卷</span> 复古灰羊毛线</div>
                          </div>
                          <div className="relative">
                            <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-surface-container-highest dark:bg-surface-container-highest ring-4 ring-surface dark:ring-surface-container-low"></div>
                            <div className="text-xs text-on-surface-variant mb-1">昨天 16:45</div>
                            <div className="text-sm text-on-surface leading-snug">更新了项目 <span className="font-bold">"春季刺绣系列"</span> 的材料清单</div>
                          </div>
                          <div className="relative">
                            <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-surface-container-highest dark:bg-surface-container-highest ring-4 ring-surface dark:ring-surface-container-low"></div>
                            <div className="text-xs text-on-surface-variant mb-1">昨天 09:12</div>
                            <div className="text-sm text-on-surface leading-snug">导出了 <span className="font-bold italic">2023_Q4_库存分析报告.pdf</span></div>
                          </div>
                        </div>
                      </section>
                    </div>

                    {/* 5. Footer: Logout */}
                    <div className="p-8 bg-surface-container-lowest dark:bg-surface-container border-t border-outline-variant/10 flex items-center justify-between gap-4 mt-auto">
                      <button 
                        onClick={() => toast.info('帮助中心正在建设中')}
                        className="flex-1 flex items-center justify-center gap-2 py-3 px-6 bg-surface dark:bg-surface-container-low border border-outline-variant/30 text-on-surface-variant rounded-full font-bold text-sm hover:bg-surface-container-low dark:hover:bg-surface-container-high transition-colors"
                      >
                        <HelpCircle size={18} />
                        帮助中心
                      </button>
                      <button 
                        onClick={handleLogout}
                        className="flex-[1.5] flex items-center justify-center gap-2 py-3 px-6 bg-primary text-on-primary rounded-full font-bold text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                      >
                        <LogOut size={18} />
                        安全退出
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="change-password"
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 20, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col h-full"
                  >
                    {/* 1. Header: Back Navigation & Title */}
                    <div className="relative pt-12 pb-6 px-8 flex flex-col items-center">
                      <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-primary to-primary-container opacity-10"></div>
                      <div className="relative w-full flex items-center mb-6">
                        <button 
                          onClick={() => setView('profile')}
                          className="w-10 h-10 rounded-full bg-surface dark:bg-surface-container border border-outline-variant/20 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
                        >
                          <ArrowLeft size={20} />
                        </button>
                        <h2 className="flex-1 text-center text-xl font-bold text-on-surface tracking-tight pr-10">修改登录密码</h2>
                      </div>
                      <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center text-primary mb-2">
                        <KeyRound size={32} />
                      </div>
                      <p className="text-sm text-on-surface-variant">请定期更换密码以保障您的账号安全</p>
                    </div>

                    {/* Scrollable Content */}
                    <div className="no-scrollbar flex-1 overflow-y-auto px-8 pb-8 space-y-6">
                      {/* Change Password Form */}
                      <form className="space-y-5">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest ml-1" htmlFor="current-password">当前密码</label>
                          <div className="relative">
                            <input className="w-full bg-surface-container-lowest dark:bg-surface-container border border-outline-variant/20 rounded-xl py-3.5 pl-11 pr-4 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface placeholder:text-on-surface-variant/50" id="current-password" placeholder="请输入当前使用的密码" type="password"/>
                            <Unlock className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest ml-1" htmlFor="new-password">新密码</label>
                          <div className="relative">
                            <input className="w-full bg-surface-container-lowest dark:bg-surface-container border border-outline-variant/20 rounded-xl py-3.5 pl-11 pr-4 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface placeholder:text-on-surface-variant/50" id="new-password" placeholder="请设置 8-20 位新密码" type="password"/>
                            <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
                          </div>
                          <div className="flex gap-1 px-1">
                            <div className="h-1 flex-1 bg-surface-container-highest dark:bg-surface-container-highest rounded-full"></div>
                            <div className="h-1 flex-1 bg-surface-container-highest dark:bg-surface-container-highest rounded-full"></div>
                            <div className="h-1 flex-1 bg-surface-container-highest dark:bg-surface-container-highest rounded-full"></div>
                          </div>
                          <p className="text-[10px] text-on-surface-variant px-1">建议包含字母、数字及特殊符号</p>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest ml-1" htmlFor="confirm-password">确认新密码</label>
                          <div className="relative">
                            <input className="w-full bg-surface-container-lowest dark:bg-surface-container border border-outline-variant/20 rounded-xl py-3.5 pl-11 pr-4 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface placeholder:text-on-surface-variant/50" id="confirm-password" placeholder="请再次输入新密码" type="password"/>
                            <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
                          </div>
                        </div>
                      </form>

                      {/* Password Tips */}
                      <section className="bg-secondary/5 rounded-xl p-4 border border-secondary/20">
                        <h4 className="text-xs font-bold text-secondary mb-2 flex items-center gap-1">
                          <Info size={14} /> 安全提示
                        </h4>
                        <ul className="text-[11px] text-on-surface-variant space-y-1 list-disc list-inside opacity-80">
                          <li>请勿使用与其他网站相同的密码</li>
                          <li>避免使用生日、电话号码等易猜信息</li>
                          <li>修改成功后，所有已登录设备将需要重新登录</li>
                        </ul>
                      </section>
                    </div>

                    {/* 5. Footer: Actions */}
                    <div className="p-8 bg-surface-container-lowest dark:bg-surface-container border-t border-outline-variant/10 flex flex-col gap-3 mt-auto">
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          toast.success('密码修改成功，请重新登录');
                          onClose();
                        }}
                        className="w-full py-3.5 px-6 bg-primary text-on-primary rounded-full font-bold text-sm shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-95 transition-all"
                      >
                        确认修改密码
                      </button>
                      <button 
                        onClick={() => setView('profile')}
                        className="w-full py-3.5 px-6 bg-surface dark:bg-surface-container-low border border-outline-variant/30 text-on-surface-variant rounded-full font-bold text-sm hover:bg-surface-container-low dark:hover:bg-surface-container-high transition-colors"
                      >
                        取消
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
