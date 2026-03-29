import React from 'react';
import {
  Calendar,
  ChevronDown,
  FileText,
  Table,
  Bell,
  TrendingUp,
  RefreshCw,
  BrainCircuit,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  HelpCircle,
  Banknote,
  CheckCircle2,
  Edit3,
  XCircle,
  Wand2
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';

const trendData = [
  { name: '10月1日', inbound: 4000, outbound: 2400 },
  { name: '10月5日', inbound: 3000, outbound: 1398 },
  { name: '10月10日', inbound: 2000, outbound: 9800 },
  { name: '10月15日', inbound: 2780, outbound: 3908 },
  { name: '10月20日', inbound: 1890, outbound: 4800 },
  { name: '10月25日', inbound: 2390, outbound: 3800 },
  { name: '10月31日', inbound: 3490, outbound: 4300 },
];

const categoryData = [
  { name: '手工扭扭棒', value: 45, color: '#ab2c5d' },
  { name: '进口马海毛', value: 30, color: '#feb300' },
  { name: '亚克力散珠', value: 15, color: '#ef6b44' },
  { name: '其他耗材', value: 10, color: '#e2e2e2' },
];

export default function Analytics() {
  return (
    <div className="p-8">
      {/* TopAppBar */}
      <header className="flex justify-between items-center mb-8 sticky top-0 z-40 bg-surface-lowest/80 backdrop-blur-xl -mx-8 px-8 py-4 border-b border-outline-variant/50">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold font-headline bg-gradient-to-r from-pink-600 to-rose-400 bg-clip-text text-transparent">数据分析中心</h2>
          <div className="h-6 w-[1px] bg-outline-variant mx-2"></div>
          <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2 rounded-full cursor-pointer hover:bg-surface-container transition-colors">
            <Calendar size={14} className="text-on-surface-variant" />
            <span className="text-xs font-bold text-on-surface-variant">2023年10月1日 - 2023年10月31日</span>
            <ChevronDown size={14} className="text-on-surface-variant" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            <button 
              onClick={() => toast.success('PDF 报告导出任务已加入队列')}
              className="px-4 py-2 bg-surface-lowest text-on-surface rounded-full text-xs font-bold flex items-center gap-2 hover:bg-surface-container-lowest transition-colors shadow-sm border border-outline-variant"
            >
              <FileText size={14} /> PDF 导出
            </button>
            <button 
              onClick={() => toast.success('Excel 报告导出任务已加入队列')}
              className="px-4 py-2 bg-primary text-white rounded-full text-xs font-bold flex items-center gap-2 hover:bg-primary/90 transition-opacity shadow-sm shadow-primary/20"
            >
              <Table size={14} /> Excel 导出
            </button>
          </div>
          <div className="flex items-center gap-2 ml-4">
            <button 
              onClick={openNotifications}
              className="p-2 text-on-surface-variant hover:bg-surface-container-low rounded-full transition-colors cursor-pointer"
            >
              <Bell size={20} />
            </button>
            <ThemeToggle />
          </div>
          <div className="flex items-center gap-3 ml-2 bg-surface-container-low px-4 py-2 rounded-full border border-outline-variant">
            <div className="text-right">
              <p className="text-xs font-bold text-on-surface leading-none">管理员</p>
              <p className="text-[10px] text-on-surface-variant mt-1">云端工坊</p>
            </div>
            <img alt="管理员头像" className="w-8 h-8 rounded-full border-2 border-primary/20 object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" />
          </div>
        </div>
      </header>

      {/* Summary Cards Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <MetricCard 
          title="总库存估值" 
          value="¥128,450" 
          trend="较上月 +12.5%" 
          icon={<Banknote size={24} />} 
          iconBg="bg-primary-container/20" 
          iconColor="text-primary" 
        />
        <MetricCard 
          title="月度周转率" 
          value={<>4.2<span className="text-lg font-normal ml-1 text-on-surface-variant italic">次/月</span></>} 
          trend="行业平均 3.5" 
          icon={<RefreshCw size={24} />} 
          iconBg="bg-amber-500/10" 
          iconColor="text-amber-500" 
        />
        <MetricCard 
          title="AI 识别精度" 
          value="98.5%" 
          trend="全自动识别覆盖率 94%" 
          icon={<BrainCircuit size={24} />} 
          iconBg="bg-primary-container/20" 
          iconColor="text-primary" 
          trendIcon={<Wand2 size={14} />}
          trendColor="text-on-surface-variant"
        />
        <div 
          onClick={() => toast.info('正在加载缺口明细...')}
          className="bg-surface-lowest p-6 rounded-2xl shadow-sm border border-outline-variant flex flex-col justify-between group hover:-translate-y-1 transition-transform border-r-4 border-r-rose-500 cursor-pointer"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest font-headline">库存缺口预警</span>
            <div className="p-2 bg-rose-500/10 rounded-lg text-rose-500">
              <AlertTriangle size={20} fill="currentColor" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-rose-500 font-headline">14 <span className="text-sm font-normal text-on-surface-variant">项待补货</span></div>
            <div className="flex items-center gap-1 text-xs text-rose-500 mt-2 font-bold cursor-pointer hover:underline">
              <span>点击查看明细</span>
              <ArrowRight size={12} />
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-12 gap-8">
        {/* Inventory Trend Chart */}
        <div className="col-span-8 bg-surface-lowest p-8 rounded-2xl shadow-sm border border-outline-variant">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h3 className="text-xl font-bold font-headline text-on-surface">出入库趋势统计</h3>
              <p className="text-sm text-on-surface-variant mt-1">最近 30 天的动态库存流向</p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-primary"></span>
                <span className="text-xs text-on-surface-variant font-bold">入库量</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-surface-container-highest"></span>
                <span className="text-xs text-on-surface-variant font-bold">出库量</span>
              </div>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-outline-variant)" opacity={0.5} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)', fontWeight: 'bold' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)', fontWeight: 'bold' }} />
                <Tooltip 
                  cursor={{ fill: 'var(--color-surface-container-low)' }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-lowest)', color: 'var(--color-on-surface)' }}
                />
                <Bar dataKey="inbound" fill="#ab2c5d" radius={[4, 4, 0, 0]} barSize={24} />
                <Bar dataKey="outbound" fill="var(--color-surface-container-highest)" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Donut Chart */}
        <div className="col-span-4 bg-surface-lowest p-8 rounded-2xl shadow-sm border border-outline-variant">
          <h3 className="text-xl font-bold font-headline text-on-surface mb-6">品类占比分布</h3>
          <div className="relative w-48 h-48 mx-auto mb-8">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-extrabold font-headline text-on-surface">24</span>
              <span className="text-[10px] text-on-surface-variant uppercase font-bold tracking-widest">分类总数</span>
            </div>
          </div>
          <div className="space-y-4">
            {categoryData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></span>
                  <span className="text-sm font-bold text-on-surface">{item.name}</span>
                </div>
                <span className="text-sm font-extrabold font-headline text-on-surface">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Consumed & AI Performance */}
        <div className="col-span-8 grid grid-cols-2 gap-8">
          <div className="bg-surface-lowest p-6 rounded-2xl shadow-sm border border-outline-variant">
            <h3 className="text-lg font-bold font-headline text-on-surface mb-6">高频消耗耗材 Top 5</h3>
            <div className="space-y-6">
              <ProgressBar label="1. 极光粉扭扭棒" value="852 Unit" percentage="85%" />
              <ProgressBar label="2. 纯白羊毛条" value="640 Unit" percentage="64%" />
              <ProgressBar label="3. 0.5mm 铜丝" value="512 Unit" percentage="51%" />
              <ProgressBar label="4. 热熔胶棒(细)" value="420 Unit" percentage="42%" />
            </div>
          </div>
          
          <div className="bg-surface-lowest p-6 rounded-2xl shadow-sm border border-outline-variant">
            <h3 className="text-lg font-bold font-headline text-on-surface mb-6">AI 视觉识别效能</h3>
            <div className="flex items-center gap-6 mb-8">
              <div className="p-4 bg-primary-container/20 rounded-2xl">
                <BrainCircuit className="text-primary" size={32} />
              </div>
              <div>
                <div className="text-3xl font-black font-headline text-on-surface">15.4k</div>
                <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest">本月扫描总量</p>
              </div>
            </div>
            <div className="space-y-4">
              <PerformanceRow label="自动录入成功" value="92.4%" icon={<CheckCircle2 size={20} />} color="text-emerald-500" />
              <PerformanceRow label="人工核对修正" value="6.1%" icon={<Edit3 size={20} />} color="text-amber-500" />
              <PerformanceRow label="无法识别" value="1.5%" icon={<XCircle size={20} />} color="text-rose-500" />
            </div>
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="col-span-4 flex flex-col gap-6">
          <div className="bg-gradient-to-br from-zinc-900 to-zinc-800 dark:from-surface-highest dark:to-surface-high p-8 rounded-2xl text-white shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <Sparkles className="text-pink-400" size={24} />
              <h3 className="text-lg font-bold font-headline">AI 智能补货建议</h3>
            </div>
            <div className="space-y-4">
              <InsightCard 
                title="物料：天蓝色细绒扭扭棒" 
                badge="高危" 
                badgeColor="bg-amber-500" 
                desc="基于过去14天日均20%的消耗增长，预计库存将在 3 天内耗尽。建议补货 500 单位以维持正常运转。" 
              />
              <InsightCard 
                title="策略：季节性备货提醒" 
                badge="建议" 
                badgeColor="bg-emerald-500" 
                desc="双十一手作高峰将至，历史数据显示“珠光红色”系列耗材需求将提升 150%，建议提前 10 天增加库存冗余。" 
              />
            </div>
            <button 
              onClick={() => toast.success('已生成一键采购单，请前往采购模块确认')}
              className="w-full mt-6 py-3 border-2 border-white/20 rounded-full text-sm font-bold hover:bg-white hover:text-black transition-all active:scale-95"
            >
              执行一键采购
            </button>
          </div>
          
          <div 
            onClick={() => toast.info('正在连接数据分析专家...')}
            className="bg-surface-lowest p-6 rounded-2xl shadow-sm border border-outline-variant flex items-center justify-center relative overflow-hidden h-32 group cursor-pointer"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-rose-500/5 opacity-50 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10 flex flex-col items-center">
              <HelpCircle className="text-primary mb-2" size={24} />
              <p className="text-sm font-bold text-on-surface">需要深度定制报表？</p>
              <p className="text-[10px] text-on-surface-variant uppercase tracking-widest font-bold mt-1">咨询数据分析专家</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, trend, icon, iconBg, iconColor, trendIcon = <TrendingUp size={14} />, trendColor = "text-emerald-600" }: any) {
  return (
    <div className="bg-surface-lowest p-6 rounded-2xl shadow-sm border border-outline-variant flex flex-col justify-between group hover:-translate-y-1 transition-transform">
      <div className="flex justify-between items-start">
        <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest font-headline">{title}</span>
        <div className={`p-2 rounded-xl ${iconBg} ${iconColor}`}>
          {icon}
        </div>
      </div>
      <div className="mt-4">
        <div className="text-3xl font-extrabold font-headline text-on-surface">{value}</div>
        <div className={`flex items-center gap-1 text-xs mt-2 font-bold ${trendColor}`}>
          {trendIcon}
          <span>{trend}</span>
        </div>
      </div>
    </div>
  );
}

