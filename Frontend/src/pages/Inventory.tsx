import React, { useMemo, useState } from 'react';
import { Search, Plus, ChevronLeft, ChevronRight, Bell, X, Upload, Image as ImageIcon, Palette, Tag, Box, DollarSign, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';
import MaterialDetailDrawer from '../components/MaterialDetailDrawer';
import ReplenishmentModal, { type ReplenishmentItem } from '../components/ReplenishmentModal';
import { MaterialCatalogItem, UNIT_MAP } from '../lib/materialCatalog';
import { useData } from '../lib/DataContext';
import { motion, AnimatePresence } from 'motion/react';

const ROTATIONS = ['-rotate-6', 'rotate-3', '-rotate-2', 'rotate-6', 'rotate-2'];
const SWATCHES = ['bg-[#fddde6]', 'bg-[#e8f5e9]', 'bg-[#fbe9e7]', 'bg-[#f3e5f5]', 'bg-[#fff9c4]', 'bg-[#e3f2fd]'];

const CATEGORY_STYLE = {
  毛线: { catColor: 'text-primary', catBg: 'bg-pink-100' },
  拼豆: { catColor: 'text-amber-600', catBg: 'bg-amber-100' },
  工具: { catColor: 'text-sky-600', catBg: 'bg-sky-100' },
  花艺: { catColor: 'text-orange-600', catBg: 'bg-orange-100' },
  配件: { catColor: 'text-zinc-600', catBg: 'bg-zinc-200' }
};

export default function Inventory() {
  const { materials: MATERIAL_CATALOG, updateMaterials } = useData();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editMaterial, setEditMaterial] = useState<any>(null);
  const [keyword, setKeyword] = useState('');
  const [detailMaterial, setDetailMaterial] = useState<MaterialCatalogItem | null>(null);
  const [replenishItem, setReplenishItem] = useState<ReplenishmentItem | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 30;

  React.useEffect(() => {
    setCurrentPage(1);
  }, [keyword]);

  const materialCards = useMemo(
    () =>
      MATERIAL_CATALOG.filter(
        (item) => item.name.includes(keyword.trim()) || item.sku.toLowerCase().includes(keyword.trim().toLowerCase())
      ).map((item, index) => {
        const style = (item.category && CATEGORY_STYLE[item.category as keyof typeof CATEGORY_STYLE]) || { catColor: 'text-zinc-600', catBg: 'bg-zinc-200' };
        return {
          material: item,
          title: item.name,
          desc: item.description,
          category: `${item.category || '未分类'} / ${(item.category || 'UNKNOWN').toUpperCase()}`,
          sku: item.sku,
          status: item.stockStatus === '充足' ? `库存充足 ${item.stockValue}${item.stockUnit}` : `${item.stockStatus} ${item.stockValue}${item.stockUnit}`,
          statusColor: item.stockStatus === '充足' ? 'text-emerald-600' : item.stockStatus === '低库存' ? 'text-on-surface' : 'text-red-600',
          statusDot: item.stockStatus === '充足' ? 'bg-emerald-500' : item.stockStatus === '低库存' ? 'bg-amber-400' : 'bg-red-600',
          price: `¥ ${item.purchasePrice.toFixed(2)}`,
          image: item.image,
          swatchBg: SWATCHES[index % SWATCHES.length],
          badge: index < 4 ? '常用物料' : undefined,
          badgeColor: 'bg-amber-400 text-amber-900',
          catColor: style.catColor,
          catBg: style.catBg,
          rotate: ROTATIONS[index % ROTATIONS.length]
        };
      }),
    [keyword, MATERIAL_CATALOG]
  );

  const totalPages = Math.ceil(materialCards.length / PAGE_SIZE) || 1;
  const paginatedCards = materialCards.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <>
      <header className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-3xl font-extrabold text-on-surface tracking-tight mb-1 font-headline">商品管理 / 材料库</h2>
          <p className="text-on-surface-variant font-medium text-sm">
            共 {MATERIAL_CATALOG.length} 项物料，当前显示 {paginatedCards.length} 项 (第 {currentPage} / {totalPages} 页)
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={20} />
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              className="w-80 pl-12 pr-6 py-3 bg-surface-container-low border-none rounded-sm focus:ring-0 focus:border-primary transition-all text-sm font-body text-on-surface placeholder:text-on-surface-variant/50"
              placeholder="搜索材料 ID 或名称..."
              type="text"
            />
            <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-primary group-focus-within:w-full transition-all duration-300"></div>
          </div>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary-container text-on-primary px-8 py-3 rounded-full font-bold shadow-lg shadow-primary/20 active:scale-95 transition-transform"
          >
            <Plus size={20} /> 新增材料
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
      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {/* Add New Placeholder Card */}
        <div 
          onClick={() => setIsAddModalOpen(true)}
          className="group flex flex-col items-center justify-center border-2 border-dashed border-outline-variant rounded-lg h-[420px] hover:border-primary/50 hover:bg-surface-container-lowest transition-all cursor-pointer"
        >
          <div className="w-16 h-16 rounded-full bg-surface-container-low flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
            <Plus size={32} />
          </div>
          <p className="mt-4 font-bold text-on-surface">添加新材料</p>
          <p className="text-xs text-on-surface-variant mt-1">将项目注册到库中</p>
        </div>
        {paginatedCards.map((item) => (
          <MaterialCard
            key={item.title}
            onOpenDetail={() => setDetailMaterial(item.material)}
            title={item.title}
            desc={item.desc}
            category={item.category}
            sku={item.sku}
            status={item.status}
            statusColor={item.statusColor}
            statusDot={item.statusDot}
            price={item.price}
            image={item.image}
            swatchBg={item.swatchBg}
            badge={item.badge}
            badgeColor={item.badgeColor}
            catColor={item.catColor}
            catBg={item.catBg}
            rotate={item.rotate}
          />
        ))}
        {materialCards.length === 0 && (
          <div className="col-span-full rounded-lg bg-surface-lowest p-10 text-center shadow-sm border border-outline-variant/20">
            <p className="text-xl font-bold text-on-surface">没有找到匹配的物料</p>
            <p className="mt-2 text-sm text-on-surface-variant">尝试输入其它名称或 SKU 关键字。</p>
          </div>
        )}
      </div>
      {/* Pagination */}
      <footer className="mt-16 flex justify-center">
        <nav className="flex items-center gap-2 p-2 bg-surface-container-low rounded-full">
          <button 
            onClick={() => currentPage > 1 && setCurrentPage(prev => prev - 1)}
            disabled={currentPage === 1}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-lowest text-on-surface-variant disabled:opacity-50 transition-all"
          >
            <ChevronLeft size={20} />
          </button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(i => i === 1 || i === totalPages || Math.abs(i - currentPage) <= 2)
            .map((page, index, array) => (
              <React.Fragment key={page}>
                {index > 0 && page - array[index - 1] > 1 && <span className="px-2 text-on-surface-variant">...</span>}
                <button 
                  onClick={() => setCurrentPage(page)}
                  className={`w-10 h-10 flex items-center justify-center rounded-full font-medium transition-all ${
                    currentPage === page 
                      ? 'bg-primary text-on-primary font-bold shadow-md' 
                      : 'hover:bg-surface-container-lowest text-on-surface'
                  }`}
                >
                  {page}
                </button>
              </React.Fragment>
          ))}

          <button 
            onClick={() => currentPage < totalPages && setCurrentPage(prev => prev + 1)}
            disabled={currentPage === totalPages}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-lowest text-on-surface-variant disabled:opacity-50 transition-all"
          >
            <ChevronRight size={20} />
          </button>
        </nav>
      </footer>

      <AddMaterialModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={(newMat: any) => {
          updateMaterials([{ 
            ...newMat, 
            id: `mtr-${Date.now()}`,
            stockStatus: '充足' 
          }, ...MATERIAL_CATALOG]);
          toast.success(`新材料 ${newMat.name} 已成功添加到库中`);
          setIsAddModalOpen(false);
        }}
      />
      <AddMaterialModal 
        isOpen={Boolean(editMaterial)} 
        onClose={() => setEditMaterial(null)} 
        initialData={editMaterial}
        onAdd={(updatedMat: any) => {
          updateMaterials(MATERIAL_CATALOG.map(m => m.id === updatedMat.id ? { ...m, ...updatedMat } : m));
          toast.success(`材料 ${updatedMat.name} 的修改已保存`);
          setEditMaterial(null);
          // Update drawer if opened
          if (detailMaterial?.id === updatedMat.id) {
            setDetailMaterial({ ...detailMaterial, ...updatedMat });
          }
        }}
        isEdit
      />
      <MaterialDetailDrawer
        isOpen={Boolean(detailMaterial)}
        material={detailMaterial}
        onClose={() => setDetailMaterial(null)}
        onEdit={() => setEditMaterial(detailMaterial)}
        onReplenish={(material) => {
          setDetailMaterial(null);
          setReplenishItem({
            id: material.id,
            name: material.name,
            sku: material.sku,
            image: material.image,
            location: material.location,
            remainValue: material.stockValue,
            remainUnit: material.stockUnit,
            thresholdValue: Math.ceil(Number(material.stockValue || 0) * 1.8),
            thresholdUnit: material.stockUnit,
            supplier: material.supplier,
            urgent: String(material.stockStatus).includes('补') || String(material.stockStatus).includes('闇')
          });
        }}
      />
      <ReplenishmentModal item={replenishItem} onClose={() => setReplenishItem(null)} />
    </>
  );
}

