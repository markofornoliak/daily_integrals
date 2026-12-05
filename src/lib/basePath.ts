const INTERNAL_ORIGIN = 'https://orbit.invalid'

declare global {
  var __ORBIT_BASE_PATH__: string | undefined
}

function defaultBasePath(): string {
  return import.meta.env?.BASE_URL ?? globalThis.__ORBIT_BASE_PATH__ ?? '/'
}

function normalizedBase(basePath: string): string {
  const path = `/${basePath.replace(/^\/+|\/+$/g, '')}/`
  return path === '//' ? '/' : path
}

export function stripBasePath(pathname: string, basePath = defaultBasePath()): string {
  const base = normalizedBase(basePath)
  if (base === '/') return pathname
  const bareBase = base.slice(0, -1)
  if (pathname === bareBase || pathname === base) return '/'
  return pathname.startsWith(base) ? `/${pathname.slice(base.length)}` : pathname
}

export function withBasePath(to: string, basePath = defaultBasePath()): string {
  if (to.startsWith('//') || /^[a-z][a-z\d+.-]*:/i.test(to)) return to
  const url = new URL(to, INTERNAL_ORIGIN)
  const base = normalizedBase(basePath)
  const routePath = stripBasePath(url.pathname, basePath)
  const pathname = base === '/' ? routePath : `${base}${routePath === '/' ? '' : routePath.slice(1)}`
  return `${pathname}${url.search}${url.hash}`
}