function ProgressBar({ label, value, percentage }: any) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-on-surface-variant">
        <span className="text-on-surface">{label}</span>
        <span className="text-primary">{value}</span>
      </div>
      <div className="h-2 w-full bg-surface-container-low rounded-full overflow-hidden">
        <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: percentage }}></div>
      </div>
    </div>
  );
}

function PerformanceRow({ label, value, icon, color }: any) {
  return (
    <div className="p-4 bg-surface-container-lowest rounded-xl flex items-center justify-between border border-outline-variant">
      <div className="flex items-center gap-3">
        <span className={color}>{icon}</span>
        <span className="text-sm font-bold text-on-surface">{label}</span>
      </div>
      <span className="text-sm font-extrabold font-headline text-on-surface">{value}</span>
    </div>
  );
}

function InsightCard({ title, badge, badgeColor, desc }: any) {
  return (
    <div className="bg-white/10 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
      <div className="flex justify-between items-start mb-2">
        <h4 className="text-sm font-bold text-pink-300">{title}</h4>
        <span className={`text-[10px] ${badgeColor} px-2 py-0.5 rounded text-black font-extrabold tracking-wider`}>{badge}</span>
      </div>
      <p className="text-xs text-zinc-300 leading-relaxed font-medium">{desc}</p>
    </div>
  );
}
