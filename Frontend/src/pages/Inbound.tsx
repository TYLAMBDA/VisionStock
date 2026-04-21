import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Camera,
  CheckCircle2,
  Edit3,
  HelpCircle,
  Plus,
  Printer,
  RefreshCw,
  ScanLine,
  Search,
  Sparkles,
  Upload,
  Wand2
} from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';
import { MATERIAL_CATEGORY_LABEL, MaterialCatalogItem } from '../lib/materialCatalog';
import { useData } from '../lib/DataContext';
import { api } from '../lib/api';

type MaterialFilter = '全部' | '毛线' | '串珠' | '配件';

const MATERIAL_FILTERS: MaterialFilter[] = ['全部', '毛线', '串珠', '配件'];
const UNIT_OPTIONS = ['克 (g)', '千克 (kg)', '卷 (Roll)', '颗 (Pcs)', '包 (Bag)'];

const OPERATOR = {
  name: '林晓',
  role: '当前账户'
};

function createBatchCode() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const serial = String(Math.floor(100 + Math.random() * 900));
  return `BATCH-${year}${month}${day}-${serial}`;
}

function mapCategoryForFilter(item: MaterialCatalogItem, filter: MaterialFilter) {
  if (filter === '全部') return true;
  if (filter === '毛线') return item.category === '毛线';
  if (filter === '串珠') return item.category === '拼豆';
  return item.category === '配件' || item.category === '花艺' || item.category === '工具';
}

function defaultUnit(item: MaterialCatalogItem) {
  if (item.category === '毛线') return '克 (g)';
  if (item.category === '拼豆') return '颗 (Pcs)';
  if (item.category === '工具') return '件 (Pcs)';
  return '包 (Bag)';
}

