import React from 'react';
import { Search, Bell, HelpCircle, History, RefreshCw, Package, TrendingUp, AlertCircle, AlertTriangle, EyeOff, Info, AlertOctagon, Microscope, ImageOff, Sparkles, ShoppingCart, Banknote, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

export default function Alerts() {
  return (
    <>
      <header className="fixed top-0 right-0 w-[calc(100%-16rem)] z-40 bg-white/80 backdrop-blur-md shadow-sm shadow-pink-900/5 flex justify-between items-center px-8 h-16">
        <div className="flex items-center w-1/3">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <input className="w-full bg-zinc-100 border-none rounded-sm py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-pink-400 focus:ring-opacity-50 transition-all" placeholder="搜索异常项..." type="text"/>
          </div>
        </div>
        <div className="flex items-center space-x-6">
          <button 
            onClick={() => toast.info('暂无新通知')}
            className="text-zinc-600 hover:text-primary transition-colors"
          >
            <Bell size={20} />
          </button>
          <button 
            onClick={() => toast.info('帮助中心正在建设中')}
            className="text-zinc-600 hover:text-primary transition-colors"
          >
            <HelpCircle size={20} />
          </button>
          <div className="flex items-center space-x-3 border-l border-zinc-200 pl-6">
            <div className="text-right">
              <p className="text-xs font-bold text-on-surface">Artisan Admin</p>
              <p className="text-[10px] text-zinc-500">仓库主管</p>
            </div>
            <img alt="User Avatar" className="w-9 h-9 rounded-full bg-pink-100 border-2 border-pink-200 object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" />
          </div>
        </div>
      </header>
      <div className="pt-24 px-8 pb-12 max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-10 flex justify-between items-end">
          <div>
            <h2 className="text-4xl font-extrabold font-headline text-on-surface tracking-tight mb-2">预警中心</h2>
            <p className="text-zinc-500 font-medium">实时监控仓库健康度，确保每一份创意材料触手可及。</p>
          </div>
          <div className="flex space-x-4">
            <button 
              onClick={() => toast.info('正在加载预警历史...')}
              className="bg-white text-primary border border-pink-200 px-6 py-2.5 rounded-full font-bold text-sm hover:bg-zinc-50 transition-all flex items-center"
            >
              <History className="mr-2" size={18} />
              预警历史
            </button>
            <button 
              onClick={() => toast.success('扫描完成，未发现新异常')}
              className="bg-gradient-to-r from-primary to-pink-400 text-white px-6 py-2.5 rounded-full font-bold text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all flex items-center"
            >
              <RefreshCw className="mr-2" size={18} />
              立即扫描
            </button>
          </div>
        </div>
        {/* Warning Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
          <SummaryCard 
            title="低库存项目" 
            value="12" 
            unit="项" 
            badge="库存警告" 
            trend="较昨日增加 2 项" 
            icon={<Package size={32} />} 
            color="text-primary" 
            bg="bg-primary/5" 
            border="border-primary" 
            badgeBg="bg-pink-100" 
            badgeText="text-pink-800" 
            trendIcon={<TrendingUp size={14} className="mr-1" />} 
          />
          <SummaryCard 
            title="已售罄项目" 
            value="04" 
            unit="项" 
            badge="紧急缺货" 
            trend="需要立即补货" 
            icon={<AlertCircle size={32} />} 
            color="text-orange-600" 
            bg="bg-orange-600/5" 
            border="border-orange-600" 
            badgeBg="bg-orange-100" 
            badgeText="text-orange-800" 
            trendIcon={<AlertTriangle size={14} className="mr-1" />} 
            pulse 
          />
          <SummaryCard 
            title="识别异常件" 
            value="08" 
            unit="次" 
            badge="视觉识别" 
            trend="待人工审核确认" 
            icon={<EyeOff size={32} />} 
            color="text-amber-600" 
            bg="bg-amber-600/5" 
            border="border-amber-600" 
            badgeBg="bg-amber-100" 
            badgeText="text-amber-800" 
            trendIcon={<Info size={14} className="mr-1" />} 
          />
        </div>
        <div className="grid grid-cols-12 gap-8">
          {/* Warning List */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between px-4">
              <h4 className="text-xl font-bold font-headline">实时预警列表</h4>
              <div className="flex space-x-2">
                <button onClick={() => toast.success('已切换至全部')} className="bg-white px-4 py-1.5 rounded-full text-xs font-semibold shadow-sm border border-zinc-100">全部</button>
                <button onClick={() => toast.success('已切换至高优先级')} className="bg-primary text-white px-4 py-1.5 rounded-full text-xs font-semibold shadow-sm">高优先级</button>
                <button onClick={() => toast.success('已切换至库存预警')} className="bg-white px-4 py-1.5 rounded-full text-xs font-semibold shadow-sm border border-zinc-100">库存预警</button>
              </div>
            </div>
            <div className="space-y-4">
              <AlertListItem 
                title="云朵粉 - 马海毛线 (Cloud Pink)" 
                sku="WP-2024-089" 
                time="10分钟前" 
                stock="0.0 kg" 
                badge="缺货" 
                badgeColor="bg-orange-100 text-orange-800" 
                icon={<AlertOctagon size={14} />} 
                iconColor="bg-orange-600" 
                actionPrimary="立即补货" 
                actionSecondary="查看历史记录" 
                image="https://images.unsplash.com/photo-1584031402281-224cb4e51485?auto=format&fit=crop&q=80&w=100" 
              />
              <AlertListItem 
                title="天空蓝 - 扭扭棒 (Sky Blue Stems)" 
                sku="CS-BLUE-05" 
                time="1小时前" 
                stock="15 根" 
                badge="低库存" 
                badgeColor="bg-amber-100 text-amber-800" 
                icon={<AlertTriangle size={14} />} 
                iconColor="bg-amber-600" 
                actionPrimary="忽略提醒" 
                actionSecondary="一键补货" 
                image="https://images.unsplash.com/photo-1584441454242-708078696803?auto=format&fit=crop&q=80&w=100" 
                secondaryPrimary 
              />
              <AlertListItem 
                title="未知商品 - 识别失败" 
                sku="设备 ID: CAM-04-A" 
                time="14:23:45" 
                badge="识别异常" 
                badgeColor="bg-pink-100 text-pink-800" 
                icon={<Microscope size={14} />} 
                iconColor="bg-pink-400" 
                actionPrimary="人工校对" 
                noImage 
              />
            </div>
          </div>
          {/* Right Panels */}
          <div className="col-span-12 lg:col-span-4 space-y-8">
            {/* AI Restock Suggestions */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-zinc-100">
              <div className="flex items-center space-x-2 mb-6">
                <Sparkles className="text-primary" size={20} />
                <h4 className="text-lg font-bold font-headline">智能补货建议</h4>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-pink-50 rounded-lg border-l-4 border-primary">
                  <p className="text-sm font-bold text-on-surface mb-2">趋势分析：由于“春季樱花系列”项目热销</p>
                  <p className="text-xs text-zinc-500 mb-4">建议补货：<span className="text-primary font-bold">云朵粉马海毛线 x 5kg</span>，预计可支撑 30 天消耗。</p>
                  <button 
                    onClick={() => toast.success('已采纳建议，生成采购单')}
                    className="w-full bg-primary text-white py-2 rounded-full text-xs font-bold flex items-center justify-center"
                  >
                    <ShoppingCart size={16} className="mr-2" />
                    采纳建议
                  </button>
                </div>
                <div className="p-4 bg-amber-50 rounded-lg border-l-4 border-amber-600">
                  <p className="text-sm font-bold text-on-surface mb-2">季节性变动：即将进入编织旺季</p>
                  <p className="text-xs text-zinc-500 mb-2">核心耗材：建议增加“环保塑钢棒”库存，当前消耗率提升 45%。</p>
                  <a 
                    onClick={(e) => { e.preventDefault(); toast.info('正在加载分析详情...'); }}
                    className="text-xs text-amber-600 font-bold hover:underline cursor-pointer" 
                    href="#"
                  >
                    查看分析详情 →
                  </a>
                </div>
              </div>
            </div>
            {/* Notification Center */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-lg font-bold font-headline">消息通知</h4>
                <span className="bg-primary text-white text-[10px] px-2 py-0.5 rounded-full font-bold">2 条未读</span>
              </div>
              <div className="space-y-6">
                <NotificationItem icon={<Info size={20} className="text-primary" />} title="系统维护通知" time="14:00" desc="云端识别引擎将于今晚 23:00 进行常规升级..." unread />
                <NotificationItem icon={<Banknote size={20} className="text-amber-600" />} title="采购订单已发货" time="昨天" desc="您补货的 20kg 羊毛卷已由顺丰速运寄出。" />
                <NotificationItem icon={<UserPlus size={20} className="text-zinc-400" />} title="新管理员加入" time="2天前" desc="用户 &quot;Lina&quot; 已获得仓库编辑权限。" opacity="opacity-60" />
              </div>
              <button 
                onClick={() => toast.info('正在加载全部通知...')}
                className="w-full mt-6 py-2 text-xs font-bold text-zinc-400 border border-zinc-100 rounded-full hover:bg-zinc-50 transition-all"
              >
                查看全部通知
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function SummaryCard({ title, value, unit, badge, trend, icon, color, bg, border, badgeBg, badgeText, trendIcon, pulse }: any) {
  return (
    <div className={`bg-white p-8 rounded-lg shadow-sm border-l-4 ${border} relative overflow-hidden group ${pulse ? 'shadow-[0_0_0_0_rgba(171,44,93,0.4)] animate-[pulse_2s_infinite]' : ''}`}>
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform ${bg}`}></div>
      <div className="flex items-center justify-between mb-4">
        <div className={color}>{icon}</div>
        <span className={`${badgeBg} ${badgeText} px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider`}>{badge}</span>
      </div>
      <p className="text-zinc-500 text-sm font-medium">{title}</p>
      <h3 className={`text-5xl font-black font-headline mt-2 ${color === 'text-primary' ? 'text-on-surface' : color}`}>{value} <span className="text-xl font-bold text-zinc-400">{unit}</span></h3>
      <div className={`mt-6 flex items-center text-xs font-bold ${color}`}>
        {trendIcon}
        {trend}
      </div>
    </div>
  );
}

function AlertListItem({ title, sku, time, stock, badge, badgeColor, icon, iconColor, actionPrimary, actionSecondary, image, noImage, secondaryPrimary }: any) {
  return (
    <div className="bg-white p-5 rounded-lg flex items-center justify-between group hover:shadow-md transition-shadow">
      <div className="flex items-center space-x-6">
        <div className="relative">
          {noImage ? (
            <div className="w-16 h-16 rounded-lg bg-zinc-100 flex items-center justify-center">
              <ImageOff className="text-zinc-400" size={32} />
            </div>
          ) : (
            <img className="w-16 h-16 rounded-lg object-cover" src={image} alt={title} />
          )}
          <div className={`absolute -top-2 -right-2 w-6 h-6 text-white rounded-full flex items-center justify-center border-2 border-white ${iconColor}`}>
            {icon}
          </div>
        </div>
        <div>
          <h5 className="text-lg font-bold">{title}</h5>
          <div className="flex items-center mt-1 space-x-3">
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${badgeColor}`}>{badge}</span>
            <span className="text-xs text-zinc-400">{sku}</span>
            <span className="text-xs text-zinc-400">更新: {time}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-4">
        {stock && (
          <div className="text-right mr-4">
            <p className="text-xs text-zinc-400 font-medium">当前库存</p>
            <p className={`text-lg font-black ${badgeColor.includes('orange') ? 'text-orange-600' : 'text-amber-600'}`}>{stock}</p>
          </div>
        )}
        <div className={`flex ${stock ? 'flex-col space-y-2' : ''}`}>
          {secondaryPrimary ? (
            <>
              <button 
                onClick={() => toast.info(`已执行操作: ${actionPrimary}`)}
                className="bg-zinc-100 text-on-surface px-4 py-1.5 rounded-full text-xs font-bold hover:bg-zinc-200 transition-all"
              >
                {actionPrimary}
              </button>
              <button 
                onClick={() => toast.info(`已执行操作: ${actionSecondary}`)}
                className="text-primary text-xs font-bold hover:underline"
              >
                {actionSecondary}
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => toast.success(`已执行操作: ${actionPrimary}`)}
                className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${noImage ? 'bg-white border-2 border-pink-400 text-pink-500 hover:bg-pink-400 hover:text-white' : 'bg-gradient-to-r from-primary to-pink-400 text-white shadow-md hover:scale-105'}`}
              >
                {actionPrimary}
              </button>
              {actionSecondary && (
                <button 
                  onClick={() => toast.info(`已执行操作: ${actionSecondary}`)}
                  className="text-primary text-xs font-bold hover:underline"
                >
                  {actionSecondary}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function NotificationItem({ icon, title, time, desc, unread, opacity = "" }: any) {
  return (
    <div className={`flex items-start space-x-4 ${opacity}`}>
      <div className="w-10 h-10 rounded-full bg-zinc-100 flex-shrink-0 flex items-center justify-center">
        {icon}
      </div>
      <div className="flex-1 border-b border-zinc-100 pb-4">
        <div className="flex justify-between items-start">
          <p className="text-sm font-bold">{title}</p>
          <span className="text-[10px] text-zinc-400">{time}</span>
        </div>
        <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{desc}</p>
        {unread && <div className="mt-2 w-2 h-2 bg-primary rounded-full"></div>}
      </div>
    </div>
  );
}
