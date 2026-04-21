import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, ChevronRight, PencilLine, ScanSearch, ShieldAlert, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useData } from '../lib/DataContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { openNotifications } from '../lib/events';
import { materialImage } from '../lib/materialImage';

export default function ManualReview() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { records, materials, updateRecords } = useData();
  const [quantityDraft, setQuantityDraft] = useState('');
  const [skuDraft, setSkuDraft] = useState('');

  const pendingRecords = useMemo(
    () => records.filter((item) => item.reviewPending ?? item.status !== 'success'),
    [records]
  );
  const selectedId = searchParams.get('recordId') || pendingRecords[0]?.id;
  const selectedRecord = pendingRecords.find((item) => item.id === selectedId) || pendingRecords[0];

  React.useEffect(() => {
    if (!selectedRecord) return;
    setQuantityDraft(String(selectedRecord.quantity));
    setSkuDraft(selectedRecord.sku);
  }, [selectedRecord?.id]);

  const selectedMaterial = materials.find((item) => item.sku === skuDraft) || materials.find((item) => item.sku === selectedRecord?.sku);

  const patchRecord = (
    nextStatus: 'success' | 'warning' | 'error',
    reviewDecision: 'approved' | 'corrected' | 'rejected',
    overrides?: Record<string, unknown>
  ) => {
    if (!selectedRecord) return;
    const nextRecords =
      records.map((item) =>
        item.id === selectedRecord.id
          ? {
              ...item,
              status: nextStatus,
              operator: nextStatus === 'success' ? '人工介入' : item.operator,
              sku: typeof overrides?.sku === 'string' ? overrides.sku : item.sku,
              name: typeof overrides?.name === 'string' ? overrides.name : item.name,
              quantity: typeof overrides?.quantity === 'number' ? overrides.quantity : item.quantity,
              reviewPending: false,
              reviewDecision,
              reviewedAt: new Date().toISOString(),
            }
          : item
      );
    updateRecords(nextRecords);

    const nextPending = nextRecords.filter((item) => item.reviewPending ?? item.status !== 'success');
    const currentIndex = pendingRecords.findIndex((item) => item.id === selectedRecord.id);
    const nextRecord = nextPending[currentIndex] || nextPending[Math.max(0, currentIndex - 1)];

    navigate(nextRecord ? `/review?recordId=${encodeURIComponent(nextRecord.id)}` : '/review', { replace: true });
  };

  if (!selectedRecord) {
    return (
      <div className="px-8 py-10">
        <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-10 text-center shadow-sm">
          <h2 className="font-headline text-2xl font-extrabold text-on-surface">当前没有待人工复核的记录</h2>
          <p className="mt-2 text-sm text-on-surface-variant">识别队列已经清空，返回工作台后会看到待处理事项同步减少。</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-8 pb-10">
      <header className="sticky top-0 z-40 -mx-8 mb-8 flex items-center justify-between border-b border-outline-variant/50 bg-surface-lowest/85 px-8 py-4 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/workbench')}
            className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-low px-4 py-2 text-xs font-bold text-on-surface hover:bg-surface-container"
          >
            <ArrowLeft size={14} />
            返回工作台
          </button>
          <div>
            <h2 className="font-headline text-2xl font-extrabold text-on-surface">人工复核台</h2>
            <p className="mt-1 text-sm text-on-surface-variant">在不跳出整体风格的前提下，把待复核识别记录收敛为一套可执行操作。</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={openNotifications}
            className="rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-container-low"
          >
            <ShieldAlert size={18} />
          </button>
          <ThemeToggle />
        </div>
      </header>

      <section className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <aside className="space-y-4 xl:col-span-4">
          <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-headline text-lg font-bold text-on-surface">待复核队列</h3>
                <p className="text-xs text-on-surface-variant">{pendingRecords.length} 条记录等待人工确认</p>
              </div>
              <div className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold text-primary">Review Queue</div>
            </div>
            <div className="space-y-3">
              {pendingRecords.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(`/review?recordId=${encodeURIComponent(item.id)}`)}
                  className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-colors ${
                    selectedRecord.id === item.id
                      ? 'border-primary bg-primary/5'
                      : 'border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low'
                  }`}
                >
                  <img
                    src={item.image || materialImage(item.name)}
                    alt={item.name}
                    className="h-14 w-14 rounded-2xl object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-on-surface">{item.name}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.status === 'error' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-600'}`}>
                        {item.status === 'error' ? '异常' : '低置信'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-on-surface-variant">{item.batch} · {item.confidence.toFixed(1)}%</p>
                  </div>
                  <ChevronRight size={16} className="text-on-surface-variant" />
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main className="space-y-8 xl:col-span-8">
          <div className="rounded-3xl border border-outline-variant bg-surface-lowest p-6 shadow-sm">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="relative overflow-hidden rounded-3xl bg-zinc-900">
                <img src={selectedRecord.image || materialImage(selectedRecord.name)} alt={selectedRecord.name} className="h-[420px] w-full object-cover opacity-75" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute left-6 top-6 rounded-full bg-black/55 px-4 py-2 text-xs font-bold text-white backdrop-blur">
                  {selectedRecord.time}
                </div>
                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/60">Current Candidate</p>
                    <h3 className="mt-2 font-headline text-3xl font-extrabold text-white">{selectedRecord.name}</h3>
                    <p className="mt-1 text-sm text-white/70">{selectedRecord.sku} · {selectedRecord.quantity}{selectedRecord.unit}</p>
                  </div>
                  <div className={`rounded-2xl px-4 py-2 text-sm font-bold ${selectedRecord.status === 'error' ? 'bg-rose-500 text-white' : 'bg-amber-400 text-zinc-900'}`}>
                    {selectedRecord.confidence.toFixed(1)}%
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="rounded-2xl bg-surface-container-low p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-on-surface">
                    <ScanSearch size={16} className="text-primary" />
                    识别摘要
                  </div>
                  <div className="mt-4 space-y-3 text-sm">
                    <DataRow label="批次" value={selectedRecord.batch} />
                    <DataRow label="处理耗时" value={`${selectedRecord.processingSeconds}s`} />
                    <DataRow label="操作者" value={selectedRecord.operator} />
                    <DataRow label="当前状态" value={selectedRecord.status} />
                  </div>
                </div>

                <div className="rounded-2xl bg-surface-container-low p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-on-surface">
                    <PencilLine size={16} className="text-primary" />
                    复核修正
                  </div>
                  <div className="mt-4 space-y-4">
                    <div>
                      <label className="mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant">SKU</label>
                      <select
                        value={skuDraft}
                        onChange={(event) => setSkuDraft(event.target.value)}
                        className="w-full rounded-xl bg-surface-lowest px-4 py-3 text-sm text-on-surface focus:ring-2 focus:ring-primary/20"
                      >
                        {materials.map((item) => (
                          <option key={item.id} value={item.sku}>{item.name} · {item.sku}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant">数量</label>
                      <input
                        value={quantityDraft}
                        onChange={(event) => setQuantityDraft(event.target.value)}
                        type="number"
                        className="w-full rounded-xl bg-surface-lowest px-4 py-3 text-sm text-on-surface focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant">映射物料</p>
                      <div className="mt-3 flex items-center gap-3">
                        <img
                          src={selectedMaterial?.image || materialImage(selectedMaterial?.name || selectedRecord.name)}
                          alt={selectedMaterial?.name || selectedRecord.name}
                          className="h-14 w-14 rounded-2xl object-cover"
                        />
                        <div>
                          <p className="text-sm font-bold text-on-surface">{selectedMaterial?.name || selectedRecord.name}</p>
                          <p className="text-xs text-on-surface-variant">{selectedMaterial?.supplier || '系统匹配'} · {selectedMaterial?.origin || '未知产地'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <button
              onClick={() => {
                patchRecord('success', 'approved', {
                  sku: skuDraft,
                  name: selectedMaterial?.name || selectedRecord.name,
                  quantity: Number(quantityDraft) || selectedRecord.quantity,
                });
                toast.success('已通过人工复核并更新记录');
              }}
              className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-opacity hover:opacity-90"
            >
              <CheckCircle2 size={18} />
              通过并更新
            </button>
            <button
              onClick={() => {
                patchRecord('warning', 'corrected', {
                  sku: skuDraft,
                  name: selectedMaterial?.name || selectedRecord.name,
                  quantity: Number(quantityDraft) || selectedRecord.quantity,
                });
                toast.success('已保存修正并进入下一条待复核记录');
              }}
              className="flex items-center justify-center gap-2 rounded-2xl border border-outline-variant bg-surface-lowest px-6 py-4 text-sm font-bold text-on-surface transition-colors hover:bg-surface-container-low"
            >
              <AlertCircle size={18} />
              保存修正
            </button>
            <button
              onClick={() => {
                patchRecord('error', 'rejected');
                toast.success('该识别结果已驳回，并切换到下一条待复核记录');
              }}
              className="flex items-center justify-center gap-2 rounded-2xl bg-rose-500 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-rose-500/20 transition-opacity hover:opacity-90"
            >
              <XCircle size={18} />
              驳回结果
            </button>
          </div>
        </main>
      </section>
    </div>
  );
}

function DataRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-surface-lowest px-4 py-3">
      <span className="text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant">{label}</span>
      <span className="text-sm font-bold text-on-surface">{value}</span>
    </div>
  );
}
