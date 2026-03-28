import React from 'react';
import { Bell, Moon, Languages, Scan, FileEdit, Archive, TrendingUp, LayoutGrid, Lightbulb, Printer, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Inbound() {
  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-xl shadow-sm flex justify-between items-center px-8 py-4">
        <h2 className="text-2xl font-bold tracking-tight text-pink-600 font-headline">入库作业</h2>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-zinc-500">
            <button 
              onClick={() => toast.info('暂无新通知')}
              className="p-2 hover:bg-pink-50 rounded-full transition-colors active:scale-95 duration-200"
            >
              <Bell size={20} />
            </button>
            <button 
              onClick={() => toast.success('已切换至深色模式 (演示)')}
              className="p-2 hover:bg-pink-50 rounded-full transition-colors active:scale-95 duration-200"
            >
              <Moon size={20} />
            </button>
            <button 
              onClick={() => toast.success('语言已切换')}
              className="p-2 hover:bg-pink-50 rounded-full transition-colors active:scale-95 duration-200"
            >
              <Languages size={20} />
            </button>
          </div>
          <div className="h-8 w-px bg-zinc-200"></div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-zinc-700">管理员</span>
            <div className="w-10 h-10 rounded-full overflow-hidden bg-pink-100 flex items-center justify-center">
              <img alt="管理员头像" className="w-full h-full object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" />
            </div>
          </div>
        </div>
      </header>
      <div className="p-8 space-y-8 flex-1 pb-32">
        {/* 1. 顶部流程进度条 */}
        <div className="max-w-4xl mx-auto">
          <div className="relative flex justify-between items-center">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-zinc-200 -translate-y-1/2 z-0"></div>
            <div className="absolute top-1/2 left-0 w-1/2 h-1 bg-primary -translate-y-1/2 z-0 transition-all duration-500"></div>
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shadow-lg shadow-primary/20">1</div>
              <span className="text-sm font-semibold text-primary">选择商品</span>
            </div>
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shadow-lg shadow-primary/20">2</div>
              <span className="text-sm font-semibold text-primary">核对参数</span>
            </div>
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-white border-4 border-zinc-200 text-zinc-400 flex items-center justify-center font-bold">3</div>
              <span className="text-sm font-medium text-zinc-400">确认入库</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-8">
          {/* 左侧工作区 (AI识别 + 表单) */}
          <div className="col-span-8 space-y-8">
            {/* 2. 主工作区：AI 识别框 */}
            <section className="bg-white rounded-lg p-8 shadow-sm relative overflow-hidden">
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-pink-200 rounded-lg py-12 px-6 bg-pink-50/50">
                <div className="w-64 h-64 bg-zinc-100 rounded-xl mb-6 relative group overflow-hidden shadow-inner">
                  <img alt="AI识别区域" className="w-full h-full object-cover opacity-80" src="https://images.unsplash.com/photo-1584031402281-224cb4e51485?auto=format&fit=crop&q=80&w=300" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-56 h-56 border-2 border-primary/40 rounded-lg animate-pulse"></div>
                  </div>
                  <div className="absolute top-0 left-0 w-full h-1 bg-primary/30 animate-[bounce_2s_infinite]"></div>
                </div>
                <h3 className="text-lg font-bold font-headline text-zinc-800 mb-2">放置商品并开始 AI 识别</h3>
                <p className="text-sm text-zinc-500 mb-8">系统将自动识别条码、颜色及材质属性</p>
                <div className="flex gap-4">
                  <button 
                    onClick={() => toast.success('AI 识别已启动')}
                    className="px-8 py-3 bg-gradient-to-r from-primary to-pink-400 text-white rounded-full font-bold flex items-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all"
                  >
                    <Scan size={20} />
                    立即识别
                  </button>
                  <button 
                    onClick={() => toast.info('已切换至手动输入模式')}
                    className="px-8 py-3 bg-amber-400 text-amber-900 rounded-full font-bold flex items-center gap-2 active:scale-95 transition-all"
                  >
                    <FileEdit size={20} />
                    手动输入
                  </button>
                </div>
              </div>
            </section>
            {/* 3. 表单区：待核对参数 */}
            <section className="bg-white rounded-lg p-8 shadow-sm">
              <h3 className="text-xl font-bold font-headline mb-6 flex items-center gap-2">
                <span className="w-2 h-6 bg-primary rounded-full"></span>
                核对商品参数
              </h3>
              <form className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider px-1">商品名称</label>
                  <input className="w-full bg-zinc-50 border-none rounded-sm px-4 py-3 focus:ring-0 focus:border-b-2 focus:border-primary transition-all font-medium" type="text" defaultValue="Premium Merino Wool - Rose Pink" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider px-1">供应商</label>
                  <select className="w-full bg-zinc-50 border-none rounded-sm px-4 py-3 focus:ring-0 focus:border-b-2 focus:border-primary transition-all font-medium">
                    <option>Artisan Yarn Co. Ltd</option>
                    <option>Global Textile Group</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider px-1">入库数量 (g)</label>
                  <input className="w-full bg-zinc-50 border-none rounded-sm px-4 py-3 focus:ring-0 focus:border-b-2 focus:border-primary transition-all font-medium" type="number" defaultValue="5000" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider px-1">生产批次</label>
                  <input className="w-full bg-zinc-50 border-none rounded-sm px-4 py-3 focus:ring-0 focus:border-b-2 focus:border-primary transition-all font-medium" type="text" defaultValue="LOT-20231024-001" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider px-1">存放区域</label>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-pink-100 text-pink-800 rounded-full text-xs font-bold">Zone A</span>
                    <span className="px-3 py-1 bg-zinc-200 text-zinc-600 rounded-full text-xs font-bold">Shelf 04</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider px-1">保质期至</label>
                  <input className="w-full bg-zinc-50 border-none rounded-sm px-4 py-3 focus:ring-0 focus:border-b-2 focus:border-primary transition-all font-medium" type="date" defaultValue="2026-10-24" />
                </div>
              </form>
            </section>
          </div>
          {/* 4. 右侧侧边栏 */}
          <aside className="col-span-4 space-y-8">
            {/* 当日入库汇总卡片 */}
            <div className="bg-gradient-to-br from-primary to-pink-400 rounded-lg p-6 text-white shadow-xl shadow-primary/10 relative overflow-hidden">
              <div className="relative z-10">
                <h4 className="text-sm font-medium opacity-80 mb-1">今日已入库数量</h4>
                <div className="flex items-end gap-3 mb-4">
                  <span className="text-4xl font-extrabold font-headline leading-none">1,284</span>
                  <span className="text-sm font-medium pb-1">件商品</span>
                </div>
                <div className="flex items-center gap-2 bg-white/20 w-fit px-3 py-1 rounded-full text-xs font-bold">
                  <TrendingUp size={14} />
                  环比昨日 +12.5%
                </div>
              </div>
              <div className="absolute -right-8 -bottom-8 opacity-10">
                <Archive size={120} />
              </div>
            </div>
            {/* 最近入库记录列表 */}
            <div className="bg-white rounded-lg p-6 shadow-sm flex-1">
              <div className="flex justify-between items-center mb-6">
                <h4 className="text-lg font-bold font-headline">最近入库记录</h4>
                <button 
                  onClick={() => toast.info('正在加载全部记录...')}
                  className="text-primary text-xs font-bold hover:underline"
                >
                  查看全部
                </button>
              </div>
              <div className="space-y-4">
                <RecordItem name="Soft Cotton White" lot="LOT-231024-B1" qty="200g" time="10:24 AM" image="https://images.unsplash.com/photo-1620799139507-2a76f79a2f4d?auto=format&fit=crop&q=80&w=100" />
                <RecordItem name="Glass Beads Mix" lot="LOT-231023-G2" qty="1,500 pcs" time="09:15 AM" image="https://images.unsplash.com/photo-1584441454242-708078696803?auto=format&fit=crop&q=80&w=100" />
                <RecordItem name="Twisted Iron Bars" lot="LOT-231022-I4" qty="50 units" time="Yesterday" icon={<LayoutGrid size={24} className="text-orange-600" />} iconBg="bg-orange-100" />
              </div>
            </div>
            {/* 状态标签示例 */}
            <div className="bg-zinc-50 rounded-lg p-6 border-l-4 border-amber-400">
              <div className="flex items-center gap-2 text-amber-600 mb-2">
                <Lightbulb size={16} />
                <span className="text-xs font-bold uppercase tracking-widest">智能建议</span>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed">检测到“Rose Pink”系列库存较低，建议本次入库量增加 20% 以满足下月订单需求。</p>
            </div>
          </aside>
        </div>
      </div>
      {/* 5. 底部操作栏 */}
      <footer className="fixed bottom-0 left-64 right-0 bg-white/80 backdrop-blur-xl border-t border-zinc-100 px-8 py-5 flex justify-between items-center z-50">
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2">
            <div className="w-8 h-8 rounded-full border-2 border-white bg-zinc-200 overflow-hidden">
              <img alt="User" className="w-full h-full" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" />
            </div>
            <div className="w-8 h-8 rounded-full border-2 border-white bg-zinc-200 overflow-hidden">
              <img alt="User" className="w-full h-full" src="https://images.unsplash.com/photo-1584441454242-708078696803?auto=format&fit=crop&q=80&w=100" />
            </div>
          </div>
          <p className="text-xs text-zinc-500 font-medium">2 名员工正在协同作业</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => toast.success('标签打印指令已发送')}
            className="px-6 py-3 border-2 border-pink-200 text-zinc-600 rounded-full font-bold flex items-center gap-2 hover:bg-zinc-50 transition-all active:scale-95"
          >
            <Printer size={20} />
            打印标签
          </button>
          <button 
            onClick={() => toast.success('入库成功！数据已保存')}
            className="px-10 py-3 bg-gradient-to-r from-primary to-pink-400 text-white rounded-full font-bold flex items-center gap-2 shadow-lg shadow-primary/30 hover:shadow-primary/40 transition-all active:scale-95"
          >
            <CheckCircle2 size={20} />
            确认入库并保存
          </button>
        </div>
      </footer>
    </>
  );
}

function RecordItem({ name, lot, qty, time, image, icon, iconBg }: any) {
  return (
    <div className="flex items-center gap-4 p-3 hover:bg-zinc-50 rounded-lg transition-colors group">
      <div className={`w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center ${image ? 'bg-zinc-100' : iconBg}`}>
        {image ? <img alt={name} className="w-full h-full object-cover" src={image} /> : icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-zinc-800 truncate">{name}</p>
        <p className="text-[10px] text-zinc-400 font-medium">{lot}</p>
      </div>
      <div className="text-right">
        <p className="text-xs font-bold text-zinc-700">{qty}</p>
        <p className="text-[10px] text-zinc-400">{time}</p>
      </div>
    </div>
  );
}
