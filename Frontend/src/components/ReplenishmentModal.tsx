import React from 'react';
import { CalendarDays, MapPin, ShoppingCart, Truck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';

export type ReplenishmentItem = {
  id?: string;
  name: string;
  sku?: string;
  image?: string;
  location?: string;
  remainValue?: number | string;
  remainUnit?: string;
  thresholdValue?: number | string;
  thresholdUnit?: string;
  supplier?: string;
  urgent?: boolean;
};

export default function ReplenishmentModal({ item, onClose }: { item: ReplenishmentItem | null; onClose: () => void }) {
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
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
      />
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
                <p className="mt-1 text-xs text-on-surface-variant">{item.name} {item.sku ? `\u00b7 ${item.sku}` : ''}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            <div className="flex items-center gap-4 rounded-2xl bg-surface-container-lowest p-4">
              <img src={item.image} alt={item.name} className="h-20 w-20 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-headline text-lg font-bold text-on-surface">{item.name}</p>
                <p className="mt-1 text-sm text-on-surface-variant">
                  {'\u5e93\u4f4d'} {item.location || '--'} {`\u00b7 `}{'\u5f53\u524d'} {item.remainValue || 0}{item.remainUnit || ''} {`\u00b7 `}{'\u9608\u503c'} {item.thresholdValue || 0}{item.thresholdUnit || ''}
                </p>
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
                <input type="tel" defaultValue="138-0000-0000" placeholder="\u8bf7\u8f93\u5165\u8054\u7cfb\u4eba\u7535\u8bdd" className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20" />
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
