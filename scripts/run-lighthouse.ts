import { existsSync, readdirSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'

function playwrightChrome(): string | undefined {
  const cache = process.env.PLAYWRIGHT_BROWSERS_PATH
  const browserRoot = !cache || cache === '0'
    ? cache === '0' ? path.resolve('node_modules/playwright-core/.local-browsers') : path.join(os.homedir(), '.cache', 'ms-playwright')
    : cache
  if (!existsSync(browserRoot)) return undefined

  const candidates = readdirSync(browserRoot)
    .filter((name) => /^chromium-\d+$/.test(name))
    .sort((a, b) => Number(b.match(/\d+$/)?.[0]) - Number(a.match(/\d+$/)?.[0]))
    .flatMap((name) => [
      path.join(browserRoot, name, 'chrome-linux64', 'chrome'),
      path.join(browserRoot, name, 'chrome-linux', 'chrome'),
    ])
  return candidates.find(existsSync)
}

const env = { ...process.env }
if (!env.CHROME_PATH) {
  const browser = playwrightChrome()
  if (browser) {
    env.CHROME_PATH = browser
    console.log(`Lighthouse Chrome: ${browser}`)
  }
}

const executable = path.resolve('node_modules', '.bin', process.platform === 'win32' ? 'lhci.cmd' : 'lhci')
const child = spawn(executable, ['autorun'], {
  stdio: 'inherit',
  env,
  shell: process.platform === 'win32',
})
child.on('error', (error) => {
  console.error(`Could not start Lighthouse CI: ${error.message}`)
  process.exitCode = 1
})
child.on('exit', (code, signal) => {
  process.exitCode = code ?? (signal ? 1 : 0)
})
