import React from 'react';
import {
  Search,
  Bell,
  Play,
  Pause,
  Camera,
  SwitchCamera,
  Plus
} from 'lucide-react';
import { toast } from 'sonner';

export default function Recognition() {
  return (
    <>
      <header className="sticky top-0 z-40 flex w-full items-center justify-between border-b border-zinc-100 bg-white/80 px-8 py-4 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <h2 className="font-headline text-xl font-bold tracking-tight text-primary">实时识别工作台</h2>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-on-secondary-container">
            进行中 - 2023 Q4 年度盘点
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <input
              type="text"
              placeholder="搜索物料或批次..."
              className="w-64 rounded-full bg-surface-low py-2 pl-10 pr-4 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <button 
            onClick={() => toast.info('暂无新通知')}
            className="relative rounded-full p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-primary"
          >
            <Bell size={20} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary"></span>
          </button>
          <div className="group flex cursor-pointer items-center gap-3">
            <img
              src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100"
              alt="User"
              className="h-10 w-10 rounded-full object-cover ring-2 ring-transparent transition-all group-hover:ring-primary-fixed"
            />
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-auto p-6 flex flex-col space-y-6">
        <div className="flex flex-col lg:flex-row gap-6 h-full">
          {/* Live Camera Area */}
          <div className="flex-1 flex flex-col space-y-4">
            <div className="relative bg-zinc-900 rounded-2xl overflow-hidden flex-1 shadow-lg min-h-[400px]">
              <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent z-10">
                <div className="flex items-center text-white space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
                  <span className="text-sm font-bold tracking-widest uppercase">Live Recognition Active</span>
                </div>
              </div>
              
              <div className="absolute inset-0 w-full h-full bg-[#3b4142]">
                <img 
                  alt="Craft materials" 
                  className="w-full h-full object-cover opacity-60" 
                  src="https://images.unsplash.com/photo-1586528116311-b8c04016cece?auto=format&fit=crop&q=80&w=1200"
                />
                <div className="absolute inset-0 pointer-events-none p-8">
                  <div className="absolute top-[10%] left-[30%] w-[25%] h-[25%] border-2 border-[#feb300] rounded-sm">
                    <div className="absolute -top-6 left-0 bg-[#feb300] text-black text-xs font-bold px-1.5 py-0.5 rounded-sm whitespace-nowrap">
                      羊毛毡 L42 (88.2%)
                    </div>
                  </div>
                  <div className="absolute top-[35%] left-[22%] w-[10%] h-[15%] border-2 border-[#feb300] rounded-sm">
                    <div className="absolute -top-6 left-0 bg-[#feb300] text-black text-xs font-bold px-1.5 py-0.5 rounded-sm whitespace-nowrap">
                      羊毛毡 L42 (88.2%)
                    </div>
                  </div>
                  <div className="absolute top-[20%] right-[10%] w-[35%] h-[25%] border-2 border-[#f06292] rounded-sm">
                    <div className="absolute -top-6 right-0 bg-[#f06292] text-white text-xs font-bold px-1.5 py-0.5 rounded-sm whitespace-nowrap">
                      串珠盒 红色 (98%)
                    </div>
                  </div>
                  <div className="absolute bottom-[20%] left-[40%] w-[25%] h-[30%] border-2 border-[#feb300] rounded-sm">
                    <div className="absolute -top-6 left-0 bg-[#feb300] text-black text-xs font-bold px-1.5 py-0.5 rounded-sm whitespace-nowrap">
                      剪毛器 L41 (88.2%)
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-xl flex items-center justify-between shadow-lg">
                <div className="flex space-x-3">
                  <button 
                    onClick={() => toast.success('已开始实时识别')}
                    className="flex items-center px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-md shadow-primary/30"
                  >
                    <Play size={16} className="mr-2" fill="currentColor" />
                    <span className="font-bold">开始</span>
                  </button>
                  <button 
                    onClick={() => toast.success('已暂停实时识别')}
                    className="flex items-center px-6 py-2 bg-white text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                  >
                    <Pause size={16} className="mr-2" fill="currentColor" />
                    <span className="font-bold">暂停</span>
                  </button>
                </div>
                <div className="flex space-x-3">
                  <button 
                    onClick={() => toast.success('截图已保存')}
                    className="flex items-center px-4 py-2 bg-white text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                  >
                    <Camera size={16} className="mr-2" />
                    <span className="font-bold">截图</span>
                  </button>
                  <button 
                    onClick={() => toast.success('已切换摄像头')}
                    className="flex items-center px-4 py-2 bg-white text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                  >
                    <SwitchCamera size={16} className="mr-2" />
                    <span className="font-bold">切换摄像头</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recognition Results Pool */}
          <div className="w-full lg:w-96 flex flex-col bg-white rounded-2xl shadow-sm border border-zinc-100 overflow-hidden">
            <div className="p-4 border-b border-zinc-100 bg-zinc-50/50">
              <h3 className="font-headline font-bold text-lg text-on-surface">识别结果池</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <ResultCard 
                name="奶油色粗羊毛" 
                sku="YRN-101" 
                quantity="24" 
                confidence="98.5%" 
                image="https://images.unsplash.com/photo-1584031402281-224cb4e51485?auto=format&fit=crop&q=80&w=100" 
                color="text-primary"
              />
              <ResultCard 
                name="奶油色粗羊毛" 
                sku="YRN-101" 
                quantity="24" 
                confidence="98.5%" 
                image="https://images.unsplash.com/photo-1584031402281-224cb4e51485?auto=format&fit=crop&q=80&w=100" 
                color="text-primary"
              />
              <ResultCard 
                name="2mm 红色粗扭棒" 
                sku="YRN-101" 
                quantity="150" 
                confidence="98.5%" 
                color="text-secondary"
                icon="texture"
                iconBg="bg-secondary"
              />
              <ResultCard 
                name="混色马赛克瓷砖" 
                sku="YRN-101" 
                quantity="42" 
                confidence="98.5%" 
                color="text-[#ef6b44]"
                icon="extension"
                iconBg="bg-[#ef6b44]"
              />
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-6">
          <h3 className="font-headline font-bold text-lg text-on-surface mb-6">识别时间线</h3>
          <div className="relative">
            <div className="absolute top-5 left-8 right-8 h-1 bg-zinc-100 rounded-full">
              <div className="absolute top-0 left-0 h-full bg-primary rounded-full" style={{ width: '60%' }}></div>
            </div>
            <div className="relative flex justify-between items-start">
              <TimelineItem time="14:05:23" name="奶油色粗羊毛" quantity="24" color="bg-primary" textColor="text-primary" icon="filter_vintage" />
              <TimelineItem time="14:05:30" name="扭扭棒 红色" quantity="150" color="bg-secondary" textColor="text-secondary" icon="texture" />
              <TimelineItem time="14:05:33" name="奶油色粗羊毛" quantity="24" color="bg-primary" textColor="text-primary" icon="filter_vintage" />
              <TimelineItem time="14:05:40" name="奶油色粗羊毛" quantity="50" color="bg-secondary" textColor="text-secondary" icon="texture" border="border-zinc-100" />
              <TimelineItem time="14:05:45" name="奶油色粗羊毛" quantity="24" color="bg-[#ef6b44]" textColor="text-primary" icon="extension" border="border-zinc-100" />
              <div className="flex flex-col items-center w-32 relative z-10">
                <button 
                  onClick={() => toast.success('已打开手动添加面板')}
                  className="w-10 h-10 rounded-full bg-secondary text-white flex items-center justify-center shadow-md hover:bg-secondary/90 transition-colors border-4 border-zinc-100"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function ResultCard({ name, sku, quantity, confidence, image, color, icon, iconBg }: any) {
  return (
    <div className="bg-zinc-50 rounded-xl p-3 flex items-center shadow-sm border border-zinc-100">
      <div className={`relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 ${iconBg || 'bg-zinc-200'} flex items-center justify-center`}>
        {image ? (
          <img alt={name} className="w-full h-full object-cover" src={image} />
        ) : (
          <span className="material-symbols-outlined text-white text-3xl opacity-80">{icon}</span>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[10px] text-center py-0.5 font-bold">{confidence}</div>
      </div>
      <div className="ml-3 flex-1">
        <h4 className="font-bold text-sm text-on-surface line-clamp-1">{name}</h4>
        <p className="text-xs text-zinc-500 mt-0.5">SKU: {sku}</p>
        <p className={`text-sm font-extrabold ${color} mt-1`}>x {quantity}</p>
      </div>
      <div className="ml-2 flex flex-col space-y-2">
        <button 
          onClick={() => toast.success(`已将 ${quantity} 件 ${name} 入库`)}
          className="px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-md hover:bg-primary/90 transition-colors"
        >
          一键入库
        </button>
        <button 
          onClick={() => toast.info(`正在打开 ${name} 的修正面板`)}
          className="px-3 py-1.5 bg-white text-zinc-700 border border-zinc-200 text-xs font-bold rounded-md hover:bg-zinc-50 transition-colors"
        >
          手动修正
        </button>
      </div>
    </div>
  );
}

function TimelineItem({ time, name, quantity, color, textColor, icon, border = "border-white" }: any) {
  return (
    <div className="flex flex-col items-center w-32 relative z-10">
      <div className={`w-10 h-10 rounded-full ${color} text-white flex items-center justify-center shadow-md mb-3 border-4 ${border}`}>
        <span className="material-symbols-outlined text-sm">{icon}</span>
      </div>
      <div className="text-center">
        <div className="text-xs text-zinc-500">{time} 识别到</div>
        <div className="text-sm font-bold text-on-surface mt-1">{name} <span className={textColor}>x {quantity}</span></div>
      </div>
    </div>
  );
}
