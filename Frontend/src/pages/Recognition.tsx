import React, { useState } from 'react';
import {
  Search,
  Bell,
  Play,
  Pause,
  Camera,
  SwitchCamera,
  Plus,
  X,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Flower2,
  Box,
  Puzzle
} from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';
import { motion, AnimatePresence } from 'motion/react';

export default function Recognition() {
  const [isCorrectionModalOpen, setIsCorrectionModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const handleCorrection = (item: any) => {
    setSelectedItem(item);
    setIsCorrectionModalOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex w-full items-center justify-between border-b border-outline-variant/20 bg-surface-color/80 px-8 py-4 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <h2 className="font-headline text-xl font-bold tracking-tight text-primary">实时识别工作台</h2>
          <span className="rounded-full bg-secondary-container px-3 py-1 text-xs font-bold text-on-secondary-container">
            进行中 - 2023 Q4 年度盘点
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
            <input
              type="text"
              placeholder="搜索物料或批次..."
              className="w-64 rounded-full bg-surface-container-low py-2 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/50 transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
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

              <div className="absolute bottom-4 left-4 right-4 bg-surface-lowest/90 backdrop-blur-sm p-3 rounded-xl flex items-center justify-between shadow-lg border border-outline-variant/20">
                <div className="flex space-x-3">
                  <button 
                    onClick={() => toast.success('已开始实时识别')}
                    className="flex items-center px-6 py-2 bg-primary text-on-primary rounded-lg hover:bg-primary/90 transition-colors shadow-md shadow-primary/30"
                  >
                    <Play size={16} className="mr-2" fill="currentColor" />
                    <span className="font-bold">开始</span>
                  </button>
                  <button 
                    onClick={() => toast.success('已暂停实时识别')}
                    className="flex items-center px-6 py-2 bg-surface-lowest text-on-surface border border-outline-variant/50 rounded-lg hover:bg-surface-container-low transition-colors"
                  >
                    <Pause size={16} className="mr-2" fill="currentColor" />
                    <span className="font-bold">暂停</span>
                  </button>
                </div>
                <div className="flex space-x-3">
                  <button 
                    onClick={() => toast.success('截图已保存')}
                    className="flex items-center px-4 py-2 bg-surface-lowest text-on-surface border border-outline-variant/50 rounded-lg hover:bg-surface-container-low transition-colors"
                  >
                    <Camera size={16} className="mr-2" />
                    <span className="font-bold">截图</span>
                  </button>
                  <button 
                    onClick={() => toast.success('已切换摄像头')}
                    className="flex items-center px-4 py-2 bg-surface-lowest text-on-surface border border-outline-variant/50 rounded-lg hover:bg-surface-container-low transition-colors"
                  >
                    <SwitchCamera size={16} className="mr-2" />
                    <span className="font-bold">切换摄像头</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recognition Results Pool */}
          <div className="w-full lg:w-96 flex flex-col bg-surface-lowest rounded-2xl shadow-sm border border-outline-variant/20 overflow-hidden">
            <div className="p-4 border-b border-outline-variant/20 bg-surface-container-low/50">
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
                onCorrect={() => handleCorrection({ name: "奶油色粗羊毛", sku: "YRN-101", quantity: "24", confidence: "98.5%", image: "https://images.unsplash.com/photo-1584031402281-224cb4e51485?auto=format&fit=crop&q=80&w=100" })}
              />
              <ResultCard 
                name="樱花粉牛奶棉" 
                sku="YRN-102" 
                quantity="12" 
                confidence="92.1%" 
                image="https://images.unsplash.com/photo-1584031402281-224cb4e51485?auto=format&fit=crop&q=80&w=100" 
                color="text-primary"
                onCorrect={() => handleCorrection({ name: "樱花粉牛奶棉", sku: "YRN-102", quantity: "12", confidence: "92.1%", image: "https://images.unsplash.com/photo-1584031402281-224cb4e51485?auto=format&fit=crop&q=80&w=100" })}
              />
              <ResultCard 
                name="2mm 红色粗扭棒" 
                sku="STM-201" 
                quantity="150" 
                confidence="88.5%" 
                color="text-secondary"
                icon={<Box size={24} />}
                iconBg="bg-secondary-container"
                onCorrect={() => handleCorrection({ name: "2mm 红色粗扭棒", sku: "STM-201", quantity: "150", confidence: "88.5%", icon: <Box size={32} />, iconBg: "bg-secondary-container" })}
              />
              <ResultCard 
                name="混色马赛克瓷砖" 
                sku="MOS-305" 
                quantity="42" 
                confidence="76.2%" 
                color="text-tertiary"
                icon={<Puzzle size={24} />}
                iconBg="bg-tertiary-container"
                onCorrect={() => handleCorrection({ name: "混色马赛克瓷砖", sku: "MOS-305", quantity: "42", confidence: "76.2%", icon: <Puzzle size={32} />, iconBg: "bg-tertiary-container" })}
              />
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-surface-lowest rounded-2xl shadow-sm border border-outline-variant/20 p-6">
          <h3 className="font-headline font-bold text-lg text-on-surface mb-6">识别时间线</h3>
          <div className="relative">
            <div className="absolute top-5 left-8 right-8 h-1 bg-surface-container rounded-full">
              <div className="absolute top-0 left-0 h-full bg-primary rounded-full" style={{ width: '60%' }}></div>
            </div>
            <div className="relative flex justify-between items-start">
              <TimelineItem time="14:05:23" name="奶油色粗羊毛" quantity="24" color="bg-primary" textColor="text-primary" icon={<Flower2 size={16} />} border="border-surface-lowest" />
              <TimelineItem time="14:05:30" name="扭扭棒 红色" quantity="150" color="bg-secondary" textColor="text-secondary" icon={<Box size={16} />} border="border-surface-lowest" />
              <TimelineItem time="14:05:33" name="樱花粉牛奶棉" quantity="12" color="bg-primary" textColor="text-primary" icon={<Flower2 size={16} />} border="border-surface-lowest" />
              <TimelineItem time="14:05:40" name="奶油色粗羊毛" quantity="50" color="bg-secondary" textColor="text-secondary" icon={<Box size={16} />} border="border-surface-container" />
              <TimelineItem time="14:05:45" name="混色马赛克瓷砖" quantity="42" color="bg-tertiary" textColor="text-tertiary" icon={<Puzzle size={16} />} border="border-surface-container" />
              <div className="flex flex-col items-center w-32 relative z-10">
                <button 
                  onClick={() => toast.success('已打开手动添加面板')}
                  className="w-10 h-10 rounded-full bg-secondary text-on-secondary-container flex items-center justify-center shadow-md hover:bg-secondary/90 transition-colors border-4 border-surface-container"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ManualCorrectionModal 
        isOpen={isCorrectionModalOpen} 
        onClose={() => setIsCorrectionModalOpen(false)} 
        item={selectedItem}
      />
    </>
  );
}

