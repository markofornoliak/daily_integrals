import { createContext, useContext, type AnchorHTMLAttributes } from 'react'
import type { AppState } from './storage'
import { stripBasePath, withBasePath } from './basePath'

export type Route =
  | { kind: 'home' }
  | { kind: 'lab' }
  | { kind: 'play'; slug?: string; mode: 'daily' | 'archive' | 'endless' | 'timed' | 'duel' | 'review'; day?: string; topic?: string; seed?: number; tag?: string }
  | { kind: 'calculator'; operation?: string }
  | { kind: 'archive' }
  | { kind: 'techniques'; tag?: string }
  | { kind: 'review' }
  | { kind: 'submit' }
  | { kind: 'compare' }
  | { kind: 'not-found' }

export function parseRoute(location: Pick<Location, 'pathname' | 'search'>): Route {
  const parts = stripBasePath(location.pathname).split('/').filter(Boolean)
  const params = new URLSearchParams(location.search)
  if (parts.length === 0) return { kind: 'home' }
  if (parts[0] === 'lab') return { kind: 'lab' }
  if (parts[0] === 'play') {
    const rawMode = params.get('mode')
    const mode = rawMode === 'archive' || rawMode === 'endless' || rawMode === 'timed' || rawMode === 'duel' || rawMode === 'review' ? rawMode : 'daily'
    return {
      kind: 'play',
      ...(parts[1] ? { slug: decodeURIComponent(parts[1]) } : {}),
      mode,
      ...(params.get('day') ? { day: params.get('day')! } : {}),
      ...(params.get('topic') ? { topic: params.get('topic')! } : {}),
      ...(params.get('seed') ? { seed: Number(params.get('seed')) } : {}),
      ...(params.get('tag') ? { tag: params.get('tag')! } : {}),
    }
  }
  if (parts[0] === 'problem' && parts[1]) return { kind: 'play', slug: decodeURIComponent(parts[1]), mode: 'archive' }
  if (parts[0] === 'calculators') return { kind: 'calculator' }
  if (parts[0] === 'calculator') return { kind: 'calculator', operation: parts[1] }
  if (parts[0] === 'archive') return { kind: 'archive' }
  if (parts[0] === 'techniques') return { kind: 'techniques' }
  if (parts[0] === 'technique' && parts[1]) return { kind: 'techniques', tag: decodeURIComponent(parts[1]).replaceAll('-', ' ') }
  if (parts[0] === 'review') return { kind: 'review' }
  if (parts[0] === 'submit') return { kind: 'submit' }
  if (parts[0] === 'compare') return { kind: 'compare' }
  return { kind: 'not-found' }
}

export interface OrbitContextValue {
  state: AppState
  updateState: (updater: AppState | ((current: AppState) => AppState)) => void
  navigate: (path: string) => void
  route: Route
  path: string
  loaded: boolean
}

export const OrbitContext = createContext<OrbitContextValue | null>(null)

export function useOrbit(): OrbitContextValue {
  const context = useContext(OrbitContext)
  if (!context) throw new Error('useOrbit must be used inside OrbitContext.')
  return context
}

export function Link({ to, className, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  const { navigate } = useOrbit()
  const href = withBasePath(to)
  return <a href={href} className={className} onClick={(event) => {
    props.onClick?.(event)
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    const target = event.currentTarget.target
    const url = new URL(href, window.location.href)
    if (target === '_blank' || url.origin !== window.location.origin || props.download) return
    event.preventDefault()
    navigate(`${url.pathname}${url.search}${url.hash}`)
  }} target={props.target} rel={props.rel} aria-label={props['aria-label']}>
    {children}
  </a>
}
