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
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#f9f9f9] font-body">
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[#ffd9e1]/20 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#feb300]/10 blur-[150px]"></div>
        <div className="absolute top-[20%] right-[5%] w-[30%] h-[30%] rounded-full bg-[#ffdbd1]/15 blur-[100px]"></div>
      </div>

      <main className="relative z-10 w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="hidden lg:flex flex-col justify-center space-y-8 pr-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#ab2c5d] to-[#f06292] flex items-center justify-center shadow-lg shadow-[#ab2c5d]/20">
                <Package className="text-white" size={28} />
              </div>
              <span className="font-headline text-3xl font-black text-[#ab2c5d] tracking-tight">慧识仓</span>
            </div>
            <h1 className="font-headline text-5xl font-extrabold text-[#1a1c1c] leading-tight">
              让库存管理像<br /><span className="text-[#ab2c5d]">艺术创作</span>一样优雅
            </h1>
            <p className="text-[#574146] text-lg max-w-md leading-relaxed">
              专为手工艺者打造的智能仓储系统，轻松追踪每一粒珠子、每一团毛线，让灵感无忧绽放。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 rounded-lg bg-[#f3f3f3] border border-[#ddbfc5]/10">
              <Sparkles className="text-[#a83815] mb-2" size={24} />
              <h3 className="font-headline font-bold text-[#1a1c1c]">智能视觉</h3>
              <p className="text-sm text-[#574146]">AI 自动识别材料色彩与纹理</p>
            </div>
            <div className="p-6 rounded-lg bg-[#f3f3f3] border border-[#ddbfc5]/10">
              <Cloud className="text-[#7e5700] mb-2" size={24} />
              <h3 className="font-headline font-bold text-[#1a1c1c]">云端同步</h3>
              <p className="text-sm text-[#574146]">多端协同，实时更新库存状态</p>
            </div>
          </div>

          <img
            alt="Artisan workshop setup"
            className="w-full aspect-video object-cover rounded-lg shadow-2xl rotate-1"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDI-L3awhB3fFon2IAMoUnmHMRCdX7D5uaY7G1j3LMjNwk60jtKjDiJDDzbvu6pqDpS_fXWgjeSQfG7-8-UHJjstNY0B5s2zOZ2iYV4FJb2yS0f8mgrM3n7iHUSKHK-J-VTUsfUPdaKQe_40gm2PeqWVkU7PLsbzWsvzub6TVGgxcb2cg0s_6NGuIMdAoAcITj1QpJIzNx_-HGTsmAY5EvTF7mUqoKID2I4J0FsFJqProeaHjr7RFahJdxKVmXSsEoEgy5eKKFmVbTK"
          />
        </div>

        <div className="bg-white/80 backdrop-blur-[20px] p-8 md:p-12 rounded-lg shadow-[0_12px_32px_rgba(171,44,93,0.08)] border border-white/40">
          <div className="mb-8 lg:hidden flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ab2c5d] to-[#f06292] flex items-center justify-center mb-3">
              <Package className="text-white" size={20} />
            </div>
            <h2 className="font-headline text-2xl font-black text-[#ab2c5d]">慧识仓</h2>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-headline font-bold text-[#1a1c1c]">创建您的创作工坊</h2>
            <p className="text-[#574146] mt-1">请填写以下信息完成注册</p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-[#574146] ml-1">用户名</label>
                <div className="relative">
                  <input className="w-full h-12 px-4 bg-[#f3f3f3] border-none rounded-sm focus:ring-2 focus:ring-[#ab2c5d]/20 transition-all placeholder:text-zinc-400" placeholder="设置您的昵称" type="text" />
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#ab2c5d] transition-all duration-300 focus-within:w-full"></span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-[#574146] ml-1">电子邮箱</label>
                <div className="relative">
                  <input className="w-full h-12 px-4 bg-[#f3f3f3] border-none rounded-sm focus:ring-2 focus:ring-[#ab2c5d]/20 transition-all placeholder:text-zinc-400" placeholder="hello@artisan.com" type="email" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-[#574146] ml-1">登录密码</label>
                <div className="relative">
                  <input className="w-full h-12 px-4 bg-[#f3f3f3] border-none rounded-sm focus:ring-2 focus:ring-[#ab2c5d]/20 transition-all placeholder:text-zinc-400" placeholder="至少8位字符" type="password" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-[#574146] ml-1">确认密码</label>
                <div className="relative">
                  <input className="w-full h-12 px-4 bg-[#f3f3f3] border-none rounded-sm focus:ring-2 focus:ring-[#ab2c5d]/20 transition-all placeholder:text-zinc-400" placeholder="再次输入密码" type="password" />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-[#574146] ml-1">申请角色权限</label>
              <div className="grid grid-cols-3 gap-3">
                <label className="cursor-pointer group">
                  <input className="hidden peer" name="role" type="radio" />
                  <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-[#f3f3f3] border border-transparent peer-checked:border-[#ab2c5d] peer-checked:bg-[#ab2c5d]/5 group-hover:bg-white transition-all">
                    <Shield className="text-[#574146] group-hover:text-[#ab2c5d] mb-1" size={24} />
                    <span className="text-xs font-bold text-[#574146]">管理员</span>
                  </div>
                </label>
                <label className="cursor-pointer group">
                  <input defaultChecked className="hidden peer" name="role" type="radio" />
                  <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-[#f3f3f3] border border-transparent peer-checked:border-[#ab2c5d] peer-checked:bg-[#ab2c5d]/5 group-hover:bg-white transition-all">
                    <Box className="text-[#574146] group-hover:text-[#ab2c5d] mb-1" size={24} />
                    <span className="text-xs font-bold text-[#574146]">库管员</span>
                  </div>
                </label>
                <label className="cursor-pointer group">
                  <input className="hidden peer" name="role" type="radio" />
                  <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-[#f3f3f3] border border-transparent peer-checked:border-[#ab2c5d] peer-checked:bg-[#ab2c5d]/5 group-hover:bg-white transition-all">
                    <Brush className="text-[#574146] group-hover:text-[#ab2c5d] mb-1" size={24} />
                    <span className="text-xs font-bold text-[#574146]">艺术师</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex items-start gap-3 py-2">
              <div className="mt-1">
                <input 
                  className="w-5 h-5 rounded border-[#ddbfc5] text-[#ab2c5d] focus:ring-[#ab2c5d]/20 cursor-pointer" 
                  id="terms" 
                  type="checkbox" 
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />
              </div>
              <label className="text-sm text-[#574146] cursor-pointer select-none leading-relaxed" htmlFor="terms">
                我已阅读并同意 <a 
                  className="text-[#ab2c5d] font-bold hover:underline cursor-pointer" 
                  onClick={(e) => {
                    e.preventDefault();
                    toast.info('服务条款内容...');
                  }}
                >《服务条款》</a> 与 <a 
                  className="text-[#ab2c5d] font-bold hover:underline cursor-pointer" 
                  onClick={(e) => {
                    e.preventDefault();
                    toast.info('隐私政策内容...');
                  }}
                >《隐私政策》</a>
              </label>
            </div>

            <button 
              className={`w-full h-14 bg-gradient-to-r from-[#ab2c5d] to-[#f06292] text-white font-headline font-bold text-lg rounded-full shadow-lg shadow-[#ab2c5d]/20 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 ${!agreed ? 'opacity-50 cursor-not-allowed' : ''}`} 
              type="submit"
              disabled={!agreed}
            >
              立即注册
              <ArrowRight size={24} />
            </button>

            <div className="pt-4 text-center">
              <p className="text-[#574146]">
                已经拥有账号？
                <Link to="/login" className="text-[#ab2c5d] font-bold hover:underline ml-1">登录工坊</Link>
              </p>
            </div>
          </form>
        </div>
      </main>

      {/* Success Feedback Decoration */}
      <div className="fixed top-8 right-8 pointer-events-none hidden md:block">
        <div className="bg-white/80 backdrop-blur-md p-4 rounded-lg shadow-lg border-l-4 border-[#7e5700] flex items-center gap-4 rotate-3">
          <div className="w-10 h-10 rounded-full bg-[#feb300] flex items-center justify-center">
            <PartyPopper className="text-[#6a4800]" size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#1a1c1c]">已有 2,400+ 艺人加入</p>
            <p className="text-[10px] text-[#574146]">管理超过 100w+ 件素材</p>
          </div>
        </div>
      </div>
    </div>
  );
}
