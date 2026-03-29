import React, { useState } from 'react';
import { Bell, Scan, FileEdit, Archive, TrendingUp, LayoutGrid, Lightbulb, Printer, CheckCircle2, ChevronRight, PackagePlus, ArrowRight, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';
import { motion } from 'motion/react';

export default function Inbound() {
  const [step, setStep] = useState(1);
  const [isScanning, setIsScanning] = useState(false);

  const handleScan = () => {
    setIsScanning(true);
    toast.info('AI 识别已启动，正在分析物料特征...');
    setTimeout(() => {
      setIsScanning(false);
      setStep(2);
      toast.success('识别成功！已自动提取商品参数。');
    }, 2500);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-surface-color/80 backdrop-blur-xl shadow-sm border-b border-outline-variant/20 flex justify-between items-center px-8 py-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <PackagePlus size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-on-surface font-headline">智能入库作业</h2>
            <p className="text-xs text-on-surface-variant font-medium">AI 辅助物料识别与登记</p>
          </div>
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
      </header>

      <div className="p-8 space-y-8 flex-1 pb-32 max-w-7xl mx-auto">
        {/* 1. 顶部流程进度条 */}
        <div className="bg-surface-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/20">
          <div className="relative flex justify-between items-center max-w-4xl mx-auto">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-surface-container -translate-y-1/2 z-0 rounded-full"></div>
            <div 
              className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 z-0 transition-all duration-500 rounded-full"
              style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}
            ></div>
            
            <StepIndicator currentStep={step} stepNumber={1} title="AI 智能识别" />
            <StepIndicator currentStep={step} stepNumber={2} title="参数核对" />
            <StepIndicator currentStep={step} stepNumber={3} title="确认入库" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* 左侧工作区 (AI识别 + 表单) */}
          <div className="lg:col-span-8 space-y-8">
            {/* 2. 主工作区：AI 识别框 */}
            <section className="bg-surface-lowest rounded-2xl p-8 shadow-sm border border-outline-variant/20 relative overflow-hidden transition-colors">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold font-headline text-on-surface flex items-center gap-2">
                  <Sparkles className="text-primary" size={20} />
                  视觉识别区域
                </h3>
                <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full">
                  模型版本: Vision-v4.2
                </span>
              </div>
              
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-outline-variant/50 rounded-xl py-12 px-6 bg-surface-container-lowest hover:border-primary/50 hover:bg-primary/5 transition-all">
                <div className="w-72 h-72 bg-surface-container-low rounded-2xl mb-8 relative group overflow-hidden shadow-inner">
                  <img alt="AI识别区域" className={`w-full h-full object-cover transition-all duration-700 ${isScanning ? 'scale-110 blur-[2px]' : 'opacity-80'}`} src="https://images.unsplash.com/photo-1584031402281-224cb4e51485?auto=format&fit=crop&q=80&w=400" />
                  
                  {isScanning && (
                    <>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-64 h-64 border-2 border-primary rounded-xl animate-ping opacity-20"></div>
                        <div className="absolute w-56 h-56 border-2 border-primary/80 rounded-lg"></div>
                      </div>
                      <div className="absolute top-0 left-0 w-full h-1 bg-primary shadow-[0_0_15px_rgba(232,165,152,0.8)] animate-[bounce_1.5s_infinite]"></div>
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-sm">
                        正在提取材质纹理...
                      </div>
                    </>
                  )}
                </div>
                
                <div className="flex gap-4">
                  <button 
                    onClick={handleScan}
                    disabled={isScanning || step > 1}
                    className={`px-8 py-3 rounded-full font-bold flex items-center gap-2 shadow-lg transition-all ${
                      isScanning || step > 1 
                        ? 'bg-surface-container text-on-surface-variant cursor-not-allowed shadow-none' 
                        : 'bg-primary text-on-primary shadow-primary/20 hover:scale-105 active:scale-95'
                    }`}
                  >
                    <Scan size={20} />
                    {isScanning ? '识别中...' : '启动 AI 识别'}
                  </button>
                  <button 
                    onClick={() => {
                      toast.info('已切换至手动输入模式');
                      setStep(2);
                    }}
                    className="px-8 py-3 bg-surface-container-low text-on-surface border border-outline-variant/30 rounded-full font-bold flex items-center gap-2 hover:bg-surface-container transition-all active:scale-95"
                  >
                    <FileEdit size={20} />
                    手动录入
                  </button>
                </div>
              </div>
            </section>

            {/* 3. 表单区：待核对参数 */}
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: step >= 2 ? 1 : 0.5, y: 0 }}
              className={`bg-surface-lowest rounded-2xl p-8 shadow-sm border border-outline-variant/20 transition-all ${step >= 2 ? 'ring-2 ring-primary/20' : 'pointer-events-none grayscale-[50%]'}`}
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold font-headline flex items-center gap-3 text-on-surface">
                  <div className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center">
                    <CheckCircle2 size={20} />
                  </div>
                  核对商品参数
                </h3>
                {step >= 2 && (
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-500/10 px-3 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle2 size={14} /> AI 识别完成
                  </span>
                )}
              </div>

              <form className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest px-1">商品名称</label>
                  <input className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all font-bold text-on-surface" type="text" defaultValue="特级初剪羊毛线 - 樱花粉" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest px-1">供应商</label>
                  <select className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all font-bold text-on-surface appearance-none">
                    <option>Artisan Yarn Co. Ltd</option>
                    <option>Global Textile Group</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest px-1 flex justify-between">
                    <span>入库数量 (g)</span>
                    <span className="text-primary">AI 估算: 5000g</span>
                  </label>
                  <input className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all font-bold text-on-surface text-lg" type="number" defaultValue="5000" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest px-1">生产批次</label>
                  <input className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all font-mono font-bold text-on-surface" type="text" defaultValue="LOT-20240329-001" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest px-1">推荐存放区域</label>
                  <div className="flex gap-2 bg-surface-container-low p-2 rounded-xl">
                    <span className="px-4 py-1.5 bg-primary/10 text-primary rounded-lg text-sm font-bold flex-1 text-center">A区 (毛线类)</span>
                    <span className="px-4 py-1.5 bg-surface-container-high text-on-surface rounded-lg text-sm font-bold flex-1 text-center">货架 04-B</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest px-1">保质期至</label>
                  <input className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all font-bold text-on-surface" type="date" defaultValue="2027-03-29" />
                </div>
              </form>
            </motion.section>
          </div>

          {/* 4. 右侧侧边栏 */}
          <aside className="lg:col-span-4 space-y-8">
            {/* 当日入库汇总卡片 */}
            <div className="bg-surface-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/20 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <Archive size={24} />
                </div>
                <h4 className="text-sm font-bold text-on-surface-variant mb-1">今日已入库数量</h4>
                <div className="flex items-end gap-3 mb-4">
                  <span className="text-5xl font-extrabold font-headline text-on-surface tracking-tight">1,284</span>
                  <span className="text-sm font-bold text-on-surface-variant pb-1.5">件</span>
                </div>
                <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-600 w-fit px-3 py-1.5 rounded-lg text-xs font-bold">
                  <TrendingUp size={14} />
                  环比昨日 +12.5%
                </div>
              </div>
            </div>

            {/* 状态标签示例 */}
            <div className="bg-secondary-container/30 rounded-2xl p-6 border border-secondary-container/50 transition-colors relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-secondary mb-3">
                  <Lightbulb size={20} />
                  <span className="text-sm font-bold uppercase tracking-widest">智能建议</span>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed font-medium">
                  检测到 <span className="text-on-surface font-bold">“樱花粉”</span> 系列库存较低，建议本次入库量增加 20% 以满足下月订单需求。
                </p>
              </div>
            </div>

            {/* 最近入库记录列表 */}
            <div className="bg-surface-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/20 flex-1">
              <div className="flex justify-between items-center mb-6">
                <h4 className="text-lg font-bold font-headline text-on-surface">最近入库</h4>
                <button 
                  onClick={() => toast.info('正在加载全部记录...')}
                  className="text-primary text-xs font-bold hover:underline flex items-center gap-1"
                >
                  查看全部 <ArrowRight size={12} />
                </button>
              </div>
              <div className="space-y-3">
                <RecordItem name="纯棉粗线 白色" lot="LOT-240329-B1" qty="200g" time="10:24 AM" image="https://images.unsplash.com/photo-1605281317010-fe5ffe798166?auto=format&fit=crop&q=80&w=100" />
                <RecordItem name="玻璃拼豆 混色" lot="LOT-240328-G2" qty="1,500 pcs" time="昨天 09:15" image="https://images.unsplash.com/photo-1584441454242-708078696803?auto=format&fit=crop&q=80&w=100" />
                <RecordItem name="扭扭棒 暖阳橙" lot="LOT-240327-I4" qty="50 包" time="前天" icon={<LayoutGrid size={20} className="text-tertiary" />} iconBg="bg-tertiary/10" />
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* 5. 底部操作栏 */}
      <footer className="fixed bottom-0 left-64 right-0 bg-surface-color/90 backdrop-blur-xl border-t border-outline-variant/20 px-8 py-5 flex justify-between items-center z-50 transition-colors">
        <div className="flex items-center gap-4">
          <div className="flex -space-x-3">
            <div className="w-10 h-10 rounded-full border-2 border-surface-color bg-surface-container overflow-hidden shadow-sm">
              <img alt="User" className="w-full h-full object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" />
            </div>
            <div className="w-10 h-10 rounded-full border-2 border-surface-color bg-surface-container overflow-hidden shadow-sm">
              <img alt="User" className="w-full h-full object-cover" src="https://images.unsplash.com/photo-1584441454242-708078696803?auto=format&fit=crop&q=80&w=100" />
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-on-surface">2 名员工正在协同</p>
            <p className="text-[10px] text-on-surface-variant">入库效率提升 34%</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => toast.success('标签打印指令已发送至打印机')}
            disabled={step < 2}
            className={`px-6 py-3 border-2 rounded-full font-bold flex items-center gap-2 transition-all ${
              step < 2 
                ? 'border-outline-variant/30 text-on-surface-variant/50 cursor-not-allowed' 
                : 'border-primary/30 text-primary hover:bg-primary/5 active:scale-95'
            }`}
          >
            <Printer size={20} />
            打印物料标签
          </button>
          <button 
            onClick={() => {
              toast.success('🎉 入库成功！数据已同步至云端');
              setStep(1);
            }}
            disabled={step < 2}
            className={`px-10 py-3 rounded-full font-bold flex items-center gap-2 shadow-lg transition-all ${
              step < 2 
                ? 'bg-surface-container text-on-surface-variant cursor-not-allowed shadow-none' 
                : 'bg-primary text-on-primary shadow-primary/20 hover:scale-[1.02] active:scale-95'
            }`}
          >
            <CheckCircle2 size={20} />
            确认入库并保存
          </button>
        </div>
      </footer>
    </>
  );
}

