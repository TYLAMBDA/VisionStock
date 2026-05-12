import React, { useMemo } from 'react';
import { Eye, Search, Bell, Package, Banknote, RefreshCw, AlertCircle, X, Truck, ShoppingCart, CalendarDays, MapPin } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';
import {
  CATEGORY_DISTRIBUTION_PERCENT,
  LOW_STOCK_ALERTS,
  MONITORING_SUMMARY,
  TREND_14_DAYS
} from '../lib/operationsData';

export default function Monitoring() {
  const [viewMode, setViewMode] = React.useState<'day' | 'week'>('week');
  const [replenishItem, setReplenishItem] = React.useState<any>(null);
  const [keyword, setKeyword] = React.useState('');

  const categorySegments = useMemo(() => {
    let offset = 0;
    return CATEGORY_DISTRIBUTION_PERCENT.map((item, index) => {
      const normalized = Number(item.percent.toFixed(1));
      const segment = { ...item, offset, normalized, key: `${item.name}-${index}` };
      offset += normalized;
      return segment;
    });
  }, []);

  const TREND_24_HOURS = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => ({
      label: `${String(i).padStart(2, '0')}:00`,
      value: 10 + (Math.sin(i / 3) * 5 + Math.random() * 8)
    }));
  }, []);

  const trendBars = TREND_14_DAYS.map((item) => item.value);
  const maxBar = Math.max(...trendBars, 1);
  const searchText = keyword.trim().toLowerCase();
  const lowStockTop = LOW_STOCK_ALERTS.filter((item) => {
    if (!searchText) return true;
    return [item.name, item.sku, item.category, item.location]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(searchText));
  }).slice(0, 6);

  return (
    <>
      <header className="w-full sticky top-0 z-40 bg-surface-lowest/80 backdrop-blur-md shadow-sm border-b border-outline-variant/20 font-headline antialiased transition-colors">
        <div className="flex justify-between items-center px-8 py-4 w-full">
          <div className="flex items-center gap-2">
            <Eye className="text-primary" size={24} />
            <h2 className="text-xl font-bold tracking-tight text-on-surface">库存实时监控</h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative group">
              <span className="absolute inset-y-0 left-3 flex items-center text-on-surface-variant">
                <Search size={16} />
              </span>
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                className="pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-full text-sm w-64 focus:ring-2 focus:ring-primary/20 transition-all text-on-surface placeholder:text-on-surface-variant/50"
                placeholder="搜索物料、批次或分类..."
                type="text"
              />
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
            </div>
          </div>
        </div>
      </header>
      <div className="p-8 space-y-8">
        {/* 1. 当前库存总览卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="物料种类总数" value={String(MONITORING_SUMMARY.materialCount)} trend={`低库存 ${MONITORING_SUMMARY.lowStockCount} 项`} icon={<Package size={120} />} color="text-primary" bg="bg-primary" />
          <StatCard title="库存总价值 (CNY)" value={`¥${MONITORING_SUMMARY.totalInventoryValue.toLocaleString()}`} trend={`紧急补货 ${MONITORING_SUMMARY.urgentLowStockCount} 项`} icon={<Banknote size={120} />} color="text-amber-600 dark:text-secondary" bg="bg-amber-600 dark:bg-secondary" />
          <StatCard title="库存周转率" value={String(MONITORING_SUMMARY.turnoverRate)} trend="由近 30 天出入库估算" icon={<RefreshCw size={120} />} color="text-orange-600 dark:text-tertiary" bg="bg-orange-600 dark:bg-tertiary" border="border-2 border-primary/10 dark:border-primary/20" />
        </div>
        {/* Bento Layout for Mid Section */}
        <div className="grid grid-cols-12 gap-6">
          {/* 2. 分类库存分布图 */}
          <div className="col-span-12 lg:col-span-4 bg-surface-lowest p-8 rounded-lg flex flex-col justify-between shadow-sm border border-outline-variant/20 transition-colors">
            <div>
              <h3 className="text-lg font-bold mb-6 text-on-surface">分类库存占比</h3>
              <div className="relative w-48 h-48 mx-auto">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" fill="none" r="16" stroke="currentColor" className="text-surface-container-high" strokeWidth="3"></circle>
                  {categorySegments.map((item, index) => (
                    <circle
                      key={item.key}
                      cx="18"
                      cy="18"
                      fill="none"
                      r="16"
                      stroke={index === 0 ? 'var(--color-primary)' : index === 1 ? 'var(--color-secondary)' : index === 2 ? 'var(--color-tertiary)' : 'var(--color-outline)'}
                      strokeDasharray={`${item.normalized}, 100`}
                      strokeDashoffset={`-${item.offset}`}
                      strokeLinecap="round"
                      strokeWidth="3"
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold text-on-surface">{MONITORING_SUMMARY.materialCount}</span>
                  <span className="text-[10px] text-on-surface-variant font-bold uppercase">物料</span>
                </div>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4">
              {categorySegments.map((item, index) => (
                <LegendItem
                  key={item.key}
                  color={index === 0 ? 'bg-primary' : index === 1 ? 'bg-secondary' : index === 2 ? 'bg-tertiary' : 'bg-surface-container-highest'}
                  label={`${item.name} (${item.percent}%)`}
                />
              ))}
            </div>
          </div>
          {/* 4. 库存动态趋势图 */}
          <div className="col-span-12 lg:col-span-8 bg-surface-lowest p-8 rounded-lg overflow-hidden relative shadow-sm border border-outline-variant/20 transition-colors">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-lg font-bold text-on-surface">库存变动趋势</h3>
                <p className="text-xs text-on-surface-variant">过去 14 天的入库与出库波动</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setViewMode('day');
                    toast.success('已切换至日视图');
                  }}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold transition-colors ${viewMode === 'day' ? 'bg-primary text-on-primary shadow-md shadow-primary/20' : 'bg-surface-container-low hover:bg-surface-container text-on-surface'}`}
                >
                  日视图
                </button>
                <button 
                  onClick={() => {
                    setViewMode('week');
                    toast.success('已切换至周视图');
                  }}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold transition-colors ${viewMode === 'week' ? 'bg-primary text-on-primary shadow-md shadow-primary/20' : 'bg-surface-container-low hover:bg-surface-container text-on-surface'}`}
                >
                  周视图
                </button>
              </div>
            </div>
            <div className="h-64 flex items-end gap-1 relative">
              <div className="absolute inset-0 flex flex-col justify-between py-2 pointer-events-none">
                <div className="border-b border-outline-variant/20 w-full h-0"></div>
                <div className="border-b border-outline-variant/20 w-full h-0"></div>
                <div className="border-b border-outline-variant/20 w-full h-0"></div>
                <div className="border-b border-outline-variant/20 w-full h-0"></div>
              </div>
              {(viewMode === 'week' ? TREND_14_DAYS : TREND_24_HOURS).map((h, i, arr) => (
                <div key={i} className={`flex-1 rounded-t-lg transition-all hover:bg-primary/80 ${i === arr.length - 1 ? 'bg-primary' : 'bg-primary/30'}`} style={{ height: `${Math.max(8, (h.value / Math.max(...arr.map(x => x.value), 1)) * 100)}%` }}></div>
              ))}
            </div>
            <div className="flex justify-between mt-4 text-[10px] font-bold text-on-surface-variant px-1">
              <span>{viewMode === 'week' ? TREND_14_DAYS[0]?.label : TREND_24_HOURS[0]?.label}</span>
              <span>{viewMode === 'week' ? '本周' : '12H前'}</span>
              <span>今日 ({viewMode === 'week' ? TREND_14_DAYS[TREND_14_DAYS.length - 1]?.label : TREND_24_HOURS[TREND_24_HOURS.length - 1]?.label})</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6">
          <div className="bg-surface-lowest rounded-lg p-6 shadow-sm border border-outline-variant/20 transition-colors">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2 text-tertiary">
                  <AlertCircle size={20} />
                  低库存警戒列表
                </h3>
                <p className="mt-1 text-xs text-on-surface-variant">优先处理紧急项，补货信息会按物料和库位预填。</p>
              </div>
              <div className="rounded-full bg-surface-container-low px-4 py-2 text-xs font-bold text-on-surface-variant">
                {lowStockTop.length} 项待处理
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {lowStockTop.map((item) => (
                <AlertItem
                  key={item.id}
                  name={item.name}
                  sku={`${item.sku} | 分位: ${item.location}`}
                  remain={`${item.remainValue}${item.remainUnit}`}
                  threshold={`${item.thresholdValue}${item.thresholdUnit}`}
                  action={item.urgent ? '立即补货' : '加入补货单'}
                  image={item.image}
                  urgent={item.urgent}
                  item={item}
                  onAction={setReplenishItem}
                />
              ))}
              {lowStockTop.length === 0 && (
                <div className="rounded-xl border border-dashed border-outline-variant/30 bg-surface-container-low px-5 py-8 text-center text-sm text-on-surface-variant xl:col-span-2">
                  没有匹配的库存预警
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <ReplenishmentModal item={replenishItem} onClose={() => setReplenishItem(null)} />
    </>
  );
}

function StatCard({ title, value, trend, icon, color, bg, border = "" }: any) {
  return (
    <div className={`bg-surface-lowest p-6 rounded-lg relative overflow-hidden group shadow-sm border border-outline-variant/20 transition-colors ${border}`}>
      <div className={`absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity ${color}`}>
        {icon}
      </div>
      <p className="text-sm font-medium text-on-surface-variant flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${bg}`}></span>
        {title}
      </p>
      <div className="mt-4 flex items-baseline gap-2">
        <h3 className="text-4xl font-extrabold text-on-surface">{value}</h3>
        <span className={`text-xs font-bold ${color}`}>{trend}</span>
      </div>
    </div>
  );
}

function LegendItem({ color, label }: any) {
  return (
    <div className="flex items-center gap-2">
      <span className={`w-3 h-3 rounded-full ${color}`}></span>
      <span className="text-xs font-medium text-on-surface-variant">{label}</span>
    </div>
  );
}

function AlertItem({ name, sku, remain, threshold, action, image, urgent, item, onAction }: any) {
  return (
    <div className={`flex flex-col gap-4 rounded-xl p-4 transition-colors ${urgent ? 'border-l-4 border-tertiary bg-tertiary-container/25' : 'border border-outline-variant/10 bg-surface-container-low'}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="w-14 h-14 bg-surface-lowest rounded-lg flex items-center justify-center shadow-sm overflow-hidden border border-outline-variant/20 shrink-0">
            <img className="w-full h-full object-cover opacity-90" src={image} alt={name} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-on-surface">{name}</p>
            <p className="mt-1 text-[10px] text-on-surface-variant">{'\u7f16\u7801'}: {sku}</p>
          </div>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${urgent ? 'bg-tertiary text-on-tertiary' : 'bg-surface-lowest text-on-surface-variant'}`}>
          {urgent ? '\u7d27\u6025' : '\u5f85\u8865\u8d27'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-surface-lowest px-3 py-2">
          <p className="text-[10px] font-bold text-on-surface-variant">{'\u5f53\u524d\u5269\u4f59'}</p>
          <p className={`mt-1 text-sm font-extrabold ${urgent ? 'text-tertiary' : 'text-on-surface'}`}>{remain}</p>
        </div>
        <div className="rounded-lg bg-surface-lowest px-3 py-2">
          <p className="text-[10px] font-bold text-on-surface-variant">{'\u8b66\u6212\u9608\u503c'}</p>
          <p className="mt-1 text-sm font-extrabold text-on-surface">{threshold}</p>
        </div>
      </div>
      <button
        onClick={() => onAction(item)}
        className={`w-full rounded-full px-4 py-2 text-xs font-bold transition-colors active:scale-95 duration-150 ${urgent ? 'bg-tertiary text-on-tertiary shadow-lg shadow-tertiary/20' : 'border border-outline-variant bg-surface-lowest text-on-surface hover:bg-surface-container'}`}
      >
        {action}
      </button>
    </div>
  );
}

function ReplenishmentModal({ item, onClose }: { item: any; onClose: () => void }) {
  const [quantity, setQuantity] = React.useState('');
  const [unit, setUnit] = React.useState('');
  const [supplier, setSupplier] = React.useState('');
  const [priority, setPriority] = React.useState('normal');

  React.useEffect(() => {
    if (!item) return;
    const threshold = Number(item.thresholdValue || 0);
    const remain = Number(item.remainValue || 0);
    setQuantity(String(Math.max(1, threshold - remain + Math.ceil(threshold * 0.5))));
    setUnit(item.thresholdUnit || item.remainUnit || '\u4ef6');
    setSupplier(item.supplier || '\u9ed8\u8ba4\u4f9b\u5e94\u5546');
    setPriority(item.urgent ? 'urgent' : 'normal');
  }, [item]);

  if (!item) return null;

  const submit = () => {
    toast.success(`${item.name} ${'\u5df2\u52a0\u5165\u8865\u8d27\u5355\uff0c\u6570\u91cf'} ${quantity}${unit}`);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm" />
      <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="pointer-events-auto flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-outline-variant/30 bg-surface shadow-2xl dark:bg-surface-container-low"
        >
          <div className="flex items-center justify-between border-b border-outline-variant/20 bg-gradient-to-r from-zinc-50 to-white px-6 py-5 dark:from-zinc-800/50 dark:to-zinc-900">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <ShoppingCart size={24} />
              </div>
              <div>
                <h2 className="font-headline text-xl font-extrabold text-on-surface">{'\u8865\u8d27\u8ba1\u5212\u786e\u8ba4'}</h2>
                <p className="mt-1 text-xs text-on-surface-variant">{item.name} · {item.sku}</p>
              </div>
            </div>
            <button onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            <div className="flex items-center gap-4 rounded-2xl bg-surface-container-lowest p-4">
              <img src={item.image} alt={item.name} className="h-20 w-20 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-headline text-lg font-bold text-on-surface">{item.name}</p>
                <p className="mt-1 text-sm text-on-surface-variant">{'\u5e93\u4f4d'} {item.location} · {'\u5f53\u524d'} {item.remainValue}{item.remainUnit} · {'\u9608\u503c'} {item.thresholdValue}{item.thresholdUnit}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${item.urgent ? 'bg-tertiary text-on-tertiary' : 'bg-primary/10 text-primary'}`}>
                {item.urgent ? '\u7acb\u5373\u8865\u8d27' : '\u52a0\u5165\u8865\u8d27\u5355'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Field label={'\u6570\u91cf'}>
                <input value={quantity} onChange={(event) => setQuantity(event.target.value)} type="number" className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20" />
              </Field>
              <Field label={'\u5355\u4f4d'}>
                <input value={unit} onChange={(event) => setUnit(event.target.value)} className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20" />
              </Field>
              <Field label={'\u5546\u5bb6\u6765\u6e90'}>
                <select value={supplier} onChange={(event) => setSupplier(event.target.value)} className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20">
                  <option>{'\u9ed8\u8ba4\u4f9b\u5e94\u5546'}</option>
                  <option>{'\u96c5\u7ec7\u5de5\u574a'}</option>
                  <option>{'\u82cf\u6f9c\u6750\u6599\u4e2d\u5fc3'}</option>
                  <option>{'\u4e91\u8fb9\u624b\u4f5c\u4f9b\u5e94\u793e'}</option>
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label={'\u4f18\u5148\u7ea7'}>
                <select value={priority} onChange={(event) => setPriority(event.target.value)} className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="urgent">{'\u7d27\u6025'}</option>
                  <option value="normal">{'\u5e38\u89c4'}</option>
                  <option value="reserve">{'\u5907\u8d27'}</option>
                </select>
              </Field>
              <Field label={'\u9884\u8ba1\u5230\u8d27'}>
                <div className="relative">
                  <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
                  <input type="date" className="w-full rounded-xl bg-surface-container-low py-3 pl-10 pr-4 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20" />
                </div>
              </Field>
              <Field label={'\u6536\u8d27\u5e93\u4f4d'}>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
                  <input defaultValue={item.location} className="w-full rounded-xl bg-surface-container-low py-3 pl-10 pr-4 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20" />
                </div>
              </Field>
              <Field label={'\u8054\u7cfb\u4eba\u7535\u8bdd'}>
                <input type="tel" defaultValue="138-0000-0000" placeholder="请输入联系人电话" className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20" />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-primary">
                  <Truck size={16} />
                  {'\u914d\u9001\u5efa\u8bae'}
                </div>
                <p className="text-xs leading-6 text-on-surface-variant">{'\u5efa\u8bae\u5408\u5e76\u540c\u5e93\u4f4d\u4f4e\u5e93\u5b58\u7269\u6599\u53d1\u8d77\u540c\u6279\u91c7\u8d2d\uff0c\u964d\u4f4e\u914d\u9001\u6210\u672c\u5e76\u51cf\u5c11\u91cd\u590d\u9a8c\u6536\u5165\u5e93\u3002'}</p>
              </div>
              <Field label={'\u5907\u6ce8'}>
                <textarea rows={4} placeholder={'\u586b\u5199\u89c4\u683c\u3001\u989c\u8272\u3001\u6279\u6b21\u8981\u6c42\u6216\u9a8c\u6536\u6ce8\u610f\u4e8b\u9879'} className="w-full resize-none rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface outline-none focus:ring-2 focus:ring-primary/20" />
              </Field>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-outline-variant/20 bg-surface-container-lowest px-6 py-5">
            <button onClick={onClose} className="rounded-full px-5 py-2.5 text-sm font-bold text-on-surface-variant transition-colors hover:bg-surface-container">
              {'\u53d6\u6d88'}
            </button>
            <button onClick={submit} className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-on-primary shadow-lg shadow-primary/20 transition-opacity hover:opacity-90">
              {'\u786e\u8ba4\u8865\u8d27'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant">{label}</span>
      {children}
    </label>
  );
}
