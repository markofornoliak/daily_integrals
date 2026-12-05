import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import { utcDateKey } from './lib/date'
import { stripBasePath } from './lib/basePath'

export function mountApp(root: HTMLElement): void {
  const app = <StrictMode><App /></StrictMode>
  if (stripBasePath(window.location.pathname) === '/' && root.dataset.prerenderDay === utcDateKey()) {
    hydrateRoot(root, app)
  } else {
    createRoot(root).render(app)
  }
}
