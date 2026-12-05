import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Navigation } from './components/Navigation'
import { Footer } from './components/Footer'
import { DEFAULT_STATE, loadState, saveState } from './lib/storage'
import { Link, OrbitContext, parseRoute, type OrbitContextValue } from './lib/navigation'
import type { AppState } from './lib/storage'
import { withBasePath } from './lib/basePath'
import HomePage from './pages/HomePage'

const LabPage = lazy(() => import('./pages/LabPage'))
const ProblemPage = lazy(() => import('./pages/ProblemPage'))
const CalculatorPage = lazy(() => import('./pages/CalculatorPage'))
const ArchivePage = lazy(() => import('./pages/ArchivePage'))
const TechniquesPage = lazy(() => import('./pages/TechniquesPage'))
const ReviewPage = lazy(() => import('./pages/ReviewPage'))
const SubmitPage = lazy(() => import('./pages/SubmitPage'))
const ComparePage = lazy(() => import('./pages/ComparePage'))

function pageTitle(route: ReturnType<typeof parseRoute>): string {
  if (route.kind === 'play') return route.slug ? `${route.slug} · ORBIT` : 'A fresh puzzle · ORBIT'
  const titles: Record<string, string> = {
    home: 'Daily calculus and math puzzles · ORBIT', lab: 'Visual Math Lab · ORBIT', calculator: 'Free calculus calculators · ORBIT', archive: 'Daily puzzle archive · ORBIT',
    techniques: 'Math technique map · ORBIT', review: 'Spaced review · ORBIT', submit: 'Submit a verified problem · ORBIT', compare: 'ORBIT feature comparison', 'not-found': 'Not found · ORBIT',
  }
  return titles[route.kind] ?? 'ORBIT · Daily math practice'
}

export default function App() {
  const [path, setPath] = useState(() => `${window.location.pathname}${window.location.search}`)
  const [state, setState] = useState<AppState>(DEFAULT_STATE)
  const [loaded, setLoaded] = useState(false)
  const [online, setOnline] = useState(() => navigator.onLine)
  const navigate = useCallback((to: string) => {
    const target = withBasePath(to)
    if (`${window.location.pathname}${window.location.search}` === target) return
    window.history.pushState({}, '', target)
    setPath(`${window.location.pathname}${window.location.search}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])
  const route = useMemo(() => {
    const url = new URL(path, window.location.origin)
    return parseRoute({ pathname: url.pathname, search: url.search })
  }, [path])
  const updateState = useCallback((updater: AppState | ((current: AppState) => AppState)) => {
    setState((current) => typeof updater === 'function' ? updater(current) : updater)
  }, [])
  const value = useMemo<OrbitContextValue>(() => ({ state, updateState, navigate, route, path, loaded }), [state, updateState, navigate, route, path, loaded])

  useEffect(() => {
    let active = true
    loadState().then((saved) => {
      if (!active) return
      setState(saved)
      setLoaded(true)
    })
    return () => { active = false }
  }, [])
  useEffect(() => { if (loaded) void saveState(state) }, [state, loaded])
  useEffect(() => {
    const pop = () => setPath(`${window.location.pathname}${window.location.search}`)
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
    document.documentElement.style.colorScheme = state.theme
  }, [state.theme])
  useEffect(() => {
    document.title = pageTitle(route)
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonical) canonical.href = `${window.location.origin}${window.location.pathname}`
  }, [route])
  useEffect(() => {
    const onlineChange = () => setOnline(navigator.onLine)
    window.addEventListener('online', onlineChange)
    window.addEventListener('offline', onlineChange)
    return () => {
      window.removeEventListener('online', onlineChange)
      window.removeEventListener('offline', onlineChange)
    }
  }, [])
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    const base = import.meta.env.BASE_URL
    navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => undefined)
  }, [])

  let page
  switch (route.kind) {
    case 'home': page = <HomePage />; break
    case 'lab': page = <LabPage />; break
    case 'play': page = <ProblemPage />; break
    case 'calculator': page = <CalculatorPage />; break
    case 'archive': page = <ArchivePage />; break
    case 'techniques': page = <TechniquesPage />; break
    case 'review': page = <ReviewPage />; break
    case 'submit': page = <SubmitPage />; break
    case 'compare': page = <ComparePage />; break
    case 'not-found': page = <div className="shell not-found"><span className="eyebrow eyebrow-accent">404 · OFF THE MAP</span><h1>There’s no puzzle here.</h1><p className="muted">The page may have moved. Today’s set is always one click away.</p><Link className="button-primary" to="/">Back to ORBIT</Link></div>; break
  }

  return <OrbitContext.Provider value={value}>
    <Navigation />
    {!online && <div className="offline-banner" role="status"><span className="offline-dot" /> Offline mode · today’s puzzles, calculators, and archive are available on this device.</div>}
    <main className={`app-main ${route.kind === 'home' ? 'app-main-home' : ''}`}><Suspense fallback={<div className="shell loading-state">Finding the right page…</div>}>{page}</Suspense></main>
    <Footer />
  </OrbitContext.Provider>
}
