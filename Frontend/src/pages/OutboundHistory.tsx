import React from 'react';
import { Bell, Boxes, CalendarClock, Download, PackageMinus, Search, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';
import { api } from '../lib/api';

interface OutboundHistoryItem {
  material_id: string;
  name?: string;
  sku?: string;
  image?: string;
  category?: string;
  unit?: string;
  quantity?: number;
  delta?: number;
  new_stock?: number;
}

interface OutboundHistoryRow {
  id: string;
  time: string;
  operator: string;
  item_count: number;
  total_quantity: number;
  summary: string;
  items: OutboundHistoryItem[];
}

export default function OutboundHistory() {
  const [keyword, setKeyword] = React.useState('');
  const [rows, setRows] = React.useState<OutboundHistoryRow[]>([]);
  const [summary, setSummary] = React.useState({ order_count: 0, item_count: 0, total_quantity: 0 });
  const [isLoading, setIsLoading] = React.useState(false);

  const loadHistory = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/outbound/history', { page: 1, page_size: 50, keyword: keyword.trim() || undefined });
      setRows(res.items || []);
      setSummary(res.summary || { order_count: 0, item_count: 0, total_quantity: 0 });
    } catch (error: any) {
      toast.error('出库历史加载失败: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  }, [keyword]);

  React.useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return (
    <>
      <header className="sticky top-0 z-40 flex w-full items-center justify-between border-b border-outline-variant/50 bg-surface-lowest/80 px-8 py-4 shadow-sm backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <h2 className="font-headline text-2xl font-extrabold tracking-tight text-primary">出库管理</h2>
          <div className="mx-2 h-6 w-px bg-outline-variant" />
          <nav className="flex items-center gap-6">
            <Link
              to="/outbound"
              className="font-medium text-on-surface-variant transition-colors hover:text-primary"
            >
              新建出库单
            </Link>
            <span className="cursor-default font-semibold text-primary">出库历史回顾</span>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => toast.success('出库历史导出任务已创建')}
            className="inline-flex items-center gap-2 rounded-full border border-outline-variant/50 bg-surface-container-low px-4 py-2 text-xs font-bold text-on-surface transition-colors hover:bg-surface-container"
          >
            <Download size={14} />
            导出
          </button>
          <button
            onClick={openNotifications}
            className="rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary"
          >
            <Bell size={20} />
          </button>
          <ThemeToggle />
        </div>
      </header>

      <div className="space-y-7 p-8">
        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <SummaryCard icon={<PackageMinus size={20} />} label="出库单数" value={summary.order_count} suffix="单" />
          <SummaryCard icon={<Boxes size={20} />} label="物料条目" value={summary.item_count} suffix="项" />
          <SummaryCard icon={<CalendarClock size={20} />} label="出库总量" value={summary.total_quantity} suffix="单位" />
        </section>

        <section className="rounded-lg border border-outline-variant bg-surface-lowest p-6 shadow-sm">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface">历史出库单</h3>
              <p className="mt-1 text-sm text-on-surface-variant">提交出库后会自动进入这里，按最新时间排序。</p>
            </div>
            <div className="relative w-full lg:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="搜索单号、经办人、物料"
                className="w-full rounded-full bg-surface-container-low py-2 pl-10 pr-4 text-sm text-on-surface outline-none transition-all focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="space-y-4">
            {rows.map((row) => (
              <HistoryOrder key={row.id} row={row} />
            ))}
            {!isLoading && rows.length === 0 && (
              <div className="rounded-2xl border-2 border-dashed border-outline-variant/40 bg-surface-container-lowest px-6 py-12 text-center">
                <p className="font-bold text-on-surface">暂无出库历史</p>
                <p className="mt-2 text-sm text-on-surface-variant">在出库管理提交一张出库单后，这里会立即显示。</p>
              </div>
            )}
            {isLoading && (
              <div className="rounded-2xl bg-surface-container-low px-6 py-8 text-center text-sm font-bold text-on-surface-variant">
                正在加载出库历史...
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}

function SummaryCard({ icon, label, value, suffix }: { icon: React.ReactNode; label: string; value: number; suffix: string }) {
  return (
    <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant">{label}</span>
        <div className="rounded-2xl bg-primary/10 p-3 text-primary">{icon}</div>
      </div>
      <div className="mt-4 font-headline text-3xl font-extrabold text-on-surface">
        {value}
        <span className="ml-1 text-sm font-bold text-on-surface-variant">{suffix}</span>
      </div>
    </div>
  );
}

function HistoryOrder({ row }: { row: OutboundHistoryRow; key?: React.Key }) {
  return (
    <article className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h4 className="font-headline text-lg font-bold text-on-surface">{row.id}</h4>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold text-primary">
              {row.item_count} 项 / {row.total_quantity} 单位
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock size={14} />
              {row.time}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <UserRound size={14} />
              {row.operator}
            </span>
          </div>
        </div>
        <p className="max-w-xl text-sm font-medium text-on-surface-variant">{row.summary || '无摘要'}</p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {row.items.map((item) => (
          <div key={`${row.id}-${item.material_id}`} className="flex items-center gap-3 rounded-xl bg-surface-lowest p-3">
            {item.image ? (
              <img src={item.image} alt={item.name || item.sku} className="h-14 w-14 rounded-lg object-cover" />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-surface-container-low text-primary">
                <PackageMinus size={18} />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-on-surface">{item.name || item.sku}</p>
              <p className="mt-0.5 text-xs text-on-surface-variant">{item.sku} · {item.category || '未分类'}</p>
              <p className="mt-1 text-xs font-bold text-primary">
                出库 {item.quantity ?? Math.abs(item.delta || 0)} {item.unit || '单位'}，剩余 {item.new_stock ?? '-'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
