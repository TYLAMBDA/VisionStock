const BASE_URL = import.meta.env.BASE_URL || '/';

function joinBase(path: string) {
  const normalizedBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
  const normalizedPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}

export function appAsset(path: string) {
  return joinBase(path);
}

export const USER_AVATAR = appAsset('materials/用户头像.webp');
export const SITE_LOGO = appAsset('materials/网站logo.jpg');