export default function Inbound() {
  const { materials: MATERIAL_CATALOG, refreshData } = useData();
  const [step, setStep] = useState(1);
  const [filter, setFilter] = useState<MaterialFilter>('全部');
  const [selectedMaterialId, setSelectedMaterialId] = useState(MATERIAL_CATALOG[0]?.id ?? '');
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [quantity, setQuantity] = useState('0.00');
  const [unit, setUnit] = useState(UNIT_OPTIONS[0]);
  const [supplier, setSupplier] = useState(MATERIAL_CATALOG[0]?.supplier ?? '');
  const [batchCode, setBatchCode] = useState(createBatchCode());
  const [note, setNote] = useState('');

  const selectedMaterial = useMemo(
    () => MATERIAL_CATALOG.find((item) => item.id === selectedMaterialId) ?? MATERIAL_CATALOG[0],
    [selectedMaterialId]
  );

  const filteredMaterials = useMemo(
    () => MATERIAL_CATALOG.filter((item) => mapCategoryForFilter(item, filter)).slice(0, 6),
    [filter]
  );

  const suppliers = useMemo(() => Array.from(new Set(MATERIAL_CATALOG.map((item) => item.supplier))), []);

  useEffect(() => {
    if (!selectedMaterial) return;
    setSupplier(selectedMaterial.supplier);
    setUnit(defaultUnit(selectedMaterial));
  }, [selectedMaterial]);

  const handleRecognize = () => {
    setIsRecognizing(true);
    toast.info('AI 识别已启动，正在提取物料纹理与颜色特征...');
    window.setTimeout(() => {
      const target = filteredMaterials[0] ?? MATERIAL_CATALOG[0];
      setSelectedMaterialId(target.id);
      setQuantity(target.category === '毛线' ? '120.00' : target.category === '拼豆' ? '300.00' : '24.00');
      setStep(2);
      setIsRecognizing(false);
      toast.success(`识别完成，已匹配到 ${target.name}`);
    }, 1500);
  };

  const handleSubmitInbound = async () => {
    const qty = Number(quantity);
    if (!selectedMaterial) {
      toast.error('请先选择物料');
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      toast.error('请填写有效的入库数量');
      return;
    }

    try {
      await api.post('/inbound', {
        batch_code: batchCode,
        supplier: supplier,
        operator: OPERATOR.name,
        note: note,
        items: [{ material_id: selectedMaterial.id, quantity: qty }]
      });
      await refreshData();
      setStep(3);
      toast.success(`入库提交成功：${selectedMaterial.name}（${quantity} ${unit}）`);
    } catch (e: any) {
      toast.error('入库失败: ' + e.message);
    }
  };

  const handleReset = () => {
    setStep(1);
    setQuantity('0.00');
    setNote('');
    setBatchCode(createBatchCode());
    toast.info('已取消本次录入');
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex w-full items-center justify-between border-b border-outline-variant/20 bg-surface-lowest/85 px-8 py-4 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <h2 className="font-headline text-2xl font-extrabold text-primary">入库管理</h2>
          <div className="h-4 w-px bg-outline-variant/40" />
          <nav>
            <button className="border-b-2 border-primary pb-1 text-sm font-bold text-primary">物料登记</button>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary" size={16} />
            <input
              className="w-72 rounded-full bg-surface-container-low py-2 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:ring-2 focus:ring-primary/20"
              placeholder="搜索已入库物料..."
              type="text"
            />
          </div>
          <button
            onClick={openNotifications}
            className="rounded-full p-2 text-on-surface-variant hover:bg-surface-container-low hover:text-primary"
          >
            <Bell size={20} />
          </button>
          <ThemeToggle />
        </div>
      </header>

      <div className="space-y-7 p-8">
        <section className="mx-auto flex max-w-5xl items-center gap-3">
          <StepCard step={1} title="选择物料" desc="检索或识别系统物料" active={step >= 1} />
          <ArrowRight className="text-primary/45" size={18} />
          <StepCard step={2} title="核对参数" desc="填写数量与供应信息" active={step >= 2} />
          <ArrowRight className="text-primary/45" size={18} />
          <StepCard step={3} title="确认入库" desc="生成入库凭单与标签" active={step >= 3} />
        </section>

        <section className="grid grid-cols-12 gap-6">
          <div className="col-span-12 space-y-5 lg:col-span-4">
            <div className="rounded-lg bg-surface-lowest p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-headline text-xl font-bold text-on-surface">
                  <ScanLine size={18} className="text-primary" />
                  识别助手
                </h3>
                <span className="rounded-full bg-secondary-container px-2 py-1 text-[10px] font-bold text-on-secondary-container">
                  AI 强力驱动
                </span>
              </div>
              <div className="relative overflow-hidden rounded-2xl bg-zinc-900">
                <img
                  src={selectedMaterial.image}
                  alt={selectedMaterial.name}
                  className={`aspect-square w-full object-cover transition-all duration-700 ${isRecognizing ? 'scale-105 blur-[1px]' : 'opacity-65'}`}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                  <div className="mb-3 rounded-full border border-white/25 bg-white/15 p-4">
                    <Camera size={28} />
                  </div>
                  <p className="text-sm font-semibold">开启实时识别</p>
                  <p className="mt-1 text-[10px] text-white/65">支持毛线、串珠、工具与配件</p>
                </div>
                <FrameCorner className="left-4 top-4 border-l-2 border-t-2" />
                <FrameCorner className="right-4 top-4 border-r-2 border-t-2" />
                <FrameCorner className="bottom-4 left-4 border-b-2 border-l-2" />
                <FrameCorner className="bottom-4 right-4 border-b-2 border-r-2" />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  onClick={() => toast.info('上传识别功能已就绪')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-surface-container-low py-3 text-sm font-bold text-on-surface hover:bg-surface-container"
                >
                  <Upload size={16} /> 上传照片
                </button>
                <button
                  onClick={handleRecognize}
                  disabled={isRecognizing}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-container py-3 text-sm font-bold text-on-primary shadow-md shadow-primary/25 disabled:opacity-60"
                >
                  {isRecognizing ? <RefreshCw size={16} className="animate-spin" /> : <Camera size={16} />}
                  {isRecognizing ? '识别中...' : '拍摄照片'}
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-tertiary-container/25 bg-tertiary-container/10 p-5">
              <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-tertiary">
                <Sparkles size={15} />
                小贴士
              </h4>
              <p className="text-xs leading-relaxed text-on-tertiary-container/85">
                为了获得更好的识别精度，请在光线充足的环境下拍摄材料，并尽量保持背景整洁。单次识别建议只放置一种颜色的物料。
              </p>
            </div>
          </div>

          <div className="col-span-12 space-y-6 lg:col-span-8">
            <section className="rounded-lg bg-surface-lowest p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="font-headline text-2xl font-bold text-on-surface">物料选择</h3>
                <div className="flex gap-2">
                  {MATERIAL_FILTERS.map((item) => (
                    <button
                      key={item}
                      onClick={() => setFilter(item)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                        filter === item
                          ? 'bg-primary/12 text-primary'
                          : 'bg-surface-container-low text-on-surface-variant hover:bg-primary/10 hover:text-primary'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {filteredMaterials.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedMaterialId(item.id);
                      setStep(Math.max(step, 2));
                    }}
                    className={`rounded-2xl p-4 text-left transition-all ${
                      selectedMaterialId === item.id
                        ? 'border-2 border-primary bg-primary/5'
                        : 'border border-transparent bg-surface-container-low hover:bg-surface-container'
                    }`}
                  >
                    <div className="mb-3 flex items-start justify-between">
                      <span className="inline-block h-11 w-11 rounded-full border-4 border-surface-lowest shadow-sm" style={{ backgroundColor: item.colorHex }} />
                      {selectedMaterialId === item.id && <CheckCircle2 size={16} className="text-primary" />}
                    </div>
                    <p className="text-[10px] font-bold text-on-surface-variant">{MATERIAL_CATEGORY_LABEL[item.category]}</p>
                    <p className="mt-1 text-sm font-bold text-on-surface">{item.name}</p>
                    <p className="mt-1 text-[10px] text-on-surface-variant">编号: {item.sku}</p>
                  </button>
                ))}
                <button
                  onClick={() => toast.info('可在库存管理页登记新规格')}
                  className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-outline-variant/35 p-4 text-on-surface-variant hover:border-primary/60 hover:text-primary"
                >
                  <Plus size={20} />
                  <p className="mt-2 text-xs font-bold">登记新规格</p>
                </button>
              </div>
            </section>

            <section className="rounded-lg bg-surface-lowest p-7 shadow-sm">
              <div className="mb-6 flex items-center gap-2">
                <Edit3 size={18} className="text-primary" />
                <h3 className="font-headline text-2xl font-bold text-on-surface">入库详情</h3>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant">入库数量</label>
                  <div className="flex items-center overflow-hidden rounded-xl bg-surface-container-low">
                    <input
                      value={quantity}
                      onChange={(event) => {
                        setQuantity(event.target.value);
                        if (step < 2) setStep(2);
                      }}
                      className="w-full bg-transparent px-4 py-3 text-lg font-bold text-on-surface focus:ring-0"
                      type="number"
                      placeholder="0.00"
                    />
                    <div className="h-6 w-px bg-outline-variant/40" />
                    <select
                      value={unit}
                      onChange={(event) => setUnit(event.target.value)}
                      className="bg-transparent px-4 py-3 text-sm font-bold text-on-surface focus:ring-0"
                    >
                      {UNIT_OPTIONS.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant">供应商信息</label>
                  <select
                    value={supplier}
                    onChange={(event) => setSupplier(event.target.value)}
                    className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm font-medium text-on-surface focus:ring-0"
                  >
                    {suppliers.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant">批次编号</label>
                  <div className="relative">
                    <input
                      value={batchCode}
                      onChange={(event) => setBatchCode(event.target.value)}
                      className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm font-semibold text-on-surface focus:ring-0"
                    />
                    <button
                      onClick={() => {
                        const nextCode = createBatchCode();
                        setBatchCode(nextCode);
                        toast.success(`已生成新批次号：${nextCode}`);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-on-surface-variant hover:bg-surface-container"
                    >
                      <Wand2 size={14} />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant">经办人员</label>
                  <div className="flex items-center gap-3 rounded-xl bg-surface-container-low px-4 py-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-[10px] font-bold text-primary">
                      林晓
                    </span>
                    <span className="text-sm font-medium text-on-surface">{OPERATOR.name} ({OPERATOR.role})</span>
                    <button
                      onClick={() => toast.info('经办人切换功能待接入')}
                      className="ml-auto rounded-full p-1 text-on-surface-variant hover:bg-surface-container"
                    >
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant">备注事项</label>
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    className="w-full resize-none rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/65 focus:ring-0"
                    rows={3}
                    placeholder="输入该批次物料的特殊说明，如成色偏差、包装破损等..."
                  />
                </div>
              </div>
              <div className="mt-6 flex items-center justify-end gap-3">
                <button onClick={handleReset} className="px-7 py-3 text-sm font-bold text-on-surface-variant hover:text-on-surface">
                  取消
                </button>
                <button
                  onClick={handleSubmitInbound}
                  className="rounded-full bg-gradient-to-r from-primary to-primary-container px-10 py-3 text-sm font-bold text-on-primary shadow-lg shadow-primary/25"
                >
                  确认提交入库
                </button>
              </div>
            </section>
          </div>
        </section>
      </div>

      <div className="fixed bottom-8 right-8 z-30 flex flex-col gap-3">
        <button
          onClick={() => toast.success('标签打印任务已创建')}
          className="rounded-full border border-outline-variant/35 bg-surface-lowest/90 p-3 text-on-surface-variant shadow-lg backdrop-blur hover:text-primary"
        >
          <Printer size={18} />
        </button>
        <button
          onClick={() => toast.info('帮助文档将在下个版本接入')}
          className="rounded-full border border-outline-variant/35 bg-surface-lowest/90 p-3 text-on-surface-variant shadow-lg backdrop-blur hover:text-primary"
        >
          <HelpCircle size={18} />
        </button>
      </div>
    </>
  );
}

function StepCard({ step, title, desc, active }: { step: number; title: string; desc: string; active: boolean }) {
  return (
    <div className="flex flex-1 items-center gap-3 rounded-2xl border border-outline-variant/35 bg-surface-lowest p-4">
      <span
        className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
          active ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-on-surface-variant'
        }`}
      >
        {step}
      </span>
      <div>
        <p className="text-sm font-bold text-on-surface">{title}</p>
        <p className="text-[11px] text-on-surface-variant">{desc}</p>
      </div>
    </div>
  );
}

function FrameCorner({ className }: { className: string }) {
  return <span className={`absolute h-8 w-8 rounded-sm border-primary-container ${className}`} />;
}

