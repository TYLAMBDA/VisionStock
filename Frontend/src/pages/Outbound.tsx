import React from 'react';
import { Bell, X, Minus, Plus, AlertTriangle, PlusCircle, FileEdit, ChevronDown, Activity, Send, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';

export default function Outbound() {
  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-surface-lowest/80 backdrop-blur-xl flex justify-between items-center px-8 py-4 shadow-sm border-b border-outline-variant/50">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-headline font-extrabold tracking-tight text-primary">出库管理</h2>
          <div className="h-6 w-px bg-outline-variant mx-2"></div>
          <nav className="flex items-center gap-6">
            <span className="text-primary font-semibold cursor-default">新建出库单</span>
            <span 
              onClick={() => toast.info('正在加载出库历史...')}
              className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer font-medium"
            >
              出库历史回顾
            </span>
          </nav>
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
      <div className="p-8 grid grid-cols-12 gap-8 items-start">
        {/* Left Column: List of items */}
        <div className="col-span-12 lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-headline font-bold text-on-surface">待出库清单 <span className="text-sm font-normal text-on-surface-variant ml-2">已添加 3 个项目</span></h3>
          </div>
          {/* Item Card 1 */}
          <OutboundItem 
            name="粉红马海毛线" 
            batch="BATCH-20231024-A" 
            stock="1,240" 
            unit="克" 
            qty="250" 
            tag="羊毛" 
            tagColor="text-primary" 
            image="https://images.unsplash.com/photo-1620799139507-2a76f79a2f4d?auto=format&fit=crop&q=80&w=100" 
          />
          {/* Item Card 2 */}
          <OutboundItem 
            name="手工磨砂玻璃珠" 
            batch="BEAD-772-GLS" 
            stock="45" 
            unit="盒" 
            qty="5" 
            tag="琉璃" 
            tagColor="text-amber-600" 
            image="https://images.unsplash.com/photo-1584441454242-708078696803?auto=format&fit=crop&q=80&w=100" 
          />
          {/* Item Card 3 (Warning Case) */}
          <OutboundItem 
            name="925银 0.5mm 软线" 
            warning="低于预警线" 
            stock="12" 
            unit="米" 
            qty="10" 
            tag="辅料" 
            tagColor="text-on-surface-variant" 
            image="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=100" 
            warningBorder 
          />
          {/* Add More Button */}
          <button 
            onClick={() => toast.success('已打开商品选择器')}
            className="w-full py-8 border-2 border-dashed border-primary/30 rounded-lg bg-primary-container/10 text-primary font-bold flex flex-col items-center justify-center gap-2 hover:bg-primary-container/20 transition-colors group"
          >
            <PlusCircle className="text-3xl group-hover:scale-110 duration-200" size={32} />
            <span className="font-headline">继续添加出库商品</span>
          </button>
        </div>
        {/* Right Column: Form */}
        <div className="col-span-12 lg:col-span-5 space-y-6">
          <div className="bg-surface-lowest p-8 rounded-lg shadow-xl shadow-black/5 border border-outline-variant">
            <h3 className="text-xl font-headline font-extrabold text-on-surface mb-8 pb-4 border-b border-outline-variant flex items-center gap-2">
              <FileEdit className="text-primary" size={24} />
              出库详情表单
            </h3>
            <form className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">出库用途</label>
                <div className="relative">
                  <select className="w-full bg-surface-container-low border-none rounded-sm px-4 py-3 appearance-none text-sm font-medium text-on-surface focus:ring-2 focus:ring-primary/20 focus:bg-surface-lowest transition-all">
                    <option>项目领用</option>
                    <option>样板制作</option>
                    <option>报废处理</option>
                    <option>销售发货</option>
                    <option>移库调拨</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-3 pointer-events-none text-on-surface-variant" size={20} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">关联项目</label>
                <input className="w-full bg-surface-container-low border-none rounded-sm px-4 py-3 text-sm font-medium text-on-surface focus:ring-2 focus:ring-primary/20 focus:bg-surface-lowest transition-all placeholder:text-on-surface-variant/50" placeholder="输入项目名称或编号" type="text"/>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">经办人</label>
                  <input className="w-full bg-surface-container-low border-none rounded-sm px-4 py-3 text-sm font-bold text-on-surface" type="text" defaultValue="陈心怡"/>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">出库日期</label>
                  <input className="w-full bg-surface-container-low border-none rounded-sm px-4 py-3 text-sm font-medium text-on-surface" type="date" defaultValue="2023-11-20"/>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-on-surface-variant uppercase tracking-widest">备注信息</label>
                <textarea className="w-full bg-surface-container-low border-none rounded-sm px-4 py-3 text-sm font-medium text-on-surface focus:ring-2 focus:ring-primary/20 focus:bg-surface-lowest transition-all placeholder:text-on-surface-variant/50 resize-none" placeholder="添加备注描述..." rows={3}></textarea>
              </div>
            </form>
            <div className="mt-8 pt-6 border-t border-outline-variant space-y-6">
              <div className="flex items-center justify-between p-4 bg-primary-container/20 rounded-lg border border-primary/10">
                <div className="flex items-center gap-3">
                  <Activity className="text-primary" size={20} />
                  <p className="text-xs font-bold text-primary">预计总库量变动提示</p>
                </div>
                <p className="text-lg font-headline font-black text-primary">-265 单位</p>
              </div>
              <button 
                type="button"
                onClick={() => toast.success('出库单已成功提交！')}
                className="w-full py-4 bg-gradient-to-r from-primary to-primary/80 text-white font-headline font-bold rounded-full shadow-lg shadow-primary/20 hover:shadow-xl hover:translate-y-[-2px] transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Send size={20} />
                执行出库
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Floating Inventory Alert */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-bounce">
        <div className="bg-secondary text-on-secondary px-6 py-4 rounded-full shadow-2xl flex items-center gap-4 border-2 border-secondary-container">
          <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container">
            <AlertCircle size={20} />
          </div>
          <div>
            <p className="text-xs font-bold leading-tight">库存安全预警</p>
            <p className="text-[11px] opacity-80">出库后 “925银 软线” 将低于安全库存 (目前仅剩 2米)</p>
          </div>
          <button 
            onClick={() => toast.info('预警已忽略')}
            className="ml-2 p-1 hover:bg-black/10 rounded-full transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>
      {/* Background Decoration */}
      <div className="fixed -top-24 -right-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10"></div>
      <div className="fixed -bottom-24 -left-24 w-96 h-96 bg-amber-600/5 rounded-full blur-3xl -z-10"></div>
    </>
  );
}

