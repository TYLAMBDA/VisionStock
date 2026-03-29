import React from 'react';
import { Eye, Search, Bell, Package, Banknote, RefreshCw, AlertCircle, AlertTriangle, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';

export default function Monitoring() {
  return (
    <>
      <header className="w-full sticky top-0 z-40 bg-surface-lowest/80 backdrop-blur-md shadow-sm border-b border-outline-variant/20 font-headline antialiased transition-colors">
        <div className="flex justify-between items-center px-8 py-4 w-full">
          <div className="flex items-center gap-2">
            <Eye className="text-primary" size={24} />
            <h2 className="text-xl font-bold tracking-tight text-on-surface">库存实时监控</h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative group">
              <span className="absolute inset-y-0 left-3 flex items-center text-on-surface-variant">
                <Search size={16} />
              </span>
              <input className="pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-full text-sm w-64 focus:ring-2 focus:ring-primary/20 transition-all text-on-surface placeholder:text-on-surface-variant/50" placeholder="搜索物料、批次或分类..." type="text"/>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button 
                  onClick={openNotifications}
                  className="p-2 text-on-surface-variant hover:bg-surface-container-low rounded-full transition-colors cursor-pointer"
                >
                  <Bell size={20} />
                </button>
                <ThemeToggle />
              </div>
              <div className="flex items-center gap-3 ml-4 bg-surface-container-low px-4 py-2 rounded-full border border-outline-variant">
                <div className="text-right">
                  <p className="text-xs font-bold text-on-surface leading-none">管理员</p>
                  <p className="text-[10px] text-on-surface-variant mt-1">云端工坊</p>
                </div>
                <img alt="管理员头像" className="w-8 h-8 rounded-full border-2 border-primary/20 object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" />
              </div>
            </div>
          </div>
        </div>
      </header>
      <div className="p-8 space-y-8">
        {/* 1. 当前库存总览卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="物料总件数" value="12,482" trend="+12% 同比昨日" icon={<Package size={120} />} color="text-primary" bg="bg-primary" />
          <StatCard title="库存总价值 (CNY)" value="¥45,290" trend="价值趋于稳定" icon={<Banknote size={120} />} color="text-amber-600 dark:text-secondary" bg="bg-amber-600 dark:bg-secondary" />
          <StatCard title="库存周转率" value="4.2" trend="领先行业 15%" icon={<RefreshCw size={120} />} color="text-orange-600 dark:text-tertiary" bg="bg-orange-600 dark:bg-tertiary" border="border-2 border-primary/10 dark:border-primary/20" />
        </div>
        {/* Bento Layout for Mid Section */}
        <div className="grid grid-cols-12 gap-6">
          {/* 2. 分类库存分布图 */}
          <div className="col-span-12 lg:col-span-4 bg-surface-lowest p-8 rounded-lg flex flex-col justify-between shadow-sm border border-outline-variant/20 transition-colors">
            <div>
              <h3 className="text-lg font-bold mb-6 text-on-surface">分类库存占比</h3>
              <div className="relative w-48 h-48 mx-auto">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" fill="none" r="16" stroke="currentColor" className="text-surface-container-high" strokeWidth="3"></circle>
                  <circle cx="18" cy="18" fill="none" r="16" stroke="var(--color-primary)" strokeDasharray="45, 100" strokeLinecap="round" strokeWidth="3"></circle>
                  <circle cx="18" cy="18" fill="none" r="16" stroke="var(--color-secondary)" strokeDasharray="25, 100" strokeDashoffset="-45" strokeLinecap="round" strokeWidth="3"></circle>
                  <circle cx="18" cy="18" fill="none" r="16" stroke="var(--color-tertiary)" strokeDasharray="15, 100" strokeDashoffset="-70" strokeLinecap="round" strokeWidth="3"></circle>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold text-on-surface">10</span>
                  <span className="text-[10px] text-on-surface-variant font-bold uppercase">大类</span>
                </div>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4">
              <LegendItem color="bg-primary" label="扭扭棒 (45%)" />
              <LegendItem color="bg-secondary" label="毛线库 (25%)" />
              <LegendItem color="bg-tertiary" label="拼豆库 (15%)" />
              <LegendItem color="bg-surface-container-highest" label="其他 (15%)" />
            </div>
          </div>
          {/* 4. 库存动态趋势图 */}
          <div className="col-span-12 lg:col-span-8 bg-surface-lowest p-8 rounded-lg overflow-hidden relative shadow-sm border border-outline-variant/20 transition-colors">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-lg font-bold text-on-surface">库存变动趋势</h3>
                <p className="text-xs text-on-surface-variant">过去 14 天的入库与出库波动</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => toast.success('已切换至日视图')}
                  className="px-3 py-1 bg-surface-container-low rounded-full text-[10px] font-bold hover:bg-surface-container transition-colors text-on-surface"
                >
                  日视图
                </button>
                <button 
                  onClick={() => toast.success('已切换至周视图')}
                  className="px-3 py-1 bg-primary text-on-primary rounded-full text-[10px] font-bold hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
                >
                  周视图
                </button>
              </div>
            </div>
            <div className="h-64 flex items-end gap-1 relative">
              <div className="absolute inset-0 flex flex-col justify-between py-2 pointer-events-none">
                <div className="border-b border-outline-variant/20 w-full h-0"></div>
                <div className="border-b border-outline-variant/20 w-full h-0"></div>
                <div className="border-b border-outline-variant/20 w-full h-0"></div>
                <div className="border-b border-outline-variant/20 w-full h-0"></div>
              </div>
              {[60, 45, 80, 65, 90, 55, 75, 65, 85, 40, 70, 95, 50, 30].map((h, i) => (
                <div key={i} className={`flex-1 rounded-t-lg transition-all hover:bg-primary/80 ${i === 6 ? 'bg-primary' : 'bg-primary/30'}`} style={{ height: `${h}%` }}></div>
              ))}
            </div>
            <div className="flex justify-between mt-4 text-[10px] font-bold text-on-surface-variant px-1">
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
          <div className="lg:col-span-2 bg-surface-lowest rounded-lg p-6 shadow-sm border border-outline-variant/20 transition-colors">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold flex items-center gap-2 text-tertiary">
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
          <div className="bg-secondary-container p-6 rounded-lg relative overflow-hidden flex flex-col justify-between shadow-sm border border-outline-variant/20 transition-colors">
            <div className="absolute -right-6 -bottom-6 opacity-10">
              <AlertTriangle size={120} className="text-on-secondary-container" />
            </div>
            <div className="relative z-10">
              <div className="w-10 h-10 bg-black/10 dark:bg-black/20 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle size={20} className="text-on-secondary-container" />
              </div>
              <h3 className="text-xl font-extrabold text-on-secondary-container mb-2">库存异常警报</h3>
              <p className="text-xs text-on-secondary-container/80 leading-relaxed mb-6">
                监测到 <span className="font-bold underline">B-区货架</span> 的环境湿度超过 65%，可能会影响“高支棉线”的保存质量。
              </p>
            </div>
            <div className="space-y-2 relative z-10">
              <div className="p-3 bg-white/30 dark:bg-black/20 backdrop-blur-md rounded-xl flex items-center justify-between">
                <span className="text-[10px] font-bold text-on-secondary-container">受影响批次: 12</span>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-on-secondary-container text-secondary-container rounded-full">高风险</span>
              </div>
              <button 
                onClick={() => toast.success('异常处理工单已生成')}
                className="w-full py-3 bg-on-secondary-container text-secondary-container rounded-full text-sm font-bold shadow-xl shadow-black/10 active:scale-95 duration-150 transition-colors"
              >
                立即处理异常
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function StatCard({ title, value, trend, icon, color, bg, border = "" }: any) {
  return (
    <div className={`bg-surface-lowest p-6 rounded-lg relative overflow-hidden group shadow-sm border border-outline-variant/20 transition-colors ${border}`}>
      <div className={`absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity ${color}`}>
        {icon}
      </div>
      <p className="text-sm font-medium text-on-surface-variant flex items-center gap-2">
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
      <span className="text-xs font-medium text-on-surface-variant">{label}</span>
    </div>
  );
}

function AlertItem({ name, sku, remain, threshold, action, urgent }: any) {
  return (
    <div className={`flex items-center justify-between p-4 rounded-xl transition-colors ${urgent ? 'bg-tertiary-container/30 border-l-4 border-tertiary' : 'bg-surface-container-low border border-outline-variant/10'}`}>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-surface-lowest rounded-lg flex items-center justify-center shadow-sm overflow-hidden border border-outline-variant/20">
          <img className="w-full h-full object-cover opacity-90" src="https://images.unsplash.com/photo-1584031402281-224cb4e51485?auto=format&fit=crop&q=80&w=100" alt={name} />
        </div>
        <div>
          <p className="text-sm font-bold text-on-surface">{name}</p>
          <p className="text-[10px] text-on-surface-variant">编码: {sku}</p>
        </div>
      </div>
      <div className="text-right">
        <p className={`text-sm font-bold ${urgent ? 'text-tertiary' : 'text-on-surface'}`}>剩余: {remain}</p>
        <p className="text-[10px] text-on-surface-variant">警戒阈值: {threshold}</p>
      </div>
      <button 
        onClick={() => toast.success(`已执行操作: ${action}`)}
        className={`ml-4 px-4 py-2 rounded-full text-xs font-bold transition-colors active:scale-95 duration-150 ${urgent ? 'bg-tertiary text-on-tertiary shadow-lg shadow-tertiary/20' : 'bg-surface-lowest text-on-surface border border-outline-variant hover:bg-surface-container'}`}
      >
        {action}
      </button>
    </div>
  );
}
