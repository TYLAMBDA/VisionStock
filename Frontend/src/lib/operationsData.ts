import { MATERIAL_CATALOG, MaterialCatalogItem, MaterialCategory } from './materialCatalog';

export type RecognitionStatus = 'success' | 'warning' | 'error';

export interface RecognitionRecord {
  id: string;
  time: string;
  timestamp: number;
  image: string;
  name: string;
  sku: string;
  confidence: number;
  status: RecognitionStatus;
  operator: '自动' | '人工介入';
  quantity: number;
  unit: string;
  batch: string;
  processingSeconds: number;
}

export interface LowStockAlert {
  id: string;
  name: string;
  sku: string;
  category: MaterialCategory;
  remainValue: number;
  remainUnit: string;
  thresholdValue: number;
  thresholdUnit: string;
  location: string;
  urgent: boolean;
  image: string;
}

export interface StocktakeComparisonRow {
  id: string;
  name: string;
  batch: string;
  sysCount: string;
  actualCount: string;
  status: 'loss' | 'surplus' | 'normal';
  statusText: string;
}

const now = new Date();

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function formatDateTime(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function categoryUnit(category: MaterialCategory) {
  if (category === '毛线') return 'g';
  if (category === '拼豆') return '颗';
  if (category === '工具') return '件';
  if (category === '花艺') return '包';
  return '个';
}

function quantityByCategory(item: MaterialCatalogItem, index: number) {
  if (item.category === '毛线') return 30 + ((index * 9) % 120);
  if (item.category === '拼豆') return 150 + ((index * 31) % 1800);
  if (item.category === '工具') return 1 + (index % 12);
  if (item.category === '花艺') return 6 + ((index * 4) % 90);
  return 10 + ((index * 6) % 260);
}

function confidenceAt(index: number) {
  return Number((99 - ((index * 7) % 58)).toFixed(1));
}

function statusFromConfidence(confidence: number): RecognitionStatus {
  if (confidence >= 90) return 'success';
  if (confidence >= 72) return 'warning';
  return 'error';
}

export const RECOGNITION_RECORDS: RecognitionRecord[] = Array.from({ length: MATERIAL_CATALOG.length * 6 }, (_, index) => {
  const item = MATERIAL_CATALOG[index % MATERIAL_CATALOG.length];
  const timestamp = new Date(now.getTime() - index * 37 * 60 * 1000);
  const confidence = confidenceAt(index);
  const status = statusFromConfidence(confidence);
  const unit = categoryUnit(item.category);
  const quantity = quantityByCategory(item, index);

  return {
    id: `rec-${String(index + 1).padStart(4, '0')}`,
    time: formatDateTime(timestamp),
    timestamp: timestamp.getTime(),
    image: item.image,
    name: item.name,
    sku: item.sku,
    confidence,
    status,
    operator: status === 'success' ? '自动' : index % 3 === 0 ? '人工介入' : '自动',
    quantity,
    unit,
    batch: `RK-${timestamp.getFullYear()}${pad(timestamp.getMonth() + 1)}${pad(timestamp.getDate())}-${String((index % 80) + 1).padStart(3, '0')}`,
    processingSeconds: Number((0.45 + ((index * 13) % 11) / 10).toFixed(1))
  };
});

const recognitionSuccess = RECOGNITION_RECORDS.filter((item) => item.status === 'success').length;
const recognitionWarning = RECOGNITION_RECORDS.filter((item) => item.status === 'warning').length;
const recognitionError = RECOGNITION_RECORDS.filter((item) => item.status === 'error').length;

const oneDayAgoTimestamp = now.getTime() - 24 * 60 * 60 * 1000;
const todayRecognition = RECOGNITION_RECORDS.filter((item) => item.timestamp >= oneDayAgoTimestamp).length;

export const HISTORY_SUMMARY = {
  todayTotal: todayRecognition,
  successRate: Number(((recognitionSuccess / RECOGNITION_RECORDS.length) * 100).toFixed(1)),
  manualFixCount: recognitionWarning + recognitionError,
  avgSeconds: Number(
    (RECOGNITION_RECORDS.reduce((acc, item) => acc + item.processingSeconds, 0) / RECOGNITION_RECORDS.length).toFixed(1)
  )
};

export const LOW_STOCK_ALERTS: LowStockAlert[] = MATERIAL_CATALOG.filter((item) => item.stockStatus !== '充足').map((item, index) => {
  const thresholdMultiplier = item.stockStatus === '需补货' ? 2.2 : 1.6;
  const thresholdValue = Math.ceil(item.stockValue * thresholdMultiplier);

  return {
    id: item.id,
    name: item.name,
    sku: item.sku,
    category: item.category,
    remainValue: item.stockValue,
    remainUnit: item.stockUnit,
    thresholdValue,
    thresholdUnit: item.stockUnit,
    location: `${String.fromCharCode(65 + (index % 4))}-${String((index % 12) + 1).padStart(2, '0')}`,
    urgent: item.stockStatus === '需补货',
    image: item.image
  };
});

const categoryCounts = MATERIAL_CATALOG.reduce<Record<MaterialCategory, number>>(
  (acc, item) => {
    acc[item.category] += 1;
    return acc;
  },
  { 毛线: 0, 拼豆: 0, 工具: 0, 花艺: 0, 配件: 0 }
);

export const CATEGORY_DISTRIBUTION = [
  { name: '毛线', value: categoryCounts.毛线, color: '#ab2c5d' },
  { name: '拼豆', value: categoryCounts.拼豆, color: '#feb300' },
  { name: '花艺', value: categoryCounts.花艺, color: '#ef6b44' },
  { name: '工具/配件', value: categoryCounts.工具 + categoryCounts.配件, color: '#e2e2e2' }
];

function percentage(value: number, total: number) {
  if (!total) return 0;
  return Number(((value / total) * 100).toFixed(1));
}

export const CATEGORY_DISTRIBUTION_PERCENT = CATEGORY_DISTRIBUTION.map((item) => ({
  ...item,
  percent: percentage(item.value, MATERIAL_CATALOG.length)
}));

const totalInventoryValue = MATERIAL_CATALOG.reduce((acc, item) => acc + item.stockValue * item.purchasePrice, 0);
const lowStockCount = LOW_STOCK_ALERTS.length;
const urgentLowStockCount = LOW_STOCK_ALERTS.filter((item) => item.urgent).length;

export const MONITORING_SUMMARY = {
  materialCount: MATERIAL_CATALOG.length,
  totalInventoryValue: Math.round(totalInventoryValue),
  turnoverRate: Number((2.8 + MATERIAL_CATALOG.length * 0.06).toFixed(1)),
  lowStockCount,
  urgentLowStockCount
};

export const TREND_14_DAYS = Array.from({ length: 14 }, (_, i) => {
  const inbound = 40 + ((i * 17) % 65);
  const outbound = 25 + ((i * 19) % 58);
  return {
    label: `${pad(now.getMonth() + 1)}/${pad(Math.max(1, now.getDate() - (13 - i)))}`,
    inbound,
    outbound,
    value: inbound - Math.floor(outbound / 2)
  };
});

export const STOCKTAKE_COMPARISONS: StocktakeComparisonRow[] = MATERIAL_CATALOG.slice(0, 16).map((item, index) => {
  const sys = item.stockValue;
  const diff = [-8, -5, -3, 0, 2, 4, 7][index % 7];
  const actual = Math.max(0, sys + diff);
  const status: 'loss' | 'surplus' | 'normal' = diff < 0 ? 'loss' : diff > 0 ? 'surplus' : 'normal';
  const statusText =
    status === 'normal'
      ? '正常'
      : status === 'loss'
      ? `盘亏 ${diff}${item.stockUnit}`
      : `盘盈 +${diff}${item.stockUnit}`;

  return {
    id: item.id,
    name: item.name,
    batch: `SK-${now.getFullYear()}${pad(now.getMonth() + 1)}-${String(index + 1).padStart(3, '0')}`,
    sysCount: `${sys}${item.stockUnit}`,
    actualCount: `${actual}${item.stockUnit}`,
    status,
    statusText
  };
});

const stocktakeDiffRows = STOCKTAKE_COMPARISONS.filter((item) => item.status !== 'normal').length;
export const STOCKTAKE_SUMMARY = {
  owner: '张立功 (工号: 8829)',
  startTime: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} 09:00`,
  progress: Number((65 + (MATERIAL_CATALOG.length % 18)).toFixed(0)),
  diffRows: stocktakeDiffRows
};

export const ANALYTICS_TREND = Array.from({ length: 7 }, (_, i) => {
  const day = i * 5 + 1;
  return {
    name: `${now.getMonth() + 1}月${day}日`,
    inbound: 1800 + ((i * 913) % 3200),
    outbound: 1200 + ((i * 731) % 2600)
  };
});

const topConsumed = MATERIAL_CATALOG.map((item, index) => ({
  name: item.name,
  value: 120 + ((index * 77) % 880)
}))
  .sort((a, b) => b.value - a.value)
  .slice(0, 5);

const topMax = Math.max(...topConsumed.map((item) => item.value), 1);
export const TOP_CONSUMED = topConsumed.map((item, index) => ({
  rank: index + 1,
  name: item.name,
  value: `${item.value} 单位`,
  percent: `${Math.round((item.value / topMax) * 100)}%`
}));

export const ANALYTICS_SUMMARY = {
  totalInventoryValue: Math.round(totalInventoryValue),
  monthlyTurnover: Number((MONITORING_SUMMARY.turnoverRate + 0.4).toFixed(1)),
  aiAccuracy: HISTORY_SUMMARY.successRate,
  lowStockWarnings: lowStockCount,
  scanTotal: RECOGNITION_RECORDS.length,
  autoSuccessRate: Number(((recognitionSuccess / RECOGNITION_RECORDS.length) * 100).toFixed(1)),
  manualReviewRate: Number((((recognitionWarning + recognitionError) / RECOGNITION_RECORDS.length) * 100).toFixed(1)),
  failedRate: Number(((recognitionError / RECOGNITION_RECORDS.length) * 100).toFixed(1))
};

export const AI_INSIGHTS = [
  {
    title: `物料：${LOW_STOCK_ALERTS[0]?.name ?? '牛奶棉'}`,
    badge: '高危',
    badgeColor: 'bg-amber-500',
    desc: `该物料库存已降至阈值以下，预计 3 天内断货。建议本周补货 ${LOW_STOCK_ALERTS[0] ? LOW_STOCK_ALERTS[0].thresholdValue - LOW_STOCK_ALERTS[0].remainValue : 20} ${LOW_STOCK_ALERTS[0]?.remainUnit ?? '件'}。`
  },
  {
    title: '策略：季节性备货提醒',
    badge: '建议',
    badgeColor: 'bg-emerald-500',
    desc: `结合过去 30 天识别记录与领用趋势，建议对毛线类和花艺类各提高 15% 安全库存。`
  }
];
