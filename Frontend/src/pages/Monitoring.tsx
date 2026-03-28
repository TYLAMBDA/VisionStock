import React from 'react';
import { Eye, Search, Bell, Moon, Package, Banknote, RefreshCw, AlertCircle, AlertTriangle, Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function Monitoring() {
  return (
    <>
      <header className="w-full sticky top-0 z-40 bg-white/80 backdrop-blur-md shadow-sm font-headline antialiased">
        <div className="flex justify-between items-center px-8 py-4 w-full">
          <div className="flex items-center gap-2">
            <Eye className="text-primary" size={24} />
            <h2 className="text-xl font-bold tracking-tight text-on-surface">库存实时监控</h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative group">
              <span className="absolute inset-y-0 left-3 flex items-center text-zinc-400">
                <Search size={16} />
              </span>
              <input className="pl-10 pr-4 py-2 bg-zinc-100 border-none rounded-full text-sm w-64 focus:ring-2 focus:ring-primary/20 transition-all" placeholder="搜索物料、批次或分类..." type="text"/>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => toast.info('暂无新通知')}
                className="p-2 text-zinc-500 hover:bg-zinc-100 rounded-full transition-colors active:scale-95 duration-150"
              >
                <Bell size={20} />
              </button>
              <button 
                onClick={() => toast.success('已切换至深色模式 (演示)')}
                className="p-2 text-zinc-500 hover:bg-zinc-100 rounded-full transition-colors active:scale-95 duration-150"
              >
                <Moon size={20} />
              </button>
            </div>
          </div>
        </div>
        <div className="bg-zinc-100 h-[1px] opacity-20"></div>
      </header>
      <div className="p-8 space-y-8">
        {/* 1. 当前库存总览卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="物料总件数" value="12,482" trend="+12% 同比昨日" icon={<Package size={120} />} color="text-primary" bg="bg-primary" />
          <StatCard title="库存总价值 (CNY)" value="¥45,290" trend="价值趋于稳定" icon={<Banknote size={120} />} color="text-amber-600" bg="bg-amber-600" />
          <StatCard title="库存周转率" value="4.2" trend="领先行业 15%" icon={<RefreshCw size={120} />} color="text-orange-600" bg="bg-orange-600" border="border-2 border-primary/10" />
        </div>
        {/* Bento Layout for Mid Section */}
        <div className="grid grid-cols-12 gap-6">
          {/* 2. 分类库存分布图 */}
          <div className="col-span-12 lg:col-span-4 bg-white p-8 rounded-lg flex flex-col justify-between shadow-sm">
            <div>
              <h3 className="text-lg font-bold mb-6">分类库存占比</h3>
              <div className="relative w-48 h-48 mx-auto">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" fill="none" r="16" stroke="#f3f3f3" strokeWidth="3"></circle>
                  <circle cx="18" cy="18" fill="none" r="16" stroke="#ab2c5d" strokeDasharray="45, 100" strokeLinecap="round" strokeWidth="3"></circle>
                  <circle cx="18" cy="18" fill="none" r="16" stroke="#feb300" strokeDasharray="25, 100" strokeDashoffset="-45" strokeLinecap="round" strokeWidth="3"></circle>
                  <circle cx="18" cy="18" fill="none" r="16" stroke="#ef6b44" strokeDasharray="15, 100" strokeDashoffset="-70" strokeLinecap="round" strokeWidth="3"></circle>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold">10</span>
                  <span className="text-[10px] text-zinc-400 font-bold uppercase">大类</span>
                </div>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4">
              <LegendItem color="bg-primary" label="扭扭棒 (45%)" />
              <LegendItem color="bg-amber-400" label="毛线库 (25%)" />
              <LegendItem color="bg-orange-500" label="拼豆库 (15%)" />
              <LegendItem color="bg-zinc-200" label="其他 (15%)" />
            </div>
          </div>
          {/* 4. 库存动态趋势图 */}
          <div className="col-span-12 lg:col-span-8 bg-white p-8 rounded-lg overflow-hidden relative shadow-sm">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-lg font-bold">库存变动趋势</h3>
                <p className="text-xs text-zinc-500">过去 14 天的入库与出库波动</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => toast.success('已切换至日视图')}
                  className="px-3 py-1 bg-zinc-100 rounded-full text-[10px] font-bold hover:bg-zinc-200 transition-colors"
                >
                  日视图
                </button>
                <button 
                  onClick={() => toast.success('已切换至周视图')}
                  className="px-3 py-1 bg-primary text-white rounded-full text-[10px] font-bold hover:bg-primary/90 transition-colors"
                >
                  周视图
                </button>
              </div>
            </div>
            <div className="h-64 flex items-end gap-1 relative">
              <div className="absolute inset-0 flex flex-col justify-between py-2 pointer-events-none">
                <div className="border-b border-zinc-100 w-full h-0"></div>
                <div className="border-b border-zinc-100 w-full h-0"></div>
                <div className="border-b border-zinc-100 w-full h-0"></div>
                <div className="border-b border-zinc-100 w-full h-0"></div>
              </div>
              {[60, 45, 80, 65, 90, 55, 75, 65, 85, 40, 70, 95, 50, 30].map((h, i) => (
                <div key={i} className={`flex-1 rounded-t-lg transition-all hover:bg-primary/50 ${i === 6 ? 'bg-primary' : 'bg-primary/20'}`} style={{ height: `${h}%` }}></div>
              ))}
            </div>
            <div className="flex justify-between mt-4 text-[10px] font-bold text-zinc-400 px-1">
              <span>04/01</span>
              <span>04/04</span>
              <span>04/07</span>
              <span>04/10</span>
              <span>今日 (04/14)</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 3. 低库存商品警戒列表 */}
          <div className="lg:col-span-2 bg-white rounded-lg p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold flex items-center gap-2 text-orange-600">
                <AlertCircle size={20} />
                低库存警戒列表
              </h3>
              <a className="text-xs font-bold text-primary hover:underline" href="#">查看全部</a>
            </div>
            <div className="space-y-3">
              <AlertItem name="莫兰迪粉 粗毛线" sku="W-M-042 | 分位: A-12" remain="2 卷" threshold="10 卷" action="立即补货" urgent />
              <AlertItem name="姜黄色 扭扭棒 (100支装)" sku="T-Y-001 | 分位: B-05" remain="15 包" threshold="20 包" action="加入补货单" />
              <AlertItem name="2.6mm 拼豆 极光白" sku="P-W-99 | 分位: C-01" remain="500g" threshold="2000g" action="加入补货单" />
            </div>
          </div>
          {/* 5. 异常库存提示卡片 */}
          <div className="bg-amber-400 p-6 rounded-lg relative overflow-hidden flex flex-col justify-between shadow-sm">
            <div className="absolute -right-6 -bottom-6 opacity-20">
              <AlertTriangle size={120} className="text-amber-900" />
            </div>
            <div>
              <div className="w-10 h-10 bg-white/40 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle size={20} className="text-amber-900" />
              </div>
              <h3 className="text-xl font-extrabold text-amber-900 mb-2">库存异常警报</h3>
              <p className="text-xs text-amber-900/80 leading-relaxed mb-6">
                监测到 <span className="font-bold underline">B-区货架</span> 的环境湿度超过 65%，可能会影响“高支棉线”的保存质量。
              </p>
            </div>
            <div className="space-y-2">
              <div className="p-3 bg-white/30 backdrop-blur-md rounded-xl flex items-center justify-between">
                <span className="text-[10px] font-bold text-amber-900">受影响批次: 12</span>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-900 text-white rounded-full">高风险</span>
              </div>
              <button 
                onClick={() => toast.success('异常处理工单已生成')}
                className="w-full py-3 bg-amber-900 text-white rounded-full text-sm font-bold shadow-xl shadow-amber-900/30 active:scale-95 duration-150"
              >
                立即处理异常
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Floating Action Button (FAB) */}
      <button 
        onClick={() => toast.success('快速添加功能已准备就绪')}
        className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-primary to-pink-400 rounded-full flex items-center justify-center text-white shadow-2xl shadow-primary/40 group active:scale-90 transition-all duration-150 z-50"
      >
        <Plus className="text-3xl group-hover:rotate-90 transition-transform duration-300" size={32} />
      </button>
    </>
  );
}