function ResultCard({ name, sku, quantity, confidence, image, color, icon, iconBg, onCorrect }: any) {
  return (
    <div className="bg-surface-container-lowest rounded-xl p-3 flex items-center shadow-sm border border-outline-variant/20">
      <div className={`relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 ${iconBg || 'bg-surface-container'} flex items-center justify-center`}>
        {image ? (
          <img alt={name} className="w-full h-full object-cover" src={image} />
        ) : (
          <div className="text-on-secondary-container opacity-80">{icon}</div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[10px] text-center py-0.5 font-bold">{confidence}</div>
      </div>
      <div className="ml-3 flex-1">
        <h4 className="font-bold text-sm text-on-surface line-clamp-1">{name}</h4>
        <p className="text-xs text-on-surface-variant mt-0.5">SKU: {sku}</p>
        <p className={`text-sm font-extrabold ${color} mt-1`}>x {quantity}</p>
      </div>
      <div className="ml-2 flex flex-col space-y-2">
        <button 
          onClick={() => toast.success(`已将 ${quantity} 件 ${name} 入库`)}
          className="px-3 py-1.5 bg-primary text-on-primary text-xs font-bold rounded-md hover:bg-primary/90 transition-colors"
        >
          一键入库
        </button>
        <button 
          onClick={onCorrect}
          className="px-3 py-1.5 bg-surface-lowest text-on-surface border border-outline-variant/50 text-xs font-bold rounded-md hover:bg-surface-container-low transition-colors"
        >
          手动修正
        </button>
      </div>
    </div>
  );
}

function TimelineItem({ time, name, quantity, color, textColor, icon, border = "border-surface-lowest" }: any) {
  return (
    <div className="flex flex-col items-center w-32 relative z-10">
      <div className={`w-10 h-10 rounded-full ${color} text-white flex items-center justify-center shadow-md mb-3 border-4 ${border}`}>
        {icon}
      </div>
      <div className="text-center">
        <div className="text-xs text-on-surface-variant">{time} 识别到</div>
        <div className="text-sm font-bold text-on-surface mt-1">{name} <span className={textColor}>x {quantity}</span></div>
      </div>
    </div>
  );
}

function ManualCorrectionModal({ isOpen, onClose, item }: { isOpen: boolean; onClose: () => void; item: any }) {
  if (!item) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
          />
          <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full max-w-md bg-surface dark:bg-surface-container-low rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden pointer-events-auto border border-outline-variant/30 relative"
            >
              {/* Subtle glow effect behind modal */}
              <div className="absolute -inset-1 bg-gradient-to-r from-secondary/20 via-tertiary/20 to-primary/20 blur-xl opacity-50 z-[-1]"></div>

              {/* Header */}
              <div className="relative px-6 py-6 border-b border-outline-variant/20 flex items-center justify-between bg-gradient-to-r from-zinc-50 to-white dark:from-zinc-800/50 dark:to-zinc-900">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-secondary to-secondary-container flex items-center justify-center text-on-secondary shadow-lg shadow-secondary/20">
                    <RefreshCw size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-on-surface font-headline tracking-tight">手动修正识别结果</h2>
                    <p className="text-xs text-on-surface-variant mt-1">AI 识别置信度: <span className="text-tertiary font-bold">{item.confidence}</span></p>
                  </div>
                </div>
                <button 
                  onClick={onClose}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-all active:scale-95"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Original Image/Icon */}
                <div className="flex justify-center">
                  <div className={`relative w-32 h-32 rounded-xl overflow-hidden shadow-md border-2 border-outline-variant/30 ${item.iconBg || 'bg-surface-container'} flex items-center justify-center`}>
                    {item.image ? (
                      <img alt={item.name} className="w-full h-full object-cover" src={item.image} />
                    ) : (
                      <div className="text-on-secondary-container opacity-80">{item.icon}</div>
                    )}
                    <div className="absolute top-2 right-2 bg-black/60 text-white text-[10px] px-2 py-1 rounded-full font-bold flex items-center gap-1">
                      <AlertCircle size={12} />
                      需确认
                    </div>
                  </div>
                </div>

                <form className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">
                      物料名称
                    </label>
                    <input 
                      type="text" 
                      defaultValue={item.name}
                      className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">
                        SKU 编码
                      </label>
                      <input 
                        type="text" 
                        defaultValue={item.sku}
                        className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm font-mono text-on-surface"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">
                        识别数量
                      </label>
                      <input 
                        type="number" 
                        defaultValue={item.quantity}
                        className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface font-bold"
                      />
                    </div>
                  </div>

                  <div className="bg-tertiary-container/20 rounded-lg p-4 border border-tertiary-container/30">
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      <span className="font-bold text-tertiary">提示：</span> 修正后的数据将用于优化 AI 识别模型。请确保输入的信息准确无误。
                    </p>
                  </div>
                </form>
              </div>

              {/* Footer */}
              <div className="px-6 py-5 border-t border-outline-variant/20 bg-surface-container-lowest dark:bg-surface-container flex justify-end gap-3">
                <button 
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-full font-bold text-sm text-on-surface-variant hover:bg-surface-container transition-colors"
                >
                  取消
                </button>
                <button 
                  onClick={() => {
                    toast.success('修正已提交，感谢您的反馈！');
                    onClose();
                  }}
                  className="px-6 py-2.5 bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-full font-bold text-sm shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
                >
                  <CheckCircle2 size={16} />
                  确认修正
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
