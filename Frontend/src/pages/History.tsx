import React from 'react';
import { Search, Filter, Download, Calendar, ArrowRight, CheckCircle2, XCircle, AlertCircle, Eye, MoreVertical, Bell } from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';

export default function History() {
  return (
    <>
      <header className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-on-surface tracking-tight mb-1 font-headline">识别记录</h2>
          <p className="text-on-surface-variant font-medium text-sm">查看和管理所有 AI 识别的历史数据</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/70" size={20} />
            <input className="w-64 pl-12 pr-6 py-3 bg-surface-container-low border-none rounded-sm focus:ring-0 focus:border-primary transition-all text-sm font-body text-on-surface placeholder:text-on-surface-variant/50" placeholder="搜索批次号、商品名称..." type="text"/>
            <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-primary group-focus-within:w-full transition-all duration-300"></div>
          </div>
          <button 
            onClick={() => toast.info('筛选功能正在开发中')}
            className="flex items-center gap-2 bg-surface-lowest border border-outline-variant/20 text-on-surface-variant px-6 py-3 rounded-full font-bold hover:bg-surface-container transition-colors"
          >
            <Filter size={18} /> 筛选
          </button>
          <button 
            onClick={() => toast.success('识别记录已开始导出')}
            className="flex items-center gap-2 bg-surface-lowest border border-outline-variant/20 text-on-surface-variant px-6 py-3 rounded-full font-bold hover:bg-surface-container transition-colors"
          >
            <Download size={18} /> 导出
          </button>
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

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-surface-lowest rounded-lg p-6 shadow-sm border border-outline-variant/20">
          <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">今日识别总数</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-headline font-extrabold text-on-surface">1,284</span>
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-1">+12%</span>
          </div>
        </div>
        <div className="bg-surface-lowest rounded-lg p-6 shadow-sm border border-outline-variant/20">
          <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">识别成功率</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-headline font-extrabold text-on-surface">98.5%</span>
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-1">+0.2%</span>
          </div>
        </div>
        <div className="bg-surface-lowest rounded-lg p-6 shadow-sm border border-outline-variant/20">
          <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">人工修正次数</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-headline font-extrabold text-on-surface">18</span>
            <span className="text-sm font-medium text-red-600 dark:text-red-400 mb-1">-5%</span>
          </div>
        </div>
        <div className="bg-surface-lowest rounded-lg p-6 shadow-sm border border-outline-variant/20">
          <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">平均识别耗时</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-headline font-extrabold text-on-surface">0.8s</span>
            <span className="text-sm font-medium text-on-surface-variant/70 mb-1">/ 件</span>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-surface-lowest rounded-lg shadow-sm border border-outline-variant/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-lowest border-b border-outline-variant/20">
                <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">识别时间</th>
                <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">抓拍图像</th>
                <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">识别结果</th>
                <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">置信度</th>
                <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">状态</th>
                <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">操作人</th>
                <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              <HistoryRow 
                time="2023-10-24 14:32:01" 
                image="https://images.unsplash.com/photo-1584031402281-224cb4e51485?auto=format&fit=crop&q=80&w=100" 
                name="樱花粉牛奶棉" 
                sku="SN-2024001" 
                confidence="99.8%" 
                status="success" 
                operator="自动" 
              />
              <HistoryRow 
                time="2023-10-24 14:30:45" 
                image="https://images.unsplash.com/photo-1584441454242-708078696803?auto=format&fit=crop&q=80&w=100" 
                name="马卡龙绿拼豆" 
                sku="SN-2024042" 
                confidence="98.5%" 
                status="success" 
                operator="自动" 
              />
              <HistoryRow 
                time="2023-10-24 14:28:12" 
                image="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" 
                name="暖阳橙扭扭棒" 
                sku="SN-2023189" 
                confidence="85.2%" 
                status="warning" 
                operator="自动" 
              />
              <HistoryRow 
                time="2023-10-24 14:25:33" 
                image="https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=100" 
                name="未知物品" 
                sku="-" 
                confidence="45.0%" 
                status="error" 
                operator="人工介入" 
              />
              <HistoryRow 
                time="2023-10-24 14:20:10" 
                image="https://images.unsplash.com/photo-1605281317010-fe5ffe798166?auto=format&fit=crop&q=80&w=100" 
                name="奶油黄粗毛线" 
                sku="SN-2024005" 
                confidence="99.1%" 
                status="success" 
                operator="自动" 
              />
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-outline-variant/20 flex items-center justify-between text-sm text-on-surface-variant">
          <span>显示 1 - 5 条，共 1,284 条记录</span>
          <div className="flex gap-2">
            <button 
              onClick={() => toast.info('已经是第一页了')}
              className="px-3 py-1 border border-outline-variant/20 rounded hover:bg-surface-container transition-colors disabled:opacity-50"
            >
              上一页
            </button>
            <button 
              onClick={() => toast.success('已切换至下一页')}
              className="px-3 py-1 border border-outline-variant/20 rounded hover:bg-surface-container transition-colors"
            >
              下一页
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function HistoryRow({ time, image, name, sku, confidence, status, operator }: any) {
  return (
    <tr className="hover:bg-surface-container-lowest transition-colors group">
      <td className="p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-on-surface-variant">
          <Calendar size={14} className="text-on-surface-variant/70" />
          {time}
        </div>
      </td>
      <td className="p-4">
        <div className="w-12 h-12 rounded bg-surface-container-low overflow-hidden border border-outline-variant/20">
          <img src={image} alt={name} className="w-full h-full object-cover" />
        </div>
      </td>
      <td className="p-4">
        <p className="text-sm font-bold text-on-surface">{name}</p>
        <p className="text-xs text-on-surface-variant/70 font-mono mt-0.5">{sku}</p>
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 bg-surface-container-low rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${parseFloat(confidence) > 90 ? 'bg-emerald-500' : parseFloat(confidence) > 70 ? 'bg-amber-400' : 'bg-red-500'}`} 
              style={{ width: confidence }}
            ></div>
          </div>
          <span className="text-xs font-bold text-on-surface-variant">{confidence}</span>
        </div>
      </td>
      <td className="p-4">
        {status === 'success' && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
            <CheckCircle2 size={14} /> 识别成功
          </span>
        )}
        {status === 'warning' && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold">
            <AlertCircle size={14} /> 置信度低
          </span>
        )}
        {status === 'error' && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold">
            <XCircle size={14} /> 识别失败
          </span>
        )}
      </td>
      <td className="p-4">
        <span className="text-sm font-medium text-on-surface-variant">{operator}</span>
      </td>
      <td className="p-4 text-right">
        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => toast.info(`查看详情: ${name}`)}
            className="p-1.5 text-on-surface-variant/70 hover:text-primary hover:bg-primary/10 rounded transition-colors" 
            title="查看详情"
          >
            <Eye size={18} />
          </button>
          <button 
            onClick={() => toast.info(`更多操作: ${name}`)}
            className="p-1.5 text-on-surface-variant/70 hover:text-on-surface hover:bg-surface-container rounded transition-colors" 
            title="更多操作"
          >
            <MoreVertical size={18} />
          </button>
        </div>
      </td>
    </tr>
  );
}