function StatCard({ title, value, trend, icon, color, bg, border = "" }: any) {
  return (
    <div className={`bg-white p-6 rounded-lg relative overflow-hidden group shadow-sm ${border}`}>
      <div className={`absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity ${color}`}>
        {icon}
      </div>
      <p className="text-sm font-medium text-zinc-500 flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${bg}`}></span>
        {title}
      </p>
      <div className="mt-4 flex items-baseline gap-2">
        <h3 className="text-4xl font-extrabold text-on-surface">{value}</h3>
        <span className={`text-xs font-bold ${color}`}>{trend}</span>
      </div>
    </div>
  );
}

function LegendItem({ color, label }: any) {
  return (
    <div className="flex items-center gap-2">
      <span className={`w-3 h-3 rounded-full ${color}`}></span>
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}

function AlertItem({ name, sku, remain, threshold, action, urgent }: any) {
  return (
    <div className={`flex items-center justify-between p-4 rounded-xl ${urgent ? 'bg-orange-50 border-l-4 border-orange-600' : 'bg-zinc-50'}`}>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm overflow-hidden">
          <img className="w-full h-full object-cover" src="https://images.unsplash.com/photo-1584031402281-224cb4e51485?auto=format&fit=crop&q=80&w=100" alt={name} />
        </div>
        <div>
          <p className="text-sm font-bold">{name}</p>
          <p className="text-[10px] text-zinc-500">编码: {sku}</p>
        </div>
      </div>
      <div className="text-right">
        <p className={`text-sm font-bold ${urgent ? 'text-orange-600' : 'text-on-surface'}`}>剩余: {remain}</p>
        <p className="text-[10px] text-zinc-400">警戒阈值: {threshold}</p>
      </div>
      <button 
        onClick={() => toast.success(`已执行操作: ${action}`)}
        className={`ml-4 px-4 py-2 rounded-full text-xs font-bold transition-colors active:scale-95 duration-150 ${urgent ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20' : 'bg-white text-zinc-700 border border-zinc-200 hover:bg-zinc-100'}`}
      >
        {action}
      </button>
    </div>
  );
}
