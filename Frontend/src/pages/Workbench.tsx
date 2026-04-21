import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Boxes,
  Bell,
  BrainCircuit,
  Calendar,
  ChevronRight,
  ClipboardList,
  Download,
  RefreshCw,
  Search,
  Sparkles,
  Target,
  TrendingUp
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { toast } from 'sonner';
import { ThemeToggle } from '../components/ThemeToggle';
import { openNotifications } from '../lib/events';
import { useData } from '../lib/DataContext';
import {
  AI_INSIGHTS,
  ANALYTICS_SUMMARY,
  ANALYTICS_TREND,
  CATEGORY_DISTRIBUTION_PERCENT,
  LOW_STOCK_ALERTS,
  STOCKTAKE_COMPARISONS,
  STOCKTAKE_SUMMARY,
  TOP_CONSUMED
} from '../lib/operationsData';

type QueueFilter = 'all' | 'urgent' | 'stocktake' | 'recognition';
type QueueLevel = 'critical' | 'attention';
type QueueKind = 'warning' | 'stocktake' | 'recognition';

interface QueueItem {
  id: string;
  recordId?: string;
  title: string;
  subtitle: string;
  metric: string;
  tag: string;
  action: string;
  kind: QueueKind;
  level: QueueLevel;
  image?: string;
}

const FILTER_LABELS: Record<QueueFilter, string> = {
  all: '全部事项',
  urgent: '紧急优先',
  stocktake: '盘点差异',
  recognition: '识别复核'
};

