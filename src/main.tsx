import './styles.css'
import { stripBasePath } from './lib/basePath'

const root = document.getElementById('root')
if (!root) throw new Error('Missing application root.')
const appRoot = root

let started = false
let quietTimer = 0
let fallbackTimer = 0
let lcpObserver: PerformanceObserver | undefined

function startApp(): void {
  if (started) return
  started = true
  window.clearTimeout(quietTimer)
  window.clearTimeout(fallbackTimer)
  lcpObserver?.disconnect()
  void import('./mount').then(({ mountApp }) => mountApp(appRoot))
}

const prerenderedHomeIsCurrent = stripBasePath(window.location.pathname) === '/' && root.dataset.prerenderDay === new Date().toISOString().slice(0, 10)
if (!prerenderedHomeIsCurrent) {
  window.requestAnimationFrame(startApp)
} else if (typeof PerformanceObserver !== 'undefined' && PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint')) {
  lcpObserver = new PerformanceObserver((entries) => {
    if (entries.getEntries().length === 0) return
    window.clearTimeout(quietTimer)
    // Keep React's startup work off the LCP paint; the static links already work.
    quietTimer = window.setTimeout(startApp, Math.max(250, 1800 - window.performance.now()))
  })
  lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true })
  fallbackTimer = window.setTimeout(startApp, 3500)
} else {
  window.setTimeout(startApp, 2200)
}