function MaterialCard({ onOpenDetail, title, desc, category, sku, status, statusColor, statusDot, price, image, swatchBg, badge, badgeColor, catColor, catBg, rotate }: any) {
  return (
    <div 
      onClick={onOpenDetail}
      className="bg-surface-lowest rounded-lg overflow-hidden shadow-lg shadow-black/5 flex flex-col h-[420px] transition-transform hover:-translate-y-1 group cursor-pointer border border-outline-variant/20"
    >
      <div className="relative h-56 bg-surface-container-low overflow-visible p-4 flex items-center justify-center">
        <img className={`object-cover w-48 h-48 rounded-lg transform ${rotate} group-hover:rotate-0 transition-transform shadow-md`} src={image} alt={title} />
        {badge && (
          <span className={`absolute top-4 left-4 px-3 py-1 ${badgeColor} text-[10px] font-bold rounded-full tracking-wide`}>{badge}</span>
        )}
        <div className="absolute -bottom-4 right-6 w-12 h-12 rounded-full border-4 border-surface-lowest shadow-sm overflow-hidden bg-surface-container">
          <div className={`w-full h-full ${swatchBg}`} title="Color Swatch"></div>
        </div>
      </div>
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <span className={`text-[10px] font-bold ${catColor} px-2 py-0.5 ${catBg} rounded-full`}>{category}</span>
          <span className="text-[10px] font-mono text-on-surface-variant">{sku}</span>
        </div>
        <h3 className="text-xl font-bold text-on-surface mb-1">{title}</h3>
        <p className="text-xs text-on-surface-variant mb-4">{desc}</p>
        <div className="mt-auto flex justify-between items-end">
          <div>
            <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">库存状态</p>
            <div className="flex items-center gap-1.5 mt-1">
              <div className={`w-2 h-2 rounded-full ${statusDot}`}></div>
              <span className={`text-sm font-bold ${statusColor}`}>{status}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">价格</p>
            <p className="text-lg font-extrabold text-primary">{price}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddMaterialModal({ isOpen, onClose, onAdd, initialData, isEdit }: { isOpen: boolean; onClose: () => void; onAdd: (item: any) => void; initialData?: any; isEdit?: boolean }) {
  const [formData, setFormData] = useState({ name: '', category: '', sku: '', price: '', stock: '', desc: '', materialSpec: '', weightSpec: '' });
  const [imageUrl, setImageUrl] = useState('');

  React.useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        category: initialData.category || '',
        sku: initialData.sku || '',
        price: initialData.purchasePrice?.toString() || '',
        stock: initialData.stockValue?.toString() || '',
        desc: initialData.description || initialData.note || '',
        materialSpec: initialData.materialSpec || '',
        weightSpec: initialData.weightSpec || ''
      });
      setImageUrl(initialData.image || '');
    } else {
      setFormData({ name: '', category: '', sku: '', price: '', stock: '', desc: '', materialSpec: '', weightSpec: '' });
      setImageUrl('');
    }
  }, [initialData, isOpen]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setImageUrl(url);
      toast.success('图片上传成功');
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
          />
          <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full max-w-4xl bg-surface dark:bg-surface-container-low rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden pointer-events-auto border border-outline-variant/30 relative"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-secondary/20 to-tertiary/20 blur-xl opacity-50 z-[-1]"></div>

              <div className="relative px-8 py-8 border-b border-outline-variant/20 flex items-center justify-between bg-gradient-to-r from-zinc-50 to-white dark:from-zinc-800/50 dark:to-zinc-900">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary-container flex items-center justify-center text-on-primary shadow-lg shadow-primary/20">
                    <Plus size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-extrabold text-on-surface font-headline tracking-tight">{isEdit ? '编辑物料' : '添加新材料'}</h2>
                    <p className="text-sm text-on-surface-variant mt-1">{isEdit ? '修改现有物料的规格与细节' : '将新的物料注册到系统库中，完善您的库存体系'}</p>
                  </div>
                </div>
                <button 
                  onClick={onClose}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-all active:scale-95"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8">
                <form className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                        <ImageIcon size={14} /> 物料图片
                      </label>
                      <label className="w-full h-56 rounded-2xl border-2 border-dashed border-outline-variant bg-surface-container-low flex flex-col items-center justify-center text-on-surface-variant hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer group relative overflow-hidden block">
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                        {imageUrl ? (
                          <img src={imageUrl} alt="preview" className="w-full h-full object-cover" />
                        ) : (
                          <>
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="w-14 h-14 rounded-full bg-surface-lowest flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-md relative z-10">
                              <Upload size={24} className="text-primary" />
                            </div>
                            <p className="text-base font-bold text-on-surface relative z-10">点击或拖拽上传图片</p>
                            <p className="text-xs mt-2 opacity-70 relative z-10">支持 JPG, PNG, WEBP</p>
                          </>
                        )}
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">物理规格登记</label>
                        <input 
                          type="text" 
                          placeholder="如: 5股, 10mm" 
                          value={formData.materialSpec}
                          onChange={e => setFormData({...formData, materialSpec: e.target.value})}
                          className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">重量规格</label>
                        <input 
                          type="text" 
                          placeholder="如: 50g/团" 
                          value={formData.weightSpec}
                          onChange={e => setFormData({...formData, weightSpec: e.target.value})}
                          className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                        <Tag size={14} /> 物料名称 <span className="text-error">*</span>
                      </label>
                      <input 
                        type="text" 
                        placeholder="输入物料名称" 
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                          <Box size={14} /> 分类 <span className="text-error">*</span>
                        </label>
                        <select 
                          value={formData.category}
                          onChange={e => setFormData({...formData, category: e.target.value})}
                          className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface appearance-none"
                        >
                          <option value="">选择分类</option>
                          <option value="毛线">毛线</option>
                          <option value="拼豆">拼豆</option>
                          <option value="辅料">辅料</option>
                          <option value="工具">工具</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">SKU 编码</label>
                        <input 
                          type="text" 
                          placeholder="自动生成或输入" 
                          value={formData.sku}
                          onChange={e => setFormData({...formData, sku: e.target.value})}
                          className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm font-mono text-on-surface"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                          <DollarSign size={14} /> 单价 (¥)
                        </label>
                        <input 
                          type="number" 
                          placeholder="0.00" 
                          value={formData.price}
                          onChange={e => setFormData({...formData, price: e.target.value})}
                          className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">初始库存</label>
                        <input 
                          type="number" 
                          placeholder="0" 
                          value={formData.stock}
                          onChange={e => setFormData({...formData, stock: e.target.value})}
                          className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                        <FileText size={14} /> 描述说明
                      </label>
                      <textarea 
                        rows={3}
                        value={formData.desc}
                        onChange={e => setFormData({...formData, desc: e.target.value})}
                        className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface resize-none"
                      ></textarea>
                    </div>
                  </div>
                </form>
              </div>

              <div className="px-8 py-6 border-t border-outline-variant/20 bg-surface-container-lowest dark:bg-surface-container flex justify-end gap-4">
                <button 
                  onClick={onClose}
                  className="px-6 py-3 rounded-full font-bold text-sm text-on-surface-variant hover:bg-surface-container transition-colors"
                >
                  取消
                </button>
                <button 
                  onClick={() => {
                    if (!formData.name || !formData.category) return toast.error('请输入名称并选择分类');
                    onAdd({
                      ...(initialData || {}),
                      name: formData.name,
                      category: formData.category,
                      sku: formData.sku || `SKU-${Date.now()}`,
                      purchasePrice: Number(formData.price) || 0,
                      retailPrice: Number(formData.price) || 0,
                      origin: '未知产地',
                      colorHex: '#ffffff',
                      note: formData.desc,
                      stockValue: Number(formData.stock) || 0,
                      stockUnit: initialData ? initialData.stockUnit : (UNIT_MAP[formData.name as keyof typeof UNIT_MAP] || '个'),
                      image: imageUrl || initialData?.image,
                      description: formData.desc,
                      materialSpec: formData.materialSpec || '无说明',
                      weightSpec: formData.weightSpec || '无说明'
                    });
                  }}
                  className="px-8 py-3 bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-full font-bold text-sm shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  {isEdit ? '保存修改' : '保存材料'}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
