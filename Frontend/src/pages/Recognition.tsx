import React, { useState } from 'react';
import {
  AlertCircle,
  Bell,
  Camera,
  CheckCircle2,
  Pause,
  Play,
  Plus,
  Puzzle,
  RefreshCw,
  Search,
  SwitchCamera,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';
import { materialImage } from '../lib/materialImage';
import { useData } from '../lib/DataContext';
import { api } from '../lib/api';
import { motion, AnimatePresence } from 'motion/react';

interface DetectionBox {
  name: string;
  confidence: string;
  top: string;
  width: string;
  height: string;
  color: string;
  labelTextClass: string;
  left?: string;
  right?: string;
  align?: 'left' | 'right';
}

interface RecognitionItem {
  name: string;
  sku: string;
  quantity: string;
  confidence: string;
  color: string;
}

export default function Recognition() {
  const { materials, refreshData } = useData();
  const [isCorrectionModalOpen, setIsCorrectionModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const handleQuickInbound = async (item: RecognitionItem) => {
    try {
      const mat = materials.find(m => m.name === item.name);
      if (!mat) {
        toast.error('未找到对应物料: ' + item.name);
        return;
      }
      await api.post('/inbound', {
        batch_code: 'AUTO-'+Date.now(),
        supplier: 'System',
        operator: 'admin',
        note: '实时识别一键入库',
        items: [{ material_id: mat.id, quantity: Number(item.quantity) }]
      });
      await refreshData();
      toast.success(`已将 ${item.quantity} 件 ${item.name} 入库`);
    } catch(e: any) {
      toast.error('入库失败: ' + e.message);
    }
  };

  const detectionBoxes: DetectionBox[] = [
    {
      name: '拼豆豆子',
      confidence: '98.6%',
      top: '12%',
      left: '16%',
      width: '26%',
      height: '30%',
      color: '#f06292',
      labelTextClass: 'text-white',
      align: 'left'
    },
    {
      name: '拼豆豆子',
      confidence: '97.9%',
      top: '22%',
      right: '14%',
      width: '24%',
      height: '28%',
      color: '#ab2c5d',
      labelTextClass: 'text-white',
      align: 'right'
    },
    {
      name: '拼豆豆子',
      confidence: '96.8%',
      top: '50%',
      left: '26%',
      width: '30%',
      height: '32%',
      color: '#ef6b44',
      labelTextClass: 'text-white',
      align: 'left'
    }
  ];

  const [recognitionPool, setRecognitionPool] = useState<RecognitionItem[]>([
    { name: '拼豆豆子', sku: 'BEAD-004', quantity: '684', confidence: '98.6%', color: 'text-tertiary' }
  ]);

  const timelineItems = [
    { time: '14:05:18', name: '拼豆豆子', quantity: '124', color: 'bg-tertiary', textColor: 'text-tertiary', icon: <Puzzle size={16} /> },
    { time: '14:05:24', name: '拼豆豆子', quantity: '176', color: 'bg-tertiary', textColor: 'text-tertiary', icon: <Puzzle size={16} /> },
    { time: '14:05:31', name: '拼豆豆子', quantity: '202', color: 'bg-tertiary', textColor: 'text-tertiary', icon: <Puzzle size={16} /> },
    { time: '14:05:37', name: '拼豆豆子', quantity: '182', color: 'bg-tertiary', textColor: 'text-tertiary', icon: <Puzzle size={16} /> }
  ];

  const handleCorrection = (item: RecognitionItem) => {
    setSelectedItem({ ...item, image: materialImage(item.name) });
    setIsCorrectionModalOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex w-full items-center justify-between border-b border-outline-variant/20 bg-surface-color/80 px-8 py-4 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <h2 className="font-headline text-xl font-bold tracking-tight text-primary">实时识别工作台</h2>
          <span className="rounded-full bg-secondary-container px-3 py-1 text-xs font-bold text-on-secondary-container">运行中 - 拼豆工序识别</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
            <input
              type="text"
              placeholder="搜索拼豆物料或批次"
              className="w-64 rounded-full bg-surface-container-low py-2 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/50 transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={openNotifications}
              className="cursor-pointer rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-container-low"
            >
              <Bell size={20} />
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col space-y-6 overflow-auto p-6">
        <div className="flex h-full flex-col gap-6 lg:flex-row">
          <div className="flex flex-1 flex-col space-y-4">
            <div className="relative min-h-[400px] flex-1 overflow-hidden rounded-2xl bg-zinc-900 shadow-lg">
              <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent p-4">
                <div className="flex items-center space-x-2 text-white">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500" />
                  <span className="text-sm font-bold uppercase tracking-widest">Live Recognition Active</span>
                </div>
              </div>

              <div className="absolute inset-0 h-full w-full bg-[#3b4142]">
                <img alt="Craft materials" className="h-full w-full object-cover opacity-60" src={materialImage('拼豆豆子')} />
                <div className="pointer-events-none absolute inset-0 p-8">
                  {detectionBoxes.map((box) => (
                    <div
                      key={box.name}
                      className="absolute rounded-sm border-2"
                      style={{
                        top: box.top,
                        left: box.left,
                        right: box.right,
                        width: box.width,
                        height: box.height,
                        borderColor: box.color
                      }}
                    >
                      <div
                        className={`absolute -top-6 rounded-sm px-1.5 py-0.5 text-xs font-bold whitespace-nowrap ${box.labelTextClass} ${
                          box.align === 'right' ? 'right-0' : 'left-0'
                        }`}
                        style={{ backgroundColor: box.color }}
                      >
                        {`${box.name} (${box.confidence})`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-outline-variant/20 bg-surface-lowest/90 p-3 shadow-lg backdrop-blur-sm">
                <div className="flex space-x-3">
                  <button
                    onClick={() => toast.success('已开始实时识别')}
                    className="flex items-center rounded-lg bg-primary px-6 py-2 text-on-primary shadow-md shadow-primary/30 transition-colors hover:bg-primary/90"
                  >
                    <Play size={16} className="mr-2" fill="currentColor" />
                    <span className="font-bold">开始</span>
                  </button>
                  <button
                    onClick={() => toast.success('已暂停实时识别')}
                    className="flex items-center rounded-lg border border-outline-variant/50 bg-surface-lowest px-6 py-2 text-on-surface transition-colors hover:bg-surface-container-low"
                  >
                    <Pause size={16} className="mr-2" fill="currentColor" />
                    <span className="font-bold">暂停</span>
                  </button>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => toast.success('截图已保存')}
                    className="flex items-center rounded-lg border border-outline-variant/50 bg-surface-lowest px-4 py-2 text-on-surface transition-colors hover:bg-surface-container-low"
                  >
                    <Camera size={16} className="mr-2" />
                    <span className="font-bold">截图</span>
                  </button>
                  <button
                    onClick={() => toast.success('已切换摄像头')}
                    className="flex items-center rounded-lg border border-outline-variant/50 bg-surface-lowest px-4 py-2 text-on-surface transition-colors hover:bg-surface-container-low"
                  >
                    <SwitchCamera size={16} className="mr-2" />
                    <span className="font-bold">切换摄像头</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-lowest shadow-sm lg:w-96">
            <div className="border-b border-outline-variant/20 bg-surface-container-low/50 p-4">
              <h3 className="font-headline text-lg font-bold text-on-surface">识别结果池</h3>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {recognitionPool.map((item) => (
                <ResultCard
                  key={item.sku}
                  name={item.name}
                  sku={item.sku}
                  quantity={item.quantity}
                  confidence={item.confidence}
                  image={materialImage(item.name)}
                  color={item.color}
                  onCorrect={() => handleCorrection(item)}
                  onInbound={() => handleQuickInbound(item)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-outline-variant/20 bg-surface-lowest p-6 shadow-sm">
          <h3 className="mb-6 font-headline text-lg font-bold text-on-surface">识别时间线</h3>
          <div className="relative">
            <div className="absolute left-8 right-8 top-5 h-1 rounded-full bg-surface-container">
              <div className="absolute left-0 top-0 h-full w-[60%] rounded-full bg-primary" />
            </div>
            <div className="relative flex items-start justify-between">
              {timelineItems.map((item, index) => (
                <TimelineItem
                  key={`${item.name}-${item.time}`}
                  time={item.time}
                  name={item.name}
                  quantity={item.quantity}
                  color={item.color}
                  textColor={item.textColor}
                  icon={item.icon}
                  border={index < 2 ? 'border-surface-lowest' : 'border-surface-container'}
                />
              ))}
              <div className="relative z-10 flex w-32 flex-col items-center">
                <button
                  onClick={() => toast.success('已打开手动添加面板')}
                  className="flex h-10 w-10 items-center justify-center rounded-full border-4 border-surface-container bg-secondary text-on-secondary-container shadow-md transition-colors hover:bg-secondary/90"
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
        onSave={(updatedItem: any) => {
          setRecognitionPool(prev => prev.map(p => p.sku === updatedItem.sku ? { ...p, ...updatedItem } : p));
        }}
      />
    </>
  );
}

function ResultCard({ name, sku, quantity, confidence, image, color, icon, iconBg, onCorrect, onInbound }: any) {
  return (
    <div className="flex items-center rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-3 shadow-sm">
      <div className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg ${iconBg || 'bg-surface-container'} flex items-center justify-center`}>
        {image ? <img alt={name} className="h-full w-full object-cover" src={image} /> : <div className="text-on-secondary-container opacity-80">{icon}</div>}
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 py-0.5 text-center text-[10px] font-bold text-white">{confidence}</div>
      </div>
      <div className="ml-3 flex-1">
        <h4 className="line-clamp-1 text-sm font-bold text-on-surface">{name}</h4>
        <p className="mt-0.5 text-xs text-on-surface-variant">SKU: {sku}</p>
        <p className={`mt-1 text-sm font-extrabold ${color}`}>x {quantity}</p>
      </div>
      <div className="ml-2 flex flex-col space-y-2">
        <button
          onClick={onInbound}
          className="rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-on-primary transition-colors hover:bg-primary/90"
        >
          一键入库
        </button>
        <button
          onClick={onCorrect}
          className="rounded-md border border-outline-variant/50 bg-surface-lowest px-3 py-1.5 text-xs font-bold text-on-surface transition-colors hover:bg-surface-container-low"
        >
          手动修正
        </button>
      </div>
    </div>
  );
}

function TimelineItem({ time, name, quantity, color, textColor, icon, border = 'border-surface-lowest' }: any) {
  return (
    <div className="relative z-10 flex w-32 flex-col items-center">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-full border-4 ${border} ${color} text-white shadow-md`}>{icon}</div>
      <div className="text-center">
        <div className="text-xs text-on-surface-variant">{time} 识别到</div>
        <div className="mt-1 text-sm font-bold text-on-surface">
          {name} <span className={textColor}>x {quantity}</span>
        </div>
      </div>
    </div>
  );
}

function ManualCorrectionModal({ isOpen, onClose, item, onSave }: { isOpen: boolean; onClose: () => void; item: any; onSave: (item: any) => void; }) {
  if (!item) return null;
  const [formData, setFormData] = useState({ name: item.name, sku: item.sku, quantity: item.quantity });
  // synchronize formData when item changes
  React.useEffect(() => {
    if (item) setFormData({ name: item.name, sku: item.sku, quantity: item.quantity });
  }, [item]);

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
          <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-outline-variant/30 bg-surface shadow-2xl dark:bg-surface-container-low pointer-events-auto"
            >
              <div className="absolute -inset-1 z-[-1] bg-gradient-to-r from-secondary/20 via-tertiary/20 to-primary/20 opacity-50 blur-xl" />

              <div className="relative flex items-center justify-between border-b border-outline-variant/20 bg-gradient-to-r from-zinc-50 to-white px-6 py-6 dark:from-zinc-800/50 dark:to-zinc-900">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-secondary to-secondary-container text-on-secondary shadow-lg shadow-secondary/20">
                    <RefreshCw size={24} />
                  </div>
                  <div>
                    <h2 className="font-headline text-xl font-extrabold tracking-tight text-on-surface">手动修正识别结果</h2>
                    <p className="mt-1 text-xs text-on-surface-variant">
                      AI 识别置信度: <span className="font-bold text-tertiary">{item.confidence}</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-all hover:bg-surface-container hover:text-on-surface active:scale-95"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto p-6">
                <div className="flex justify-center">
                  <div className={`relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-xl border-2 border-outline-variant/30 shadow-md ${item.iconBg || 'bg-surface-container'}`}>
                    {item.image ? <img alt={item.name} className="h-full w-full object-cover" src={item.image} /> : <div className="text-on-secondary-container opacity-80">{item.icon}</div>}
                    <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[10px] font-bold text-white">
                      <AlertCircle size={12} />
                      需确认
                    </div>
                  </div>
                </div>

                <form className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">物料名称</label>
                    <input
                      type="text"
                        defaultValue={item.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className="w-full rounded-lg border-none bg-surface-container-low px-4 py-3 text-sm font-bold text-on-surface transition-all focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">SKU 编码</label>
                        <input
                          type="text"
                          defaultValue={item.sku}
                          onChange={e => setFormData({...formData, sku: e.target.value})}
                          className="w-full rounded-lg border-none bg-surface-container-low px-4 py-3 font-mono text-sm text-on-surface transition-all focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">识别数量</label>
                        <input
                          type="number"
                          defaultValue={item.quantity}
                          onChange={e => setFormData({...formData, quantity: e.target.value})}
                          className="w-full rounded-lg border-none bg-surface-container-low px-4 py-3 text-sm font-bold text-on-surface transition-all focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>

                    <div className="rounded-lg border border-tertiary-container/30 bg-tertiary-container/20 p-4">
                      <p className="text-xs leading-relaxed text-on-surface-variant">
                        <span className="font-bold text-tertiary">提示：</span>修正后的数据将用于优化 AI 识别模型，请确保输入信息准确。
                      </p>
                    </div>
                  </form>
                </div>

                <div className="flex justify-end gap-3 border-t border-outline-variant/20 bg-surface-container-lowest px-6 py-5 dark:bg-surface-container">
                  <button onClick={onClose} className="rounded-full px-5 py-2.5 text-sm font-bold text-on-surface-variant transition-colors hover:bg-surface-container">
                    取消
                  </button>
                  <button
                    onClick={() => {
                      onSave({ ...item, ...formData });
                      toast.success('修正已提交，感谢你的反馈');
                      onClose();
                    }}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-container px-6 py-2.5 text-sm font-bold text-on-primary shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] hover:shadow-primary/40 active:scale-95"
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
