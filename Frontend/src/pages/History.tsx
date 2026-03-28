import React from 'react';
import { Search, Filter, Download, Calendar, ArrowRight, CheckCircle2, XCircle, AlertCircle, Eye, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';

export default function History() {
  return (
    <>
      <header className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-on-surface tracking-tight mb-1 font-headline">识别记录</h2>
          <p className="text-zinc-500 font-medium text-sm">查看和管理所有 AI 识别的历史数据</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
            <input className="w-64 pl-12 pr-6 py-3 bg-zinc-100 border-none rounded-sm focus:ring-0 focus:border-primary transition-all text-sm font-body" placeholder="搜索批次号、商品名称..." type="text"/>
            <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-primary group-focus-within:w-full transition-all duration-300"></div>
          </div>
          <button 
            onClick={() => toast.info('筛选功能正在开发中')}
            className="flex items-center gap-2 bg-white border border-zinc-200 text-zinc-600 px-6 py-3 rounded-full font-bold hover:bg-zinc-50 transition-colors"
          >
            <Filter size={18} /> 筛选
          </button>
          <button 
            onClick={() => toast.success('识别记录已开始导出')}
            className="flex items-center gap-2 bg-white border border-zinc-200 text-zinc-600 px-6 py-3 rounded-full font-bold hover:bg-zinc-50 transition-colors"
          >
            <Download size={18} /> 导出
          </button>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-zinc-100">
          <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">今日识别总数</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-headline font-extrabold text-on-surface">1,284</span>
            <span className="text-sm font-medium text-emerald-600 mb-1">+12%</span>
          </div>
        </div>
        <div className="bg-white rounded-lg p-6 shadow-sm border border-zinc-100">
          <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">识别成功率</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-headline font-extrabold text-on-surface">98.5%</span>
            <span className="text-sm font-medium text-emerald-600 mb-1">+0.2%</span>
          </div>
        </div>
        <div className="bg-white rounded-lg p-6 shadow-sm border border-zinc-100">
          <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">人工修正次数</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-headline font-extrabold text-on-surface">18</span>
            <span className="text-sm font-medium text-red-600 mb-1">-5%</span>
          </div>
        </div>
        <div className="bg-white rounded-lg p-6 shadow-sm border border-zinc-100">
          <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">平均识别耗时</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-headline font-extrabold text-on-surface">0.8s</span>
            <span className="text-sm font-medium text-zinc-400 mb-1">/ 件</span>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-lg shadow-sm border border-zinc-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">识别时间</th>
                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">抓拍图像</th>
                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">识别结果</th>
                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">置信度</th>
                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">状态</th>
                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">操作人</th>
                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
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
        <div className="p-4 border-t border-zinc-100 flex items-center justify-between text-sm text-zinc-500">
          <span>显示 1 - 5 条，共 1,284 条记录</span>
          <div className="flex gap-2">
            <button 
              onClick={() => toast.info('已经是第一页了')}
              className="px-3 py-1 border border-zinc-200 rounded hover:bg-zinc-50 transition-colors disabled:opacity-50"
            >
              上一页
            </button>
            <button 
              onClick={() => toast.success('已切换至下一页')}
              className="px-3 py-1 border border-zinc-200 rounded hover:bg-zinc-50 transition-colors"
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
    <tr className="hover:bg-zinc-50/50 transition-colors group">
      <td className="p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-zinc-600">
          <Calendar size={14} className="text-zinc-400" />
          {time}
        </div>
      </td>
      <td className="p-4">
        <div className="w-12 h-12 rounded bg-zinc-100 overflow-hidden border border-zinc-200">
          <img src={image} alt={name} className="w-full h-full object-cover" />
        </div>
      </td>
      <td className="p-4">
        <p className="text-sm font-bold text-on-surface">{name}</p>
        <p className="text-xs text-zinc-400 font-mono mt-0.5">{sku}</p>
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${parseFloat(confidence) > 90 ? 'bg-emerald-500' : parseFloat(confidence) > 70 ? 'bg-amber-400' : 'bg-red-500'}`} 
              style={{ width: confidence }}
            ></div>
          </div>
          <span className="text-xs font-bold text-zinc-600">{confidence}</span>
        </div>
      </td>
      <td className="p-4">
        {status === 'success' && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
            <CheckCircle2 size={14} /> 识别成功
          </span>
        )}
        {status === 'warning' && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
            <AlertCircle size={14} /> 置信度低
          </span>
        )}
        {status === 'error' && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold">
            <XCircle size={14} /> 识别失败
          </span>
        )}
      </td>
      <td className="p-4">
        <span className="text-sm font-medium text-zinc-600">{operator}</span>
      </td>
      <td className="p-4 text-right">
        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => toast.info(`查看详情: ${name}`)}
            className="p-1.5 text-zinc-400 hover:text-primary hover:bg-pink-50 rounded transition-colors" 
            title="查看详情"
          >
            <Eye size={18} />
          </button>
          <button 
            onClick={() => toast.info(`更多操作: ${name}`)}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded transition-colors" 
            title="更多操作"
          >
            <MoreVertical size={18} />
          </button>
        </div>
      </td>
    </tr>
  );
}
