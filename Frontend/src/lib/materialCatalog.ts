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
}

const COLOR_POOL = [
  '#EF6B44',
  '#AB2C5D',
  '#FEB300',
  '#FFB7C5',
  '#6FB1FF',
  '#7BC67B',
  '#C98EEA',
  '#7F8C8D'
];

const SUPPLIERS = [
  '雅染工坊 (Ya-Dye Studio)',
  '苏杭丝材中心',
  '云边手作供应商',
  '星尘配件实验室'
];

const ORIGINS = ['江苏 苏州', '浙江 杭州', '广东 深圳', '上海 青浦'];

function inferCategory(name: string): MaterialCategory {
  if (name.includes('线') || name.includes('棉')) return '毛线';
  if (name.includes('拼豆') || name.includes('立豆')) return '拼豆';
  if (name.includes('花艺') || name.includes('扭扭棒') || name.includes('石膏花芯')) return '花艺';
  if (
    name.includes('剪刀') ||
    name.includes('枪') ||
    name.includes('针') ||
    name.includes('夹') ||
    name.includes('带线器')
  ) {
    return '工具';
  }
  return '配件';
}

function buildDescription(name: string, category: MaterialCategory): string {
  if (category === '毛线') return `${name}，手感细腻，适合编织、钩织与软装饰类项目。`;
  if (category === '拼豆') return `${name}，用于拼豆定位、熨烫与图案组合成型。`;
  if (category === '花艺') return `${name}，适用于花艺造型、骨架定型与创意装饰。`;
  if (category === '工具') return `${name}，用于切割、固定、连接等工序，提升制作效率。`;
  return `${name}，常用于包装、点缀、配件连接和成品收纳。`;
}

function buildStock(index: number, category: MaterialCategory): { value: number; unit: string; status: StockStatus } {
  const statusMod = index % 6;
  const status: StockStatus = statusMod === 0 ? '需补货' : statusMod <= 2 ? '低库存' : '充足';

  if (category === '毛线') return { value: 40 + ((index * 11) % 160), unit: 'g', status };
  if (category === '拼豆') return { value: 200 + ((index * 97) % 1500), unit: '颗', status };
  if (category === '花艺') return { value: 12 + ((index * 3) % 80), unit: '包', status };
  if (category === '工具') return { value: 2 + ((index * 2) % 25), unit: '件', status };
  return { value: 20 + ((index * 5) % 200), unit: '个', status };
}

function buildSpec(category: MaterialCategory): { materialSpec: string; weightSpec: string } {
  if (category === '毛线') return { materialSpec: '100% 棉', weightSpec: '50g/卷' };
  if (category === '拼豆') return { materialSpec: '食品级塑料', weightSpec: '2.6mm' };
  if (category === '花艺') return { materialSpec: '复合纤维', weightSpec: '标准装' };
  if (category === '工具') return { materialSpec: '高碳钢/工程塑料', weightSpec: '单件' };
  return { materialSpec: '混合辅材', weightSpec: '标准规格' };
}

export const MATERIAL_CATALOG: MaterialCatalogItem[] = MATERIAL_NAMES.map((name, index) => {
  const category = inferCategory(name);
  const stock = buildStock(index, category);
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
    note: `${name} 建议单批次使用，避免不同批次存在轻微色差。`
  };
});

export const MATERIAL_CATEGORY_LABEL: Record<MaterialCategory, string> = {
  毛线: '毛线类',
  拼豆: '串珠类',
  工具: '工具类',
  花艺: '花艺类',
  配件: '配件类'
};

