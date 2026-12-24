export function resolveAbsoluteUrl(baseUrl: string, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl || (typeof window === 'undefined' ? '' : window.location.origin)}${clean}`;
}
