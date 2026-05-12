import React, { useMemo, useState } from 'react';
import { Search, Filter, Download, Calendar, CheckCircle2, XCircle, AlertCircle, Eye, MoreVertical, Bell } from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';
import { HISTORY_SUMMARY, RecognitionRecord } from '../lib/operationsData';
import { useData } from '../lib/DataContext';

export default function History() {
  const { records } = useData();
  const pageSize = 10;
  const [keyword, setKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const summary = useMemo(() => {
    if (!records.length) return HISTORY_SUMMARY;
    const success = records.filter((item) => item.status === 'success').length;
    const manual = records.filter((item) => item.status !== 'success').length;
    const avg = records.reduce((total, item) => total + Number(item.processingSeconds || 0), 0) / records.length;
    return {
      todayTotal: records.length,
      successRate: Number(((success / records.length) * 100).toFixed(1)),
      manualFixCount: manual,
      avgSeconds: Number(avg.toFixed(1)),
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const text = keyword.trim().toLowerCase();
    if (!text) return records;
    return records.filter((item) =>
      [item.name, item.sku, item.batch, item.time, item.operator, item.status]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(text))
    );
  }, [keyword, records]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const clampedPage = Math.min(currentPage, totalPages);
  const startIndex = (clampedPage - 1) * pageSize;
  const pageRecords = filteredRecords.slice(startIndex, startIndex + pageSize);
  const startDisplay = filteredRecords.length === 0 ? 0 : startIndex + 1;
  const endDisplay = Math.min(startIndex + pageSize, filteredRecords.length);

  const pageNumbers = useMemo(() => {
    const start = Math.max(1, clampedPage - 2);
    const end = Math.min(totalPages, start + 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [clampedPage, totalPages]);

  const gotoPage = (page: number) => {
    setCurrentPage(Math.min(totalPages, Math.max(1, page)));
  };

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
            <input
              value={keyword}
              onChange={(event) => {
                setKeyword(event.target.value);
                setCurrentPage(1);
              }}
              className="w-64 pl-12 pr-6 py-3 bg-surface-container-low border-none rounded-sm focus:ring-0 focus:border-primary transition-all text-sm font-body text-on-surface placeholder:text-on-surface-variant/50"
              placeholder="搜索批次号、商品名称..."
              type="text"
            />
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
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-surface-lowest rounded-lg p-6 shadow-sm border border-outline-variant/20">
          <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">今日识别总数</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-headline font-extrabold text-on-surface">{summary.todayTotal}</span>
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-1">+12%</span>
          </div>
        </div>
        <div className="bg-surface-lowest rounded-lg p-6 shadow-sm border border-outline-variant/20">
          <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">识别成功率</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-headline font-extrabold text-on-surface">{summary.successRate}%</span>
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-1">+0.2%</span>
          </div>
        </div>
        <div className="bg-surface-lowest rounded-lg p-6 shadow-sm border border-outline-variant/20">
          <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">人工修正次数</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-headline font-extrabold text-on-surface">{summary.manualFixCount}</span>
            <span className="text-sm font-medium text-red-600 dark:text-red-400 mb-1">-5%</span>
          </div>
        </div>
        <div className="bg-surface-lowest rounded-lg p-6 shadow-sm border border-outline-variant/20">
          <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">平均识别耗时</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-headline font-extrabold text-on-surface">{summary.avgSeconds}s</span>
            <span className="text-sm font-medium text-on-surface-variant/70 mb-1">/ 次</span>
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
              {pageRecords.map((record) => HistoryRow({ record, rowKey: record.id }))}
              {pageRecords.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-on-surface-variant">
                    未找到匹配记录
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-outline-variant/20 flex items-center justify-between text-sm text-on-surface-variant">
          <span>显示 {startDisplay} - {endDisplay} 条，共 {filteredRecords.length} 条记录（每页 10 条）</span>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => gotoPage(clampedPage - 1)}
              disabled={clampedPage === 1}
              className="px-3 py-1 border border-outline-variant/20 rounded hover:bg-surface-container transition-colors disabled:opacity-40"
            >
              上一页
            </button>
            {pageNumbers.map((num) => (
              <button
                key={num}
                onClick={() => gotoPage(num)}
                className={`w-8 h-8 rounded border text-xs font-bold transition-colors ${
                  num === clampedPage
                    ? 'bg-primary text-on-primary border-primary'
                    : 'border-outline-variant/30 text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                {num}
              </button>
            ))}
            <button 
              onClick={() => gotoPage(clampedPage + 1)}
              disabled={clampedPage === totalPages}
              className="px-3 py-1 border border-outline-variant/20 rounded hover:bg-surface-container transition-colors disabled:opacity-40"
            >
              下一页
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function HistoryRow({ record, rowKey }: { record: RecognitionRecord; rowKey?: string }) {
  const confidence = `${record.confidence.toFixed(1)}%`;

  return (
    <tr key={rowKey} className="hover:bg-surface-container-lowest transition-colors group">
      <td className="p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-on-surface-variant">
          <Calendar size={14} className="text-on-surface-variant/70" />
          {record.time}
        </div>
      </td>
      <td className="p-4">
        <div className="w-12 h-12 rounded bg-surface-container-low overflow-hidden border border-outline-variant/20">
          <img src={record.image} alt={record.name} className="w-full h-full object-cover" />
        </div>
      </td>
      <td className="p-4">
        <p className="text-sm font-bold text-on-surface">{record.name}</p>
        <p className="text-xs text-on-surface-variant/70 font-mono mt-0.5">{record.sku} · {record.quantity}{record.unit}</p>
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 bg-surface-container-low rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${record.confidence > 90 ? 'bg-emerald-500' : record.confidence > 70 ? 'bg-amber-400' : 'bg-red-500'}`} 
              style={{ width: confidence }}
            ></div>
          </div>
          <span className="text-xs font-bold text-on-surface-variant">{confidence}</span>
        </div>
      </td>
      <td className="p-4">
        {record.status === 'success' && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
            <CheckCircle2 size={14} /> 识别成功
          </span>
        )}
        {record.status === 'warning' && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold">
            <AlertCircle size={14} /> 置信度低
          </span>
        )}
        {record.status === 'error' && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold">
            <XCircle size={14} /> 识别失败
          </span>
        )}
      </td>
      <td className="p-4">
        <span className="text-sm font-medium text-on-surface-variant">{record.operator}</span>
      </td>
      <td className="p-4 text-right">
        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => toast.info(`查看详情: ${record.name}`)}
            className="p-1.5 text-on-surface-variant/70 hover:text-primary hover:bg-primary/10 rounded transition-colors" 
            title="查看详情"
          >
            <Eye size={18} />
          </button>
          <button 
            onClick={() => toast.info(`更多操作: ${record.name}`)}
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
