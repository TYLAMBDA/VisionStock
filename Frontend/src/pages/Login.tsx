import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Package, Mail, Lock, Eye, EyeOff, Badge, ChevronDown, Check, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function Login() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(username, password)) {
      navigate('/monitoring');
    } else {
      setError('用户名或密码错误。默认账号：admin，密码：admin123');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#f9f9f9] font-body">
      {/* Abstract Background Textures */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-[-10%] left-[-5%] w-[40vw] h-[40vw] rounded-full bg-[#ffd9e1] opacity-30 blur-[100px]"></div>
        <div class="absolute bottom-[-5%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#feb300] opacity-20 blur-[120px]"></div>
        <div class="absolute top-1/4 right-1/4 w-[30vw] h-[30vw] rounded-full bg-[#ffdbd1] opacity-20 blur-[80px]"></div>
      </div>

      {/* Login Container */}
      <main className="relative z-10 w-full max-w-[1100px] grid grid-cols-1 md:grid-cols-2 bg-white/70 backdrop-blur-[20px] rounded-xl overflow-hidden shadow-[0_12px_32px_rgba(171,44,93,0.08)]">
        {/* Left Side: Visual / Branding */}
        <section className="hidden md:flex flex-col justify-between p-12 relative overflow-hidden bg-[#f06292]/10">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-[#ab2c5d] to-[#f06292] rounded-full flex items-center justify-center text-white shadow-lg">
                <Package size={24} />
              </div>
              <span className="font-headline text-2xl font-black text-[#ab2c5d] tracking-tight">慧识仓</span>
            </div>
            <h1 className="font-headline text-5xl font-bold text-[#1a1c1c] leading-tight mb-6">
              让库存管理<br /><span className="text-[#ab2c5d]">富有温度</span>
            </h1>
            <p className="text-[#574146] text-lg max-w-md leading-relaxed">
              专为手工艺者设计的智能仓储系统。从每一缕毛线到每一颗串珠，我们为您悉心照料。
            </p>
          </div>

          {/* Asymmetric Image Component */}
          <div className="relative mt-12 w-full aspect-square">
            <img
              alt="Artisan studio"
              className="w-full h-full object-cover rounded-lg shadow-xl translate-x-8 translate-y-8"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDux7_bWNseRVtwlS8qmDGehICFfY1fgKHX_cYZG8cH1JLBZ96-3ZAFtlflXtgVvyvtEVj3DCSMiA99Pvl4CoqpnhXENDnnZse1lc60qACqhFegUeM6zAPn7M65BSxm5bSjHgM5IPBLt4OWrLHVe2xkOzyPcdS0rDKHlRPn6UaxAwd2c2wDfGnWEc_Vh9vzg5KWmBc-VA44E0dZE1xFIbNX5d6BO8ThFd1sIJ_JAvzEuFkZ6uHioeAml0QMmkr1zhD0ED8pGN1lUhPt"
            />
            <div className="absolute inset-0 border-[12px] border-[#feb300]/30 rounded-lg -translate-x-4 -translate-y-4 -z-10"></div>
          </div>

          <div className="relative z-10 flex gap-4 mt-12">
            <div className="px-4 py-2 bg-white/60 rounded-full border border-white/40 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#ab2c5d]"></span>
              <span className="text-xs font-medium text-[#1a1c1c]">实时同步</span>
            </div>
            <div className="px-4 py-2 bg-white/60 rounded-full border border-white/40 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#7e5700]"></span>
              <span className="text-xs font-medium text-[#1a1c1c]">智能分类</span>
            </div>
          </div>
        </section>

        {/* Right Side: Login Form */}
        <section className="p-8 md:p-16 flex flex-col justify-center bg-white">
          <div className="mb-10 text-center md:text-left">
            <div className="md:hidden flex justify-center mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-[#ab2c5d] to-[#f06292] rounded-full flex items-center justify-center text-white">
                <Package size={20} />
              </div>
            </div>
            <h2 className="font-headline text-3xl font-extrabold text-[#1a1c1c] mb-2">欢迎回来</h2>
            <p className="text-[#574146]">请登录您的管理账户</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-100">
                {error}
              </div>
            )}
            
            {/* Username/Email */}
            <div>
              <label className="block text-xs font-bold text-[#574146] uppercase tracking-widest mb-2 ml-1">用户名 / 邮箱</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8a7176]" size={20} />
                <input
                  className="w-full pl-12 pr-4 py-4 bg-[#f3f3f3] border-none rounded-sm focus:ring-0 focus:bg-white transition-all duration-300 placeholder:text-[#ddbfc5] group"
                  placeholder="yourname@craft.com"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-[#ab2c5d] transition-all duration-300 focus-within:w-full"></div>
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-[#574146] uppercase tracking-widest mb-2 ml-1">密码</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8a7176]" size={20} />
                <input
                  className="w-full pl-12 pr-12 py-4 bg-[#f3f3f3] border-none rounded-sm focus:ring-0 focus:bg-white transition-all duration-300 placeholder:text-[#ddbfc5]"
                  placeholder="••••••••"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a7176] hover:text-[#ab2c5d] transition-colors"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-xs font-bold text-[#574146] uppercase tracking-widest mb-2 ml-1">管理角色</label>
              <div className="relative">
                <Badge className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8a7176]" size={20} />
                <select className="w-full pl-12 pr-4 py-4 bg-[#f3f3f3] border-none rounded-sm focus:ring-0 focus:bg-white transition-all duration-300 appearance-none text-[#1a1c1c]">
                  <option>管理员 (Administrator)</option>
                  <option>仓储专员 (Warehouse Staff)</option>
                  <option>审计员 (Auditor)</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a7176] pointer-events-none" size={20} />
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between py-2">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative flex items-center">
                  <input className="peer appearance-none w-5 h-5 rounded border-2 border-[#ddbfc5] checked:bg-[#ab2c5d] checked:border-[#ab2c5d] transition-all duration-200" type="checkbox" />
                  <Check className="absolute text-white opacity-0 peer-checked:opacity-100 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" size={16} />
                </div>
                <span className="text-sm text-[#574146] group-hover:text-[#ab2c5d] transition-colors">记住我</span>
              </label>
              <a 
                className="text-sm font-semibold text-[#ab2c5d] hover:text-[#8b0e45] transition-colors cursor-pointer" 
                onClick={(e) => {
                  e.preventDefault();
                  toast.info('重置密码链接已发送至您的邮箱');
                }}
              >
                忘记密码？
              </a>
            </div>

            {/* Login Button */}
            <button className="w-full bg-gradient-to-br from-[#ab2c5d] to-[#f06292] py-4 rounded-full text-white font-bold text-lg shadow-[0_12px_32px_rgba(171,44,93,0.15)] active:scale-95 transition-transform duration-200 flex items-center justify-center gap-2 group" type="submit">
              <span>立即登录</span>
              <ArrowRight className="group-hover:translate-x-1 transition-transform" size={24} />
            </button>
          </form>

          <div className="mt-12 space-y-8">
            <p className="text-center text-sm text-[#574146]">
              还没有账号？
              <Link to="/register" className="text-[#7e5700] font-bold hover:underline underline-offset-4 ml-1">立即注册</Link>
            </p>
          </div>
        </section>
      </main>

      {/* Background Decorative Swatches */}
      <div className="fixed bottom-10 left-10 hidden xl:flex gap-4">
        <div className="w-4 h-4 rounded-full bg-[#ab2c5d]"></div>
        <div className="w-4 h-4 rounded-full bg-[#feb300]"></div>
        <div className="w-4 h-4 rounded-full bg-[#a83815]"></div>
      </div>
    </div>
  );
}
