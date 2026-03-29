import React, { useState } from 'react';
import { Search, Plus, ChevronLeft, ChevronRight, Bell, X, Upload, Image as ImageIcon, Palette, Tag, Box, DollarSign, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';
import { motion, AnimatePresence } from 'motion/react';

export default function Inventory() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  return (
    <>
      <header className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-3xl font-extrabold text-on-surface tracking-tight mb-1 font-headline">商品管理 / 材料库</h2>
          <p className="text-on-surface-variant font-medium text-sm">手工材料库共 1,284 件物品</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={20} />
            <input className="w-80 pl-12 pr-6 py-3 bg-surface-container-low border-none rounded-sm focus:ring-0 focus:border-primary transition-all text-sm font-body text-on-surface placeholder:text-on-surface-variant/50" placeholder="搜索材料 ID 或名称..." type="text"/>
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
          <div className="flex items-center gap-3 ml-2 bg-surface-container-low px-4 py-2 rounded-full border border-outline-variant">
            <div className="text-right">
              <p className="text-xs font-bold text-on-surface leading-none">管理员</p>
              <p className="text-[10px] text-on-surface-variant mt-1">云端工坊</p>
            </div>
            <img alt="管理员头像" className="w-8 h-8 rounded-full border-2 border-primary/20 object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" />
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
        {/* Material Card 1 */}
        <MaterialCard 
          title="樱花粉牛奶棉" 
          desc="优质5股牛奶棉，质地柔软" 
          category="毛线 / WOOL" 
          sku="SN-2024001" 
          status="充足 85g" 
          statusColor="text-emerald-600" 
          statusDot="bg-emerald-500" 
          price="¥ 12.50" 
          image="https://images.unsplash.com/photo-1584031402281-224cb4e51485?auto=format&fit=crop&q=80&w=300" 
          swatchBg="bg-[#fddde6]" 
          badge="新品上架" 
          badgeColor="bg-amber-400 text-amber-900" 
          catColor="text-primary" 
          catBg="bg-pink-100" 
          rotate="-rotate-6" 
        />
        {/* Material Card 2 */}
        <MaterialCard 
          title="马卡龙绿拼豆" 
          desc="环保型5mm拼豆，适用于创意手工" 
          category="拼豆 / BEADS" 
          sku="SN-2024042" 
          status="低库存 1.2kg" 
          statusColor="text-on-surface" 
          statusDot="bg-amber-400" 
          price="¥ 45.00" 
          image="https://images.unsplash.com/photo-1584441454242-708078696803?auto=format&fit=crop&q=80&w=300" 
          swatchBg="bg-[#e8f5e9]" 
          catColor="text-amber-600" 
          catBg="bg-amber-100" 
          rotate="rotate-3" 
        />
        {/* Material Card 3 */}
        <MaterialCard 
          title="暖阳橙扭扭棒" 
          desc="超蓬松30cm扭扭棒，100根装" 
          category="扭扭棒 / STEMS" 
          sku="SN-2023189" 
          status="缺货 0件" 
          statusColor="text-red-600" 
          statusDot="bg-red-600" 
          price="¥ 8.80" 
          image="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300" 
          swatchBg="bg-[#fbe9e7]" 
          catColor="text-orange-600" 
          catBg="bg-orange-100" 
          rotate="-rotate-2" 
        />
        {/* Material Card 4 */}
        <MaterialCard 
          title="薰衣草紫粘土" 
          desc="无毒超轻粘土，24小时自然风干" 
          category="超轻粘土 / CLAY" 
          sku="SN-2024103" 
          status="充足 12盒" 
          statusColor="text-on-surface" 
          statusDot="bg-emerald-500" 
          price="¥ 5.00" 
          image="https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=300" 
          swatchBg="bg-[#f3e5f5]" 
          badge="新品上架" 
          badgeColor="bg-amber-400 text-amber-900" 
          catColor="text-primary" 
          catBg="bg-pink-100" 
          rotate="rotate-6" 
        />
        {/* Material Card 5 */}
        <MaterialCard 
          title="奶油黄粗毛线" 
          desc="粗毛线，非常适合编织冬季毯子" 
          category="毛线 / WOOL" 
          sku="SN-2024005" 
          status="低库存 2团" 
          statusColor="text-on-surface" 
          statusDot="bg-amber-400" 
          price="¥ 38.00" 
          image="https://images.unsplash.com/photo-1605281317010-fe5ffe798166?auto=format&fit=crop&q=80&w=300" 
          swatchBg="bg-[#fff9c4]" 
          catColor="text-primary" 
          catBg="bg-pink-100" 
          rotate="rotate-2" 
        />
      </div>
      {/* Pagination */}
      <footer className="mt-16 flex justify-center">
        <nav className="flex items-center gap-2 p-2 bg-surface-container-low rounded-full">
          <button 
            onClick={() => toast.info('已经是第一页了')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-lowest text-on-surface-variant transition-all"
          >
            <ChevronLeft size={20} />
          </button>
          <button className="w-10 h-10 flex items-center justify-center rounded-full bg-primary text-on-primary font-bold shadow-md">1</button>
          <button 
            onClick={() => toast.success('已切换至第 2 页')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-lowest text-on-surface font-medium transition-all"
          >2</button>
          <button 
            onClick={() => toast.success('已切换至第 3 页')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-lowest text-on-surface font-medium transition-all"
          >3</button>
          <span className="px-2 text-on-surface-variant">...</span>
          <button 
            onClick={() => toast.success('已切换至第 12 页')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-lowest text-on-surface font-medium transition-all"
          >12</button>
          <button 
            onClick={() => toast.success('已切换至下一页')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-lowest text-on-surface-variant transition-all"
          >
            <ChevronRight size={20} />
          </button>
        </nav>
      </footer>

      <AddMaterialModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
    </>
  );
}

function MaterialCard({ title, desc, category, sku, status, statusColor, statusDot, price, image, swatchBg, badge, badgeColor, catColor, catBg, rotate }: any) {
  return (
    <div 
      onClick={() => toast.success(`已查看详情: ${title}`)}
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

function AddMaterialModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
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
              {/* Subtle glow effect behind modal */}
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-secondary/20 to-tertiary/20 blur-xl opacity-50 z-[-1]"></div>

              {/* Header */}
              <div className="relative px-8 py-8 border-b border-outline-variant/20 flex items-center justify-between bg-gradient-to-r from-zinc-50 to-white dark:from-zinc-800/50 dark:to-zinc-900">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary-container flex items-center justify-center text-on-primary shadow-lg shadow-primary/20">
                    <Plus size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-extrabold text-on-surface font-headline tracking-tight">添加新材料</h2>
                    <p className="text-sm text-on-surface-variant mt-1">将新的物料注册到系统库中，完善您的库存体系</p>
                  </div>
                </div>
                <button 
                  onClick={onClose}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-all active:scale-95"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-8">
                <form className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Column: Image & Color */}
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                        <ImageIcon size={14} /> 物料图片
                      </label>
                      <div className="w-full h-56 rounded-2xl border-2 border-dashed border-outline-variant bg-surface-container-low flex flex-col items-center justify-center text-on-surface-variant hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer group relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="w-14 h-14 rounded-full bg-surface-lowest flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-md relative z-10">
                          <Upload size={24} className="text-primary" />
                        </div>
                        <p className="text-base font-bold text-on-surface relative z-10">点击或拖拽上传图片</p>
                        <p className="text-xs mt-2 opacity-70 relative z-10">支持 JPG, PNG, WEBP (最大 5MB)</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                        <Palette size={14} /> 颜色属性
                      </label>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full border-4 border-surface-container-low bg-[#fddde6] shadow-inner cursor-pointer hover:scale-105 transition-transform"></div>
                        <input 
                          type="text" 
                          placeholder="例如: 樱花粉 / #fddde6" 
                          className="flex-1 bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface placeholder:text-on-surface-variant/50"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Details */}
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                        <Tag size={14} /> 物料名称 <span className="text-error">*</span>
                      </label>
                      <input 
                        type="text" 
                        placeholder="输入物料名称" 
                        className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface placeholder:text-on-surface-variant/50"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                          <Box size={14} /> 分类 <span className="text-error">*</span>
                        </label>
                        <select className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface appearance-none">
                          <option value="">选择分类</option>
                          <option value="wool">毛线 / WOOL</option>
                          <option value="beads">拼豆 / BEADS</option>
                          <option value="stems">扭扭棒 / STEMS</option>
                          <option value="clay">超轻粘土 / CLAY</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">
                          SKU 编码
                        </label>
                        <input 
                          type="text" 
                          placeholder="自动生成或输入" 
                          className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm font-mono text-on-surface placeholder:text-on-surface-variant/50"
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
                          step="0.01"
                          className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface placeholder:text-on-surface-variant/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">
                          初始库存
                        </label>
                        <input 
                          type="number" 
                          placeholder="0" 
                          className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface placeholder:text-on-surface-variant/50"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                        <FileText size={14} /> 描述说明
                      </label>
                      <textarea 
                        placeholder="添加物料的详细描述、规格、用途等..." 
                        rows={3}
                        className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface placeholder:text-on-surface-variant/50 resize-none"
                      ></textarea>
                    </div>
                  </div>
                </form>
              </div>

              {/* Footer */}
              <div className="px-8 py-6 border-t border-outline-variant/20 bg-surface-container-lowest dark:bg-surface-container flex justify-end gap-4">
                <button 
                  onClick={onClose}
                  className="px-6 py-3 rounded-full font-bold text-sm text-on-surface-variant hover:bg-surface-container transition-colors"
                >
                  取消
                </button>
                <button 
                  onClick={() => {
                    toast.success('新材料已成功添加到库中');
                    onClose();
                  }}
                  className="px-8 py-3 bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-full font-bold text-sm shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  保存材料
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
