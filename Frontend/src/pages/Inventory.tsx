import React from 'react';
import { Search, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

export default function Inventory() {
  return (
    <>
      <header className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-3xl font-extrabold text-on-surface tracking-tight mb-1 font-headline">商品管理 / 材料库</h2>
          <p className="text-zinc-500 font-medium text-sm">手工材料库共 1,284 件物品</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
            <input className="w-80 pl-12 pr-6 py-3 bg-zinc-100 border-none rounded-sm focus:ring-0 focus:border-primary transition-all text-sm font-body" placeholder="搜索材料 ID 或名称..." type="text"/>
            <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-primary group-focus-within:w-full transition-all duration-300"></div>
          </div>
          <button 
            onClick={() => toast.success('已打开新增材料面板')}
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-pink-400 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-[0_12px_32px_-4px_rgba(171,44,93,0.08)] active:scale-95 transition-transform"
          >
            <Plus size={20} /> 新增材料
          </button>
        </div>
      </header>
      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {/* Add New Placeholder Card */}
        <div 
          onClick={() => toast.success('已打开新增材料面板')}
          className="group flex flex-col items-center justify-center border-2 border-dashed border-zinc-200 rounded-lg h-[420px] hover:border-primary/50 hover:bg-white transition-all cursor-pointer"
        >
          <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
            <Plus size={32} />
          </div>
          <p className="mt-4 font-bold text-zinc-700">添加新材料</p>
          <p className="text-xs text-zinc-400 mt-1">将项目注册到库中</p>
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
        <nav className="flex items-center gap-2 p-2 bg-zinc-100 rounded-full">
          <button 
            onClick={() => toast.info('已经是第一页了')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white text-zinc-500 transition-all"
          >
            <ChevronLeft size={20} />
          </button>
          <button className="w-10 h-10 flex items-center justify-center rounded-full bg-primary text-white font-bold shadow-md">1</button>
          <button 
            onClick={() => toast.success('已切换至第 2 页')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white text-on-surface font-medium transition-all"
          >2</button>
          <button 
            onClick={() => toast.success('已切换至第 3 页')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white text-on-surface font-medium transition-all"
          >3</button>
          <span className="px-2 text-zinc-400">...</span>
          <button 
            onClick={() => toast.success('已切换至第 12 页')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white text-on-surface font-medium transition-all"
          >12</button>
          <button 
            onClick={() => toast.success('已切换至下一页')}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white text-zinc-500 transition-all"
          >
            <ChevronRight size={20} />
          </button>
        </nav>
      </footer>
    </>
  );
}

function MaterialCard({ title, desc, category, sku, status, statusColor, statusDot, price, image, swatchBg, badge, badgeColor, catColor, catBg, rotate }: any) {
  return (
    <div 
      onClick={() => toast.success(`已查看详情: ${title}`)}
      className="bg-white rounded-lg overflow-hidden shadow-[0_12px_32px_-4px_rgba(171,44,93,0.08)] flex flex-col h-[420px] transition-transform hover:-translate-y-1 group cursor-pointer"
    >
      <div className="relative h-56 bg-zinc-100 overflow-visible p-4 flex items-center justify-center">
        <img className={`object-cover w-48 h-48 rounded-lg transform ${rotate} group-hover:rotate-0 transition-transform shadow-md`} src={image} alt={title} />
        {badge && (
          <span className={`absolute top-4 left-4 px-3 py-1 ${badgeColor} text-[10px] font-bold rounded-full tracking-wide`}>{badge}</span>
        )}
        <div className="absolute -bottom-4 right-6 w-12 h-12 rounded-full border-4 border-white shadow-sm overflow-hidden bg-pink-100">
          <div className={`w-full h-full ${swatchBg}`} title="Color Swatch"></div>
        </div>
      </div>
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <span className={`text-[10px] font-bold ${catColor} px-2 py-0.5 ${catBg} rounded-full`}>{category}</span>
          <span className="text-[10px] font-mono text-zinc-400">{sku}</span>
        </div>
        <h3 className="text-xl font-bold text-on-surface mb-1">{title}</h3>
        <p className="text-xs text-zinc-500 mb-4">{desc}</p>
        <div className="mt-auto flex justify-between items-end">
          <div>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">库存状态</p>
            <div className="flex items-center gap-1.5 mt-1">
              <div className={`w-2 h-2 rounded-full ${statusDot}`}></div>
              <span className={`text-sm font-bold ${statusColor}`}>{status}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">价格</p>
            <p className="text-lg font-extrabold text-primary">{price}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