function OutboundItem({ name, batch, warning, stock, unit, qty, tag, tagColor, image, warningBorder }: any) {
  return (
    <div className={`bg-surface-lowest p-5 rounded-lg flex items-center gap-6 shadow-sm border transition-all duration-300 ${warningBorder ? 'border-error/50 bg-error-container/5' : 'border-outline-variant hover:border-primary/30'}`}>
      <div className="w-24 h-24 rounded-lg bg-surface-container-low overflow-hidden shrink-0 relative border border-outline-variant">
        <img className="w-full h-full object-cover" src={image} alt={name} />
        <div className={`absolute bottom-1 right-1 bg-surface-lowest/90 px-1.5 py-0.5 rounded text-[10px] font-bold ${tagColor}`}>{tag}</div>
      </div>
      <div className="flex-1">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="font-headline font-bold text-lg text-on-surface">{name}</h4>
            {warning ? (
              <p className="text-xs text-error font-bold flex items-center gap-1">
                <AlertTriangle size={14} /> {warning}
              </p>
            ) : (
              <p className="text-xs text-on-surface-variant font-medium">批次: {batch}</p>
            )}
          </div>
          <button 
            onClick={() => toast.success('已移除该商品')}
            className="text-on-surface-variant hover:text-error transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-tight">当前库存</p>
            <p className="text-lg font-bold text-on-surface">{stock} <span className="text-xs font-normal">{unit}</span></p>
          </div>
          <div className="flex items-center bg-surface-container-low rounded-full p-1 gap-4 border border-outline-variant">
            <button 
              onClick={() => toast.info('数量已减少')}
              className="w-8 h-8 flex items-center justify-center bg-surface-lowest rounded-full shadow-sm text-primary hover:bg-primary hover:text-white transition-all active:scale-90 border border-outline-variant"
            >
              <Minus size={16} />
            </button>
            <span className="font-headline font-bold text-on-surface w-8 text-center text-lg">{qty}</span>
            <button 
              onClick={() => toast.info('数量已增加')}
              className="w-8 h-8 flex items-center justify-center bg-surface-lowest rounded-full shadow-sm text-primary hover:bg-primary hover:text-white transition-all active:scale-90 border border-outline-variant"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
