import { createElement, StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from '../src/App'
import { utcDateKey } from '../src/lib/date'

export const homePrerenderDay = utcDateKey()

/** Server-render the same initial app tree; the client hydrates this markup on the build day. */
export function renderHomeFallback(): string {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const previousNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const previousBasePath = globalThis.__ORBIT_BASE_PATH__
  globalThis.__ORBIT_BASE_PATH__ = process.env.BASE_PATH || '/'
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { location: { pathname: '/', search: '', origin: 'https://orbit-math.example' } },
  })
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { onLine: true } })
  try {
    return renderToString(createElement(StrictMode, null, createElement(App)))
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow)
    else Reflect.deleteProperty(globalThis, 'window')
    if (previousNavigator) Object.defineProperty(globalThis, 'navigator', previousNavigator)
    else Reflect.deleteProperty(globalThis, 'navigator')
    if (previousBasePath === undefined) Reflect.deleteProperty(globalThis, '__ORBIT_BASE_PATH__')
    else globalThis.__ORBIT_BASE_PATH__ = previousBasePath
  }
}