export default function Workbench() {
  const navigate = useNavigate();
  const { records, materials } = useData();
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [keyword, setKeyword] = useState('');

  const pendingReviewRecords = useMemo(
    () => records.filter((item) => item.reviewPending ?? item.status !== 'success'),
    [records]
  );

  const categoryData = useMemo(
    () =>
      CATEGORY_DISTRIBUTION_PERCENT.map((item) => ({
        name: item.name,
        value: item.percent,
        color: item.color
      })),
    []
  );

  const queueItems = useMemo<QueueItem[]>(() => {
    const recognitionItems = pendingReviewRecords
      .slice(0, 6)
      .map((item) => ({
        id: `recognition-${item.id}`,
        recordId: item.id,
        title: item.name,
        subtitle: `置信度 ${item.confidence}% · ${item.time.slice(5, 16)}`,
        metric: `批次 ${item.batch}`,
        tag: item.status === 'error' ? '识别异常' : '待人工复核',
        action: '人工复核',
        kind: 'recognition' as const,
        level: item.status === 'error' ? 'critical' : 'attention',
        image: item.image
      }));

    const stocktakeImages = new Map(recognitionItems.map((item) => [item.title, item.image]));

    const lowStockItems = LOW_STOCK_ALERTS.map((item) => ({
      id: `warning-${item.id}`,
      title: item.name,
      subtitle: `库位 ${item.location} · 阈值 ${item.thresholdValue}${item.thresholdUnit}`,
      metric: `剩余 ${item.remainValue}${item.remainUnit}`,
      tag: item.urgent ? '紧急补货' : '低库存',
      action: '生成补货建议',
      kind: 'warning' as const,
      level: item.urgent ? 'critical' : 'attention',
      image: item.image
    }));

    const stocktakeItems = STOCKTAKE_COMPARISONS.filter((item) => item.status !== 'normal').map((item) => ({
      id: `stocktake-${item.id}`,
      title: item.name,
      subtitle: `批次 ${item.batch}`,
      metric: `系统 ${item.sysCount} / 实盘 ${item.actualCount}`,
      tag: item.statusText,
      action: '核查差异',
      kind: 'stocktake' as const,
      level: item.status === 'loss' ? 'critical' : 'attention',
      image: stocktakeImages.get(item.name)
    }));

    return [...lowStockItems, ...stocktakeItems, ...recognitionItems].sort((a, b) => {
      if (a.level !== b.level) return a.level === 'critical' ? -1 : 1;
      if (a.kind !== b.kind) {
        const order: Record<QueueKind, number> = { warning: 0, stocktake: 1, recognition: 2 };
        return order[a.kind] - order[b.kind];
      }
      return a.title.localeCompare(b.title, 'zh-CN');
    });
  }, [pendingReviewRecords]);

  const visibleQueue = useMemo(() => {
    return queueItems.filter((item) => {
      const matchesFilter =
        filter === 'all'
          ? true
          : filter === 'urgent'
          ? item.level === 'critical'
          : filter === 'stocktake'
          ? item.kind === 'stocktake'
          : item.kind === 'recognition';

      const matchesKeyword =
        keyword.trim().length === 0 ||
        item.title.includes(keyword.trim()) ||
        item.subtitle.includes(keyword.trim()) ||
        item.metric.includes(keyword.trim()) ||
        item.tag.includes(keyword.trim());

      return matchesFilter && matchesKeyword;
    });
  }, [filter, keyword, queueItems]);

  const urgentCount = useMemo(() => queueItems.filter((item) => item.level === 'critical').length, [queueItems]);
  const stocktakeDiffCount = STOCKTAKE_COMPARISONS.filter((item) => item.status !== 'normal').length;
  const recognitionReviewCount = pendingReviewRecords.length;
  const recognitionSuccessRate = records.length
    ? Number(((records.filter((item) => item.status === 'success').length / records.length) * 100).toFixed(1))
    : ANALYTICS_SUMMARY.aiAccuracy;
  const totalMaterialUnits = useMemo(
    () => materials.reduce((sum, item) => sum + Number(item.stockValue || 0), 0),
    [materials]
  );
  const lowStockMaterials = useMemo(
    () => materials.filter((item) => item.stockStatus !== '充足').length,
    [materials]
  );
  const categoryStockSummary = useMemo(() => {
    const base = new Map<string, number>();
    materials.forEach((item) => {
      const key = item.category || '未分类';
      base.set(key, (base.get(key) || 0) + Number(item.stockValue || 0));
    });
    return Array.from(base.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [materials]);
  const inventorySpotlight = useMemo(
    () =>
      [...materials]
        .sort((a, b) => Number(a.stockValue || 0) - Number(b.stockValue || 0))
        .slice(0, 6),
    [materials]
  );

  return (
    <div className="px-8 pb-10">
      <header className="sticky top-0 z-40 -mx-8 mb-8 flex items-center justify-between border-b border-outline-variant/50 bg-surface-lowest/80 px-8 py-4 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="font-headline text-2xl font-extrabold tracking-tight text-on-surface">库存智枢</h2>
            <p className="mt-1 text-sm text-on-surface-variant">把盘点差异、库存风险和趋势判断收在一个入口里处理。</p>
          </div>
          <div className="hidden items-center gap-2 rounded-full bg-surface-container-low px-4 py-2 md:flex">
            <Calendar size={14} className="text-on-surface-variant" />
            <span className="text-xs font-bold text-on-surface-variant">最近 30 天运营视图</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden w-72 md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              type="text"
              placeholder="搜索物料、批次或异常标签"
              className="w-full rounded-full bg-surface-container-low py-2 pl-10 pr-4 text-sm text-on-surface outline-none transition-all focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <button
            onClick={() => toast.success('已刷新风险队列与盘点状态')}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm shadow-primary/20 transition-opacity hover:opacity-90"
          >
            <RefreshCw size={14} />
            刷新态势
          </button>
          <button
            onClick={openNotifications}
            className="rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-container-low"
          >
            <Bell size={20} />
          </button>
          <ThemeToggle />
        </div>
      </header>

      <section className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-5">
        <SummaryCard
          title="库存总量"
          value={totalMaterialUnits}
          suffix="单位"
          hint={`${materials.length} 种物料已纳入库存视图`}
          icon={<Boxes size={22} />}
          tone="primary"
        />
        <SummaryCard
          title="待办总量"
          value={queueItems.length}
          suffix="项"
          hint="覆盖补货、盘点、识别复核"
          icon={<ClipboardList size={22} />}
          tone="primary"
        />
        <SummaryCard
          title="紧急事项"
          value={urgentCount}
          suffix="项"
          hint={`${lowStockMaterials} 种物料库存偏低，${LOW_STOCK_ALERTS.filter((item) => item.urgent).length} 项需立即补货`}
          icon={<AlertTriangle size={22} />}
          tone="danger"
        />
        <SummaryCard
          title="盘点进度"
          value={STOCKTAKE_SUMMARY.progress}
          suffix="%"
          hint={`${stocktakeDiffCount} 项差异待核查`}
          icon={<Target size={22} />}
          tone="warning"
        />
        <SummaryCard
          title="识别准确率"
          value={recognitionSuccessRate}
          suffix="%"
          hint={`${recognitionReviewCount} 条记录仍需人工介入`}
          icon={<BrainCircuit size={22} />}
          tone="neutral"
        />
      </section>

      <section className="mb-8 grid grid-cols-1 gap-8 xl:grid-cols-12">
        <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm xl:col-span-5">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface">库存总量面板</h3>
              <p className="mt-1 text-sm text-on-surface-variant">先看总量，再看各类物料的库存分布与风险集中区。</p>
            </div>
            <Boxes className="text-primary" size={22} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DataRow label="物料总数" value={`${materials.length} 种`} />
            <DataRow label="库存总量" value={`${totalMaterialUnits} 单位`} />
            <DataRow label="低库存物料" value={`${lowStockMaterials} 种`} />
            <DataRow label="库存总值" value={`¥${Number(ANALYTICS_SUMMARY.totalInventoryValue).toLocaleString('zh-CN')}`} />
          </div>

          <div className="mt-6 space-y-3">
            {categoryStockSummary.map((item, index) => {
              const maxValue = categoryStockSummary[0]?.value || 1;
              return (
                <div key={item.name} className="rounded-2xl bg-surface-container-low p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-bold text-on-surface">{item.name}</span>
                    <span className="font-headline text-sm font-extrabold text-primary">{item.value} 单位</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-container-high">
                    <div
                      className={`h-full rounded-full ${index % 2 === 0 ? 'bg-primary' : 'bg-amber-500'}`}
                      style={{ width: `${Math.max(12, Math.round((item.value / maxValue) * 100))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm xl:col-span-7">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface">库存明细速览</h3>
              <p className="mt-1 text-sm text-on-surface-variant">优先暴露最需要关注的低库存物料，保持和整体界面一致的审阅节奏。</p>
            </div>
            <span className="rounded-full bg-primary/10 px-4 py-2 text-xs font-bold text-primary">Stock Spotlight</span>
          </div>

          <div className="space-y-4">
            {inventorySpotlight.map((item) => (
              <div key={item.id} className="flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-container-lowest p-4 transition-shadow hover:shadow-sm md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-4">
                  <img src={item.image} alt={item.name} className="h-16 w-16 rounded-2xl object-cover" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-on-surface">{item.name}</h4>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        item.stockStatus === '需补货'
                          ? 'bg-rose-500/10 text-rose-500'
                          : item.stockStatus === '低库存'
                          ? 'bg-amber-500/10 text-amber-600'
                          : 'bg-emerald-500/10 text-emerald-600'
                      }`}>
                        {item.stockStatus}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-on-surface-variant">{item.sku} · {item.category} · 库位 {item.location || '未标注'}</p>
                    <p className="mt-1 text-xs font-bold text-on-surface">{item.supplier}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 md:min-w-[290px]">
                  <MetricPill label="现存" value={`${item.stockValue}${item.stockUnit}`} />
                  <MetricPill label="进价" value={`¥${Number(item.purchasePrice).toFixed(2)}`} />
                  <MetricPill label="售价" value={`¥${Number(item.retailPrice).toFixed(2)}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm">
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h3 className="font-headline text-xl font-bold text-on-surface">待处理事项</h3>
                <p className="mt-1 text-sm text-on-surface-variant">先处理问题，再回头看图表。这里是当前最值得你行动的队列。</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['all', 'urgent', 'stocktake', 'recognition'] as QueueFilter[]).map((item) => (
                  <button
                    key={item}
                    onClick={() => setFilter(item)}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                      filter === item
                        ? 'bg-primary text-white'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {FILTER_LABELS[item]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {visibleQueue.slice(0, 8).map((item) => QueueCard({ item, itemKey: item.id, onOpen: () => {
                if (item.kind === 'recognition' && item.recordId) {
                  navigate(`/review?recordId=${encodeURIComponent(item.recordId)}`);
                  return;
                }
                toast.success(`已加入处理队列：${item.action}`);
              } }))}
              {visibleQueue.length === 0 && (
                <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest px-5 py-8 text-center">
                  <p className="font-semibold text-on-surface">当前筛选条件下没有待处理事项</p>
                  <p className="mt-1 text-sm text-on-surface-variant">可以切回“全部事项”，或者换一个关键词再看。</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8 xl:col-span-4">
          <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="font-headline text-lg font-bold text-on-surface">盘点总览</h3>
                <p className="mt-1 text-sm text-on-surface-variant">当前任务不再单独占一页，而是成为整个中枢的动作核心。</p>
              </div>
              <ClipboardList className="text-primary" size={22} />
            </div>

            <div className="space-y-4">
              <DataRow label="负责人" value={STOCKTAKE_SUMMARY.owner} />
              <DataRow label="开始时间" value={STOCKTAKE_SUMMARY.startTime} />
              <DataRow label="差异记录" value={`${stocktakeDiffCount} 项`} />
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs font-bold">
                <span className="text-primary">任务进度 {STOCKTAKE_SUMMARY.progress}%</span>
                <span className="text-on-surface-variant">目标 100%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-primary-container/30">
                <div className="h-full rounded-full bg-primary" style={{ width: `${STOCKTAKE_SUMMARY.progress}%` }} />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3">
              <button
                onClick={() => toast.success('已提交盘点结果，正在汇总差异报告')}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                提交盘点结果
              </button>
              <button
                onClick={() => toast.success('导出任务已加入队列')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-low px-4 py-3 text-sm font-bold text-on-surface transition-colors hover:bg-surface-container"
              >
                <Download size={16} />
                导出中枢报告
              </button>
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 p-6 text-white shadow-xl">
            <div className="mb-5 flex items-center gap-3">
              <Sparkles className="text-pink-300" size={22} />
              <div>
                <h3 className="font-headline text-lg font-bold">智能判断</h3>
                <p className="text-xs text-white/60">只保留能直接推动动作的建议，不堆重复装饰。</p>
              </div>
            </div>

            <div className="space-y-4">
              {AI_INSIGHTS.slice(0, 2).map((item) => (
                <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <h4 className="text-sm font-bold text-pink-200">{item.title}</h4>
                    <span className={`rounded px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-black ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-xs leading-6 text-zinc-300">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-12">
        <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm xl:col-span-7">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface">出入库趋势</h3>
              <p className="mt-1 text-sm text-on-surface-variant">保留一张真正服务判断的主图，不重复展示相同结论。</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold text-on-surface-variant">
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-primary" />
                入库
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-zinc-300" />
                出库
              </span>
            </div>
          </div>

          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ANALYTICS_TREND} margin={{ top: 8, right: 0, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-outline-variant)" opacity={0.5} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)', fontWeight: 700 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)', fontWeight: 700 }}
                />
                <Tooltip
                  cursor={{ fill: 'var(--color-surface-container-low)' }}
                  contentStyle={{
                    borderRadius: '16px',
                    border: '1px solid var(--color-outline-variant)',
                    backgroundColor: 'var(--color-surface-lowest)',
                    color: 'var(--color-on-surface)'
                  }}
                />
                <Bar dataKey="inbound" fill="#ab2c5d" radius={[6, 6, 0, 0]} barSize={22} />
                <Bar dataKey="outbound" fill="#d4d4d8" radius={[6, 6, 0, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm xl:col-span-5">
          <div className="mb-6">
            <h3 className="font-headline text-xl font-bold text-on-surface">品类结构</h3>
            <p className="mt-1 text-sm text-on-surface-variant">这部分帮助判断补货重点，而不是单纯展示图表。</p>
          </div>

          <div className="relative mx-auto mb-6 h-52 w-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="value" innerRadius={58} outerRadius={84} paddingAngle={4} stroke="none">
                  {categoryData.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-headline text-3xl font-extrabold text-on-surface">{categoryData.length}</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-on-surface-variant">分类总数</span>
            </div>
          </div>

          <div className="space-y-3">
            {categoryData.map((item) => (
              <div key={item.name} className="flex items-center justify-between rounded-2xl bg-surface-container-low px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm font-bold text-on-surface">{item.name}</span>
                </div>
                <span className="font-headline text-sm font-extrabold text-on-surface">{item.value.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-12">
        <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm xl:col-span-6">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface">高频消耗</h3>
              <p className="mt-1 text-sm text-on-surface-variant">只保留补货最有价值的 Top 列表。</p>
            </div>
            <TrendingUp className="text-primary" size={18} />
          </div>

          <div className="space-y-5">
            {TOP_CONSUMED.map((item) => (
              <div key={item.rank}>
                <div className="mb-2 flex items-center justify-between text-sm font-bold">
                  <span className="text-on-surface">{`${item.rank}. ${item.name}`}</span>
                  <span className="font-headline text-primary">{item.value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-container-low">
                  <div className="h-full rounded-full bg-primary" style={{ width: item.percent }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm xl:col-span-6">
          <div className="mb-6">
            <h3 className="font-headline text-xl font-bold text-on-surface">识别质量</h3>
            <p className="mt-1 text-sm text-on-surface-variant">分析被收束成几项核心判断，不再拆成独立页面重复出现。</p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <MiniMetric title="自动通过" value={`${ANALYTICS_SUMMARY.autoSuccessRate}%`} tone="success" />
            <MiniMetric title="人工复核" value={`${ANALYTICS_SUMMARY.manualReviewRate}%`} tone="warning" />
            <MiniMetric title="识别失败" value={`${ANALYTICS_SUMMARY.failedRate}%`} tone="danger" />
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  suffix,
  hint,
  icon,
  tone
}: {
  title: string;
  value: number;
  suffix: string;
  hint: string;
  icon: React.ReactNode;
  tone: 'primary' | 'danger' | 'warning' | 'neutral';
}) {
  const toneMap = {
    primary: 'bg-primary/8 text-primary',
    danger: 'bg-rose-500/10 text-rose-500',
    warning: 'bg-amber-500/10 text-amber-500',
    neutral: 'bg-surface-container-low text-on-surface'
  };

  return (
    <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-on-surface-variant">{title}</span>
        <div className={`rounded-2xl p-3 ${toneMap[tone]}`}>{icon}</div>
      </div>
      <div className="mt-4">
        <div className="font-headline text-4xl font-extrabold text-on-surface">
          {value}
          <span className="ml-1 text-base font-bold text-on-surface-variant">{suffix}</span>
        </div>
        <p className="mt-2 text-sm text-on-surface-variant">{hint}</p>
      </div>
    </div>
  );
}

function QueueCard({ item, itemKey, onOpen }: { item: QueueItem; itemKey?: string; onOpen: () => void }) {
  const levelClass =
    item.level === 'critical'
      ? 'border-rose-500/20 bg-rose-500/5'
      : 'border-outline-variant bg-surface-container-lowest';

  const tagClass =
    item.level === 'critical'
      ? 'bg-rose-500/10 text-rose-500'
      : item.kind === 'stocktake'
      ? 'bg-amber-500/10 text-amber-600'
      : 'bg-primary/10 text-primary';

  return (
    <div key={itemKey} className={`flex flex-col gap-4 rounded-2xl border p-4 transition-shadow hover:shadow-sm lg:flex-row lg:items-center lg:justify-between ${levelClass}`}>
      <div className="flex items-center gap-4">
        {item.image ? (
          <img src={item.image} alt={item.title} className="h-14 w-14 rounded-2xl object-cover" />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-container-low text-on-surface-variant">
            <ClipboardList size={18} />
          </div>
        )}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-bold text-on-surface">{item.title}</h4>
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${tagClass}`}>{item.tag}</span>
          </div>
          <p className="mt-1 text-sm text-on-surface-variant">{item.subtitle}</p>
          <p className="mt-1 text-xs font-bold text-on-surface">{item.metric}</p>
        </div>
      </div>

      <button
        onClick={onOpen}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-surface-lowest px-4 py-2 text-xs font-bold text-primary shadow-sm ring-1 ring-primary/10 transition-colors hover:bg-primary hover:text-white"
      >
        {item.action}
        <ChevronRight size={14} />
      </button>
    </div>
  );
}

function DataRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-surface-container-low px-4 py-3">
      <span className="text-sm text-on-surface-variant">{label}</span>
      <span className="text-sm font-bold text-on-surface">{value}</span>
    </div>
  );
}

function MiniMetric({ title, value, tone }: { title: string; value: string; tone: 'success' | 'warning' | 'danger' }) {
  const toneMap = {
    success: 'bg-emerald-500/10 text-emerald-600',
    warning: 'bg-amber-500/10 text-amber-600',
    danger: 'bg-rose-500/10 text-rose-500'
  };

  return (
    <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5">
      <div className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] ${toneMap[tone]}`}>
        {title}
      </div>
      <div className="mt-4 font-headline text-3xl font-extrabold text-on-surface">{value}</div>
    </div>
  );
}

function MetricPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface-container-low px-4 py-3 text-center">
      <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">{label}</div>
      <div className="mt-2 text-sm font-bold text-on-surface">{value}</div>
    </div>
  );
}