function StepIndicator({ currentStep, stepNumber, title }: { currentStep: number, stepNumber: number, title: string }) {
  const isActive = currentStep >= stepNumber;
  const isCurrent = currentStep === stepNumber;
  
  return (
    <div className="relative z-10 flex flex-col items-center gap-3 bg-surface-lowest px-4">
      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-500 ${
        isActive 
          ? 'bg-primary text-on-primary shadow-lg shadow-primary/30' 
          : 'bg-surface-container-high text-on-surface-variant'
      } ${isCurrent ? 'ring-4 ring-primary/20 scale-110' : ''}`}>
        {isActive && currentStep > stepNumber ? <CheckCircle2 size={24} /> : stepNumber}
      </div>
      <span className={`text-sm font-bold transition-colors ${isActive ? 'text-primary' : 'text-on-surface-variant'}`}>
        {title}
      </span>
    </div>
  );
}

function RecordItem({ name, lot, qty, time, image, icon, iconBg }: any) {
  return (
    <div className="flex items-center gap-4 p-3 hover:bg-surface-container-low rounded-xl transition-colors group cursor-pointer border border-transparent hover:border-outline-variant/20">
      <div className={`w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center shadow-sm ${image ? 'bg-surface-container' : iconBg}`}>
        {image ? <img alt={name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src={image} /> : icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-on-surface truncate">{name}</p>
        <p className="text-[10px] text-on-surface-variant font-mono mt-0.5">{lot}</p>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-on-surface">{qty}</p>
        <p className="text-[10px] text-on-surface-variant mt-0.5">{time}</p>
      </div>
    </div>
  );
}

