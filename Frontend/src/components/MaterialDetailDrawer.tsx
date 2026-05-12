import type { ReactNode } from 'react';
import { X, CheckCircle2, ArrowRight, Edit3, Printer, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { MaterialCatalogItem, MATERIAL_CATEGORY_LABEL } from '../lib/materialCatalog';

type MaterialDetailDrawerProps = {
  isOpen: boolean;
  material: MaterialCatalogItem | null;
  onClose: () => void;
  onEdit?: () => void;
  onReplenish?: (material: MaterialCatalogItem) => void;
};

function statusClass(status: MaterialCatalogItem['stockStatus']) {
  if (status === '充足') return 'bg-emerald-500/15 text-emerald-600';
  if (status === '低库存') return 'bg-amber-500/15 text-amber-600';
  return 'bg-tertiary/15 text-tertiary';
}

function timeline(material: MaterialCatalogItem) {
  return [
    {
      title: 'AI 识别入库',
      delta: '+12',
      unit: material.stockUnit,
      time: '2026-03-29 10:15',
      operator: '林晓',
      docNo: 'RK-20260329-03',
      positive: true
    },
    {
      title: '项目领用出库',
      delta: '-3',
      unit: material.stockUnit,
      time: '2026-03-24 14:20',
      operator: '张毅',
      docNo: 'CK-20260324-11',
      positive: false
    }
  ];
}

export default function MaterialDetailDrawer({ isOpen, material, onClose, onEdit, onReplenish }: MaterialDetailDrawerProps) {
  if (!material) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[110] bg-black/35 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: 72, opacity: 0.8 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 72, opacity: 0.8 }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 z-[120] h-screen w-full max-w-4xl overflow-hidden bg-surface shadow-2xl"
          >
            <div className="flex h-full flex-col">
              <header className="sticky top-0 z-10 border-b border-outline-variant/25 bg-surface/85 px-8 py-6 backdrop-blur-xl">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="mb-2 flex items-center gap-3">
                      <h2 className="font-headline text-3xl font-extrabold text-on-surface">{material.name}</h2>
                      <span className="rounded-full bg-primary/12 px-3 py-1 text-xs font-bold text-primary">
                        {MATERIAL_CATEGORY_LABEL[material.category]}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-on-surface-variant">{material.sku}</p>
                  </div>
                  <button
                    onClick={onClose}
                    className="rounded-full p-2 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                  >
                    <X size={22} />
                  </button>
                </div>
              </header>

              <div className="flex-1 overflow-y-auto p-8 pb-36">
                <div className="space-y-10">
                  <section className="grid grid-cols-1 gap-8 md:grid-cols-2">
                    <div className="relative">
                      <div className="overflow-hidden rounded-lg bg-surface-container-high">
                        <img src={material.image} alt={material.name} className="aspect-square w-full object-cover" />
                      </div>
                      <span className="absolute -left-3 -top-3 rounded-lg bg-secondary-container px-4 py-2 text-sm font-bold text-on-secondary-container shadow-lg">
                        新品上架
                      </span>
                    </div>
                    <div className="space-y-5">
                      <div className="rounded-lg bg-surface-container-low p-6">
                        <p className="text-sm text-on-surface-variant">当前库存</p>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="font-headline text-6xl font-black text-primary">{material.stockValue}</span>
                          <span className="text-xl font-bold text-on-surface-variant">{material.stockUnit}</span>
                        </div>
                        <span
                          className={`mt-4 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${statusClass(material.stockStatus)}`}
                        >
                          <CheckCircle2 size={14} />
                          {material.stockStatus}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-lg bg-surface-container-lowest p-4 shadow-sm">
                          <p className="text-xs text-on-surface-variant">进货价</p>
                          <p className="mt-1 text-3xl font-bold text-on-surface">¥{material.purchasePrice.toFixed(2)}</p>
                        </div>
                        <div className="rounded-lg bg-surface-container-lowest p-4 shadow-sm">
                          <p className="text-xs text-on-surface-variant">零售价</p>
                          <p className="mt-1 text-3xl font-bold text-primary">¥{material.retailPrice.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="rounded-lg bg-surface-container-low/40 p-6">
                    <h3 className="mb-5 flex items-center gap-2 font-headline text-xl font-bold text-on-surface">
                      <span className="h-6 w-1.5 rounded-full bg-primary" />
                      商品规格
                    </h3>
                    <div className="grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-2">
                      <SpecRow label="材质" value={material.materialSpec} />
                      <SpecRow label="产地" value={material.origin} />
                      <SpecRow
                        label="颜色代码"
                        value={
                          <span className="inline-flex items-center gap-2">
                            {material.colorHex}
                            <span
                              className="h-4 w-4 rounded-full border border-outline-variant/40"
                              style={{ backgroundColor: material.colorHex }}
                            />
                          </span>
                        }
                      />
                      <SpecRow label="重量" value={material.weightSpec} />
                      <div className="md:col-span-2">
                        <p className="mb-2 text-sm text-on-surface-variant">备注</p>
                        <p className="rounded-sm border-l-2 border-primary/25 bg-surface-lowest p-3 text-sm italic leading-relaxed text-on-surface-variant">
                          {material.note}
                        </p>
                      </div>
                    </div>
                  </section>

                  <section>
                    <div className="mb-5 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 font-headline text-xl font-bold text-on-surface">
                        <span className="h-6 w-1.5 rounded-full bg-tertiary" />
                        库存动态
                      </h3>
                      <button className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                        查看全部 <ArrowRight size={14} />
                      </button>
                    </div>
                    <div className="space-y-5 pl-3">
                      {timeline(material).map((item, idx) => (
                        <div key={item.docNo} className="relative border-l-2 border-outline-variant/25 pl-8">
                          <span
                            className={`absolute -left-[7px] top-0 h-3.5 w-3.5 rounded-full ring-4 ring-surface ${
                              item.positive ? 'bg-primary' : 'bg-tertiary'
                            }`}
                          />
                          <div className={`${idx === 0 ? 'pb-5' : ''}`}>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <p className="font-bold text-on-surface">
                                {item.title}
                                <span className={`ml-2 ${item.positive ? 'text-emerald-600' : 'text-tertiary'}`}>
                                  {item.delta} {item.unit}
                                </span>
                              </p>
                              <span className="rounded bg-surface-container-low px-2 py-1 text-xs text-on-surface-variant">
                                单号: {item.docNo}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-on-surface-variant">
                              {item.time} · {item.operator}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>

              <footer className="absolute bottom-0 left-0 right-0 border-t border-outline-variant/25 bg-surface/90 p-6 backdrop-blur-xl">
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      if (onEdit) {
                        onEdit();
                        onClose();
                      }
                      else toast.success(`已进入编辑模式：${material.name}`);
                    }}
                    className="min-w-36 flex-1 rounded-full border border-outline-variant/30 bg-surface-lowest py-3 text-sm font-bold text-on-surface hover:bg-surface-container-low"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Edit3 size={16} /> 编辑商品
                    </span>
                  </button>
                  <button
                    onClick={() => toast.success(`已发送标签打印：${material.sku}`)}
                    className="min-w-36 flex-1 rounded-full border border-outline-variant/30 bg-surface-lowest py-3 text-sm font-bold text-on-surface hover:bg-surface-container-low"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Printer size={16} /> 打印标签
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      if (onReplenish) {
                        onReplenish(material);
                        return;
                      }
                      toast.success(`已生成补货单：${material.name}`);
                    }}
                    className="min-w-48 flex-[1.4] rounded-full bg-gradient-to-r from-primary to-primary-container py-3 text-sm font-bold text-on-primary shadow-lg shadow-primary/25"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Zap size={16} /> 一键补货
                    </span>
                  </button>
                </div>
              </footer>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function SpecRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-outline-variant/25 pb-2">
      <span className="text-sm text-on-surface-variant">{label}</span>
      <span className="font-semibold text-on-surface">{value}</span>
    </div>
  );
}
