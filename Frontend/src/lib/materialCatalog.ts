import { MATERIAL_NAMES, materialImage } from './materialImage';

export type MaterialCategory = '毛线' | '拼豆' | '工具' | '花艺' | '配件';
export type StockStatus = '充足' | '低库存' | '需补货';

export interface MaterialCatalogItem {
  id: string;
  name: string;
  sku: string;
  category: MaterialCategory;
  image: string;
  colorHex: string;
  description: string;
  supplier: string;
  stockValue: number;
  stockUnit: string;
  stockStatus: StockStatus;
  purchasePrice: number;
  retailPrice: number;
  materialSpec: string;
  origin: string;
  weightSpec: string;
  note: string;
  location?: string;
}

const COLOR_POOL = ['#EF6B44', '#AB2C5D', '#FEB300', '#FFB7C5', '#6FB1FF', '#7BC67B', '#C98EEA', '#7F8C8D'];
const SUPPLIERS = ['雅织工坊', '苏澜材料中心', '云边手作供应社', '星尘配件实验室'];
const ORIGINS = ['江苏 苏州', '浙江 杭州', '广东 深圳', '上海 青浦'];

function inferCategory(name: string): MaterialCategory {
  if (name.includes('线') || name.includes('棉')) return '毛线';
  if (name.includes('拼豆') || name.includes('立豆')) return '拼豆';
  if (name.includes('花艺') || name.includes('石膏花芯') || name.includes('扭扭棒')) return '花艺';
  if (name.includes('剪刀') || name.includes('枪') || name.includes('针') || name.includes('带线器')) return '工具';
  return '配件';
}

function buildDescription(name: string, category: MaterialCategory): string {
  if (category === '毛线') return `${name} 适合钩织、编织和软装饰品制作，强调触感和色泽稳定性。`;
  if (category === '拼豆') return `${name} 用于拼豆造型、热熔定型和图案组合，适合高频入库与快速识别。`;
  if (category === '花艺') return `${name} 主要服务花艺造型、骨架定型和创意装饰，通常与辅材组合使用。`;
  if (category === '工具') return `${name} 负责切割、固定、压制或辅助定位，影响现场作业效率。`;
  return `${name} 常用于包装、连接、点缀和成品收纳，是工作台高频消耗型辅材。`;
}

export const UNIT_MAP: Record<string, string> = {
  '不织布': '包',
  '冰条线': '个',
  '卡头平口袋': '套',
  '带线器': '个',
  '扭扭棒': '把',
  '扭扭棒直板夹': '把',
  '拼豆板': '张',
  '拼豆熨烫布': '张',
  '拼豆熨烫机': '台',
  '拼豆盘': '个',
  '拼豆豆子': '颗',
  '拼豆针': '支',
  '棒针': '根',
  '热熔枪': '把',
  '牛奶棉': '坨',
  '石膏花芯': '捆',
  '立豆盘': '个',
  '翘头剪刀': '把',
  '背胶磁铁': '个',
  '花艺杆': '根',
  '花艺胶带': '卷',
  '记号扣': '个',
  '边夹': '个',
  '透色星星挂件': '个',
  '钩针': '支'
};

function buildStock(index: number, category: MaterialCategory, name: string): { value: number; unit: string; status: StockStatus } {
  const statusMod = index % 6;
  const status: StockStatus = statusMod === 0 ? '需补货' : statusMod <= 2 ? '低库存' : '充足';
  const unit = UNIT_MAP[name] || '个';

  if (category === '毛线') return { value: 40 + ((index * 11) % 160), unit, status };
  if (category === '拼豆') return { value: 200 + ((index * 97) % 1500), unit, status };
  if (category === '花艺') return { value: 12 + ((index * 3) % 80), unit, status };
  if (category === '工具') return { value: 2 + ((index * 2) % 25), unit, status };
  return { value: 20 + ((index * 5) % 200), unit, status };
}

function buildSpec(category: MaterialCategory): { materialSpec: string; weightSpec: string } {
  if (category === '毛线') return { materialSpec: '100% 棉', weightSpec: '50g/卷' };
  if (category === '拼豆') return { materialSpec: '食品级塑料', weightSpec: '2.6mm' };
  if (category === '花艺') return { materialSpec: '复合纤维', weightSpec: '标准装' };
  if (category === '工具') return { materialSpec: '高碳钢/工程塑料', weightSpec: '单件' };
  return { materialSpec: '混合辅材', weightSpec: '标准规格' };
}

function buildLocation(index: number) {
  return `${String.fromCharCode(65 + (index % 4))}-${String((index % 12) + 1).padStart(2, '0')}`;
}

export const MATERIAL_CATALOG: MaterialCatalogItem[] = MATERIAL_NAMES.map((name, index) => {
  const category = inferCategory(name);
  const stock = buildStock(index, category, name);
  const spec = buildSpec(category);

  return {
    id: `mtr-${String(index + 1).padStart(4, '0')}`,
    name,
    sku: `SKU-${String(2024001 + index)}`,
    category,
    image: materialImage(name),
    colorHex: COLOR_POOL[index % COLOR_POOL.length],
    description: buildDescription(name, category),
    supplier: SUPPLIERS[index % SUPPLIERS.length],
    stockValue: stock.value,
    stockUnit: stock.unit,
    stockStatus: stock.status,
    purchasePrice: Number((6 + ((index * 2.17) % 38)).toFixed(2)),
    retailPrice: Number((18 + ((index * 3.61) % 72)).toFixed(2)),
    materialSpec: spec.materialSpec,
    origin: ORIGINS[index % ORIGINS.length],
    weightSpec: spec.weightSpec,
    note: `${name} 建议单批次使用，避免不同批次出现轻微色差或规格偏差。`,
    location: buildLocation(index),
  };
});

export const MATERIAL_CATEGORY_LABEL: Record<MaterialCategory, string> = {
  毛线: '毛线类',
  拼豆: '串珠类',
  工具: '工具类',
  花艺: '花艺类',
  配件: '配件类',
};
