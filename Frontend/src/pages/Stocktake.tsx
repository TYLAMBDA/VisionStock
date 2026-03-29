import React from 'react';
import {
  Scan,
  ClipboardList,
  Pause,
  Shapes,
  GripHorizontal,
  Palette,
  CloudUpload,
  Download,
  Search,
  Bell
} from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';

export default function Stocktake() {
  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-40 flex w-full items-center justify-between border-b border-outline-variant/50 bg-surface-lowest/80 px-8 py-4 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <h2 className="font-headline text-xl font-bold tracking-tight text-primary">盘点工作台</h2>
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
              className="w-64 rounded-full bg-surface-container-low py-2 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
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

      <div className="p-8 space-y-6">
        {/* Top Row: Overview & Live Recognition */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          
          {/* Task Overview */}
          <div className="flex flex-col justify-between rounded-2xl bg-surface-lowest p-6 shadow-sm border border-outline-variant lg:col-span-4">
            <div>
              <div className="mb-6 flex items-start justify-between">
                <h3 className="font-headline text-lg font-bold text-on-surface">任务概览</h3>
                <ClipboardList className="text-primary" size={24} />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">负责人</span>
                  <span className="font-semibold text-on-surface">张立功 (工号: 8829)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">开始时间</span>
                  <span className="font-semibold text-on-surface">2023-10-24 09:00</span>
                </div>
                <div className="pt-4">
                  <div className="mb-2 flex justify-between text-xs font-bold">
                    <span className="text-primary">已盘比例 68%</span>
                    <span className="text-on-surface-variant">目标: 100%</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-primary-container/30">
                    <div className="h-full rounded-full bg-primary" style={{ width: '68%' }}></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-8">
              <button 
                onClick={() => toast.success('任务已暂停')}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-secondary-container py-3 text-sm font-bold text-on-secondary-container transition-opacity hover:opacity-90 active:scale-95"
              >
                <Pause size={16} fill="currentColor" /> 暂停任务
              </button>
            </div>
          </div>

          {/* Live Recognition Area */}
          <div className="group relative overflow-hidden rounded-2xl bg-surface-lowest shadow-sm border border-outline-variant lg:col-span-8">
            <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/60 to-transparent"></div>
            
            {/* Status Badge */}
            <div className="absolute left-4 top-4 z-20 flex items-center gap-2">
              <div className="h-3 w-3 animate-pulse rounded-full bg-rose-500"></div>
              <span className="text-xs font-bold tracking-widest text-white uppercase">Live Recognition Active</span>
            </div>

            {/* Camera Feed */}
            <div className="relative flex h-64 w-full items-center justify-center overflow-hidden bg-zinc-900">
              <img 
                src="https://images.unsplash.com/photo-1586528116311-b8c04016cece?auto=format&fit=crop&q=80&w=1200" 
                alt="Warehouse Inventory" 
                className="absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-700 group-hover:scale-105"
              />
              
              {/* Bounding Boxes */}
              <BoundingBox top="15%" left="25%" width="25%" height="45%" label="羊毛卷 L42 (82%)" color="#feb300" />
              <BoundingBox top="45%" left="55%" width="30%" height="35%" label="扭扭棒 红色 (96%)" color="#f06292" />
              
              <div className="z-20 text-center">
                <Scan className="mb-2 text-white opacity-50" size={48} />
              </div>
            </div>

            {/* Recognized Items Overlay */}
            <div className="relative z-20 -mt-12 rounded-t-2xl bg-surface-lowest/90 p-6 backdrop-blur-md border-t border-outline-variant">
              <h3 className="mb-4 font-headline text-lg font-bold text-on-surface">当前识别物料 (3)</h3>
              <div className="flex gap-4 overflow-x-auto pb-2">
                
                <div className="flex w-48 shrink-0 items-center gap-3 rounded-xl bg-surface-container-low p-3 border border-outline-variant">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-white">
                    <Shapes size={24} />
                  </div>
                  <div>
                    <p className="truncate text-xs font-bold text-on-surface">奶油色粗羊毛</p>
                    <p className="text-lg font-extrabold text-primary">x 24</p>
                  </div>
                </div>

                <div className="flex w-48 shrink-0 items-center gap-3 rounded-xl border-2 border-secondary bg-surface-container-low p-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary text-on-secondary-container">
                    <GripHorizontal size={24} />
                  </div>
                  <div>
                    <p className="truncate text-xs font-bold text-on-surface">2mm 红色扭扭棒</p>
                    <p className="text-lg font-extrabold text-secondary">x 150</p>
                  </div>
                </div>

                <div className="flex w-48 shrink-0 items-center gap-3 rounded-xl bg-surface-container-low p-3 border border-outline-variant">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-tertiary text-white">
                    <Palette size={24} />
                  </div>
                  <div>
                    <p className="truncate text-xs font-bold text-on-surface">混色马赛克瓷砖</p>
                    <p className="text-lg font-extrabold text-tertiary">x 42</p>
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>

        {/* Bottom Row: List & Analysis */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          
          {/* Inventory Comparison List */}
          <div className="rounded-2xl bg-surface-lowest p-6 shadow-sm border border-outline-variant lg:col-span-8">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-headline text-lg font-bold text-on-surface">库存对比清单</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => toast.success('已显示全部数据')}
                  className="rounded-full bg-surface-container-low px-4 py-1.5 text-xs font-bold text-on-surface-variant transition-colors hover:bg-surface-container-high"
                >
                  显示全部
                </button>
                <button 
                  onClick={() => toast.success('已过滤：仅看差异')}
                  className="rounded-full bg-rose-500/10 px-4 py-1.5 text-xs font-bold text-rose-500 transition-colors hover:bg-rose-500/20"
                >
                  仅看差异
                </button>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-outline-variant text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    <th className="pb-4">物料名称</th>
                    <th className="pb-4">批次号</th>
                    <th className="pb-4">系统点数</th>
                    <th className="pb-4">实际点数</th>
                    <th className="pb-4">状态</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  <TableRow name="莫兰迪色系毛线 (烟粉)" batch="20231020-01" sysCount="500g" actualCount="480g" status="loss" statusText="盘亏 -20g" />
                  <TableRow name="进口手工剪刀 (银色)" batch="HW-992-K" sysCount="12 把" actualCount="15 把" status="surplus" statusText="盘盈 +3 把" />
                  <TableRow name="天然棉麻织带 20mm" batch="COT-LIN-11" sysCount="10 卷" actualCount="10 卷" status="normal" statusText="正常" />
                  <TableRow name="透明热熔胶棒 7mm" batch="GLUE-B-07" sysCount="200 根" actualCount="188 根" status="loss" statusText="盘亏 -12 根" borderBottom={false} />
                </tbody>
              </table>
            </div>
          </div>

          {/* Analysis & Actions */}
          <div className="flex flex-col gap-6 lg:col-span-4">
            
            {/* Root Cause Analysis */}
            <div className="rounded-2xl border-l-4 border-primary bg-surface-lowest p-6 shadow-sm border-y border-r border-outline-variant">
              <h3 className="mb-6 font-headline text-lg font-bold text-on-surface">差异根因分析</h3>
              <div className="space-y-5">
                <ProgressRow label="未记录的出库 (42%)" color="bg-primary" percentage="42%" />
                <ProgressRow label="识别系统误差 (28%)" color="bg-secondary" percentage="28%" />
                <ProgressRow label="损耗与损坏 (15%)" color="bg-tertiary" percentage="15%" />
              </div>
              <div className="mt-6 rounded-xl border border-tertiary-container/30 bg-tertiary-container/10 p-4">
                <p className="text-xs font-medium leading-relaxed italic text-on-tertiary-container">
                  "发现 '烟粉色毛线' 持续出现盘亏，建议检查裁切台最近的物料领用记录。"
                </p>
              </div>
            </div>

            {/* Action Hub */}
            <div className="flex flex-col gap-3 rounded-2xl bg-primary p-6 shadow-lg shadow-primary/20">
              <h4 className="mb-2 text-sm font-bold uppercase tracking-tighter text-white/80">完成本次盘点?</h4>
              <button 
                onClick={() => toast.success('盘点结果已提交')}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-4 font-extrabold text-primary transition-all hover:bg-surface-container-lowest active:scale-95"
              >
                <CloudUpload size={20} fill="currentColor" /> 提交盘点结果
              </button>
              <button 
                onClick={() => toast.success('报告导出任务已加入队列')}
                className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-white/30 py-4 font-bold text-white transition-all hover:bg-white/10 active:scale-95"
              >
                <Download size={20} /> 导出 PDF/Excel 报告
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

// --- Subcomponents ---
function BoundingBox({ top, left, width, height, label, color }: { top: string; left: string; width: string; height: string; label: string; color: string }) {
  return (
    <div 
      className="absolute rounded-xl border-2 shadow-sm transition-all duration-300 hover:bg-white/10"
      style={{ top, left, width, height, borderColor: color, boxShadow: `0 0 15px ${color}40` }}
    >
      <div 
        className="absolute -bottom-6 right-0 rounded-sm px-2 py-0.5 text-[10px] font-bold text-white shadow-sm backdrop-blur-md"
        style={{ backgroundColor: color }}
      >
        {label}
      </div>
    </div>
  );
}

function TableRow({ name, batch, sysCount, actualCount, status, statusText, borderBottom = true }: { name: string; batch: string; sysCount: string; actualCount: string; status: 'loss' | 'surplus' | 'normal'; statusText: string; borderBottom?: boolean }) {
  const getStatusStyle = () => {
    switch(status) {
      case 'loss': return 'bg-tertiary text-white';
      case 'surplus': return 'bg-secondary text-on-secondary-container';
      case 'normal': return 'bg-emerald-500/20 text-emerald-500';
    }
  };

  return (
    <tr className={`group transition-colors hover:bg-surface-container-lowest ${borderBottom ? 'border-b border-outline-variant' : ''}`}>
      <td className="py-4 font-bold text-on-surface">{name}</td>
      <td className="py-4 text-on-surface-variant">{batch}</td>
      <td className="py-4 text-on-surface">{sysCount}</td>
      <td className="py-4 font-semibold text-on-surface">{actualCount}</td>
      <td className="py-4">
        <span className={`rounded-full px-3 py-1 text-[10px] font-bold ${getStatusStyle()}`}>
          {statusText}
        </span>
      </td>
    </tr>
  );
}

function ProgressRow({ label, color, percentage }: { label: string; color: string; percentage: string }) {
  return (
    <div className="relative pl-6">
      <div className={`absolute left-0 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full ${color}`}></div>
      <p className="text-xs font-bold text-on-surface">{label}</p>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-container-low">
        <div className={`h-full ${color}`} style={{ width: percentage }}></div>
      </div>
    </div>
  );
}
