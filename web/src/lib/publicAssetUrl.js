export function publicAssetUrl(path) {
  if (typeof path !== 'string' || path.length === 0) return path;
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|data:|blob:)/i.test(path)) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}
