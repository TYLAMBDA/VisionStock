import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Sparkles, Cloud, Shield, Box, Brush, ArrowRight, PartyPopper } from 'lucide-react';
import { toast } from 'sonner';

export default function Register() {
  const navigate = useNavigate();
  const [agreed, setAgreed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (agreed) {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-surface-lowest font-body transition-colors duration-300">
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary/10 blur-[150px]"></div>
        <div className="absolute top-[20%] right-[5%] w-[30%] h-[30%] rounded-full bg-tertiary/15 blur-[100px]"></div>
      </div>

      <main className="relative z-10 w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="hidden lg:flex flex-col justify-center space-y-8 pr-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary-container flex items-center justify-center shadow-lg shadow-primary/20">
                <Package className="text-on-primary" size={28} />
              </div>
              <span className="font-headline text-3xl font-black text-primary tracking-tight">慧识仓</span>
            </div>
            <h1 className="font-headline text-5xl font-extrabold text-on-surface leading-tight">
              让库存管理像<br /><span className="text-primary">艺术创作</span>一样优雅
            </h1>
            <p className="text-on-surface-variant text-lg max-w-md leading-relaxed">
              专为手工艺者打造的智能仓储系统，轻松追踪每一粒珠子、每一团毛线，让灵感无忧绽放。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 rounded-lg bg-surface dark:bg-surface-container-low border border-outline-variant/20">
              <Sparkles className="text-tertiary mb-2" size={24} />
              <h3 className="font-headline font-bold text-on-surface">智能视觉</h3>
              <p className="text-sm text-on-surface-variant">AI 自动识别材料色彩与纹理</p>
            </div>
            <div className="p-6 rounded-lg bg-surface dark:bg-surface-container-low border border-outline-variant/20">
              <Cloud className="text-secondary mb-2" size={24} />
              <h3 className="font-headline font-bold text-on-surface">云端同步</h3>
              <p className="text-sm text-on-surface-variant">多端协同，实时更新库存状态</p>
            </div>
          </div>

          <img
            alt="Artisan workshop setup"
            className="w-full aspect-video object-cover rounded-lg shadow-2xl rotate-1"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDI-L3awhB3fFon2IAMoUnmHMRCdX7D5uaY7G1j3LMjNwk60jtKjDiJDDzbvu6pqDpS_fXWgjeSQfG7-8-UHJjstNY0B5s2zOZ2iYV4FJb2yS0f8mgrM3n7iHUSKHK-J-VTUsfUPdaKQe_40gm2PeqWVkU7PLsbzWsvzub6TVGgxcb2cg0s_6NGuIMdAoAcITj1QpJIzNx_-HGTsmAY5EvTF7mUqoKID2I4J0FsFJqProeaHjr7RFahJdxKVmXSsEoEgy5eKKFmVbTK"
          />
        </div>

        <div className="bg-surface/80 dark:bg-surface-container-low/80 backdrop-blur-[20px] p-8 md:p-12 rounded-lg shadow-xl border border-outline-variant/20">
          <div className="mb-8 lg:hidden flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-container flex items-center justify-center mb-3">
              <Package className="text-on-primary" size={20} />
            </div>
            <h2 className="font-headline text-2xl font-black text-primary">慧识仓</h2>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-headline font-bold text-on-surface">创建您的创作工坊</h2>
            <p className="text-on-surface-variant mt-1">请填写以下信息完成注册</p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-on-surface-variant ml-1">用户名</label>
                <div className="relative">
                  <input className="w-full h-12 px-4 bg-surface-container-high dark:bg-surface-container border-none rounded-sm focus:ring-0 focus:bg-surface transition-all placeholder:text-on-surface-variant/50 text-on-surface" placeholder="设置您的昵称" type="text" />
                  <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-primary transition-all duration-300 focus-within:w-full"></span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-on-surface-variant ml-1">电子邮箱</label>
                <div className="relative">
                  <input className="w-full h-12 px-4 bg-surface-container-high dark:bg-surface-container border-none rounded-sm focus:ring-0 focus:bg-surface transition-all placeholder:text-on-surface-variant/50 text-on-surface" placeholder="hello@artisan.com" type="email" />
                  <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-primary transition-all duration-300 focus-within:w-full"></span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-on-surface-variant ml-1">登录密码</label>
                <div className="relative">
                  <input className="w-full h-12 px-4 bg-surface-container-high dark:bg-surface-container border-none rounded-sm focus:ring-0 focus:bg-surface transition-all placeholder:text-on-surface-variant/50 text-on-surface" placeholder="至少8位字符" type="password" />
                  <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-primary transition-all duration-300 focus-within:w-full"></span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-on-surface-variant ml-1">确认密码</label>
                <div className="relative">
                  <input className="w-full h-12 px-4 bg-surface-container-high dark:bg-surface-container border-none rounded-sm focus:ring-0 focus:bg-surface transition-all placeholder:text-on-surface-variant/50 text-on-surface" placeholder="再次输入密码" type="password" />
                  <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-primary transition-all duration-300 focus-within:w-full"></span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-on-surface-variant ml-1">申请角色权限</label>
              <div className="grid grid-cols-3 gap-3">
                <label className="cursor-pointer group">
                  <input className="hidden peer" name="role" type="radio" />
                  <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-surface-container-high dark:bg-surface-container border border-transparent peer-checked:border-primary peer-checked:bg-primary/5 group-hover:bg-surface transition-all">
                    <Shield className="text-on-surface-variant group-hover:text-primary mb-1" size={24} />
                    <span className="text-xs font-bold text-on-surface-variant">管理员</span>
                  </div>
                </label>
                <label className="cursor-pointer group">
                  <input defaultChecked className="hidden peer" name="role" type="radio" />
                  <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-surface-container-high dark:bg-surface-container border border-transparent peer-checked:border-primary peer-checked:bg-primary/5 group-hover:bg-surface transition-all">
                    <Box className="text-on-surface-variant group-hover:text-primary mb-1" size={24} />
                    <span className="text-xs font-bold text-on-surface-variant">库管员</span>
                  </div>
                </label>
                <label className="cursor-pointer group">
                  <input className="hidden peer" name="role" type="radio" />
                  <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-surface-container-high dark:bg-surface-container border border-transparent peer-checked:border-primary peer-checked:bg-primary/5 group-hover:bg-surface transition-all">
                    <Brush className="text-on-surface-variant group-hover:text-primary mb-1" size={24} />
                    <span className="text-xs font-bold text-on-surface-variant">艺术师</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex items-start gap-3 py-2">
              <div className="mt-1">
                <input 
                  className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary/20 cursor-pointer" 
                  id="terms" 
                  type="checkbox" 
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />
              </div>
              <label className="text-sm text-on-surface-variant cursor-pointer select-none leading-relaxed" htmlFor="terms">
                我已阅读并同意 <a 
                  className="text-primary font-bold hover:underline cursor-pointer" 
                  onClick={(e) => {
                    e.preventDefault();
                    toast.info('服务条款内容...');
                  }}
                >《服务条款》</a> 与 <a 
                  className="text-primary font-bold hover:underline cursor-pointer" 
                  onClick={(e) => {
                    e.preventDefault();
                    toast.info('隐私政策内容...');
                  }}
                >《隐私政策》</a>
              </label>
            </div>

            <button 
              className={`w-full h-14 bg-gradient-to-r from-primary to-primary-container text-on-primary font-headline font-bold text-lg rounded-full shadow-lg shadow-primary/20 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 ${!agreed ? 'opacity-50 cursor-not-allowed' : ''}`} 
              type="submit"
              disabled={!agreed}
            >
              立即注册
              <ArrowRight size={24} />
            </button>

            <div className="pt-4 text-center">
              <p className="text-on-surface-variant">
                已经拥有账号？
                <Link to="/login" className="text-primary font-bold hover:underline ml-1">登录工坊</Link>
              </p>
            </div>
          </form>
        </div>
      </main>

      {/* Success Feedback Decoration */}
      <div className="fixed top-8 right-8 pointer-events-none hidden md:block">
        <div className="bg-surface/80 dark:bg-surface-container-low/80 backdrop-blur-md p-4 rounded-lg shadow-lg border-l-4 border-secondary flex items-center gap-4 rotate-3">
          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
            <PartyPopper className="text-on-secondary" size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-on-surface">已有 2,400+ 艺人加入</p>
            <p className="text-[10px] text-on-surface-variant">管理超过 100w+ 件素材</p>
          </div>
        </div>
      </div>
    </div>
  );
}
