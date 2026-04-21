import { appAsset } from './assets';

export const MATERIAL_NAMES = [
  '不织布',
  '冰条线',
  '卡头平口袋',
  '带线器',
  '扭扭棒',
  '扭扭棒直板夹',
  '拼豆板',
  '拼豆熨烫布',
  '拼豆熨烫机',
  '拼豆盘',
  '拼豆豆子',
  '拼豆针',
  '棒针',
  '热熔枪',
  '牛奶棉',
  '石膏花芯',
  '立豆盘',
  '翘头剪刀',
  '背胶磁铁',
  '花艺杆',
  '花艺胶带',
  '记号扣',
  '边夹',
  '透色星星挂件',
  '钩针'
] as const;

const MATERIAL_SET = new Set<string>(MATERIAL_NAMES);
const DEFAULT_MATERIAL = '牛奶棉';

export function materialImage(name: string): string {
  const resolvedName = MATERIAL_SET.has(name) ? name : DEFAULT_MATERIAL;
  return appAsset(`materials/${encodeURIComponent(resolvedName)}.jpg`);
}
