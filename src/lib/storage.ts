import type { Topic } from '../data/types'

export type PlayMode = 'daily' | 'archive' | 'endless' | 'timed' | 'duel' | 'review'

export interface AttemptRecord {
  problemId: string
  date: string
  mode: PlayMode
  correct: boolean
  answer: string
  elapsedMs: number
}

export interface ReviewItem {
  dueAt: number
  intervalDays: number
  repetitions: number
  ease: number
  missedAt: number
}

export interface TechniqueRecord {
  attempts: number
  correct: number
}

export interface AppState {
  schemaVersion: 1
  attempts: AttemptRecord[]
  dailyCompleted: Record<string, string[]>
  streak: { current: number; best: number; freezeTokens: number; lastCompletedDate: string | null }
  ratings: Record<Topic, number>
  review: Record<string, ReviewItem>
  techniques: Record<string, TechniqueRecord>
  theme: 'light' | 'dark'
}

export const DEFAULT_STATE: AppState = {
  schemaVersion: 1,
  attempts: [],
  dailyCompleted: {},
  streak: { current: 0, best: 0, freezeTokens: 2, lastCompletedDate: null },
  ratings: { integral: 1000, derivative: 1000, limit: 1000, differential: 1000, logic: 1000, engineering: 1000 },
  review: {},
  techniques: {},
  theme: 'light',
}

const DB_NAME = 'orbit-local-first'
const STORE_NAME = 'progress'
const STATE_KEY = 'main'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) {
      reject(new Error('IndexedDB is unavailable.'))
      return
    }
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) request.result.createObjectStore(STORE_NAME)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not open local progress storage.'))
  })
}

export async function loadState(): Promise<AppState> {
  try {
    const database = await openDatabase()
    const state = await new Promise<unknown>((resolve, reject) => {
      const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(STATE_KEY)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    database.close()
    if (isAppState(state)) return mergeDefaults(state)
  } catch {
    // The localStorage fallback keeps the app usable in private browsing modes that block IndexedDB.
  }
  try {
    const raw = localStorage.getItem('orbit-progress')
    const parsed: unknown = raw ? JSON.parse(raw) : null
    return isAppState(parsed) ? mergeDefaults(parsed) : structuredClone(DEFAULT_STATE)
  } catch {
    return structuredClone(DEFAULT_STATE)
  }
}

export async function saveState(state: AppState): Promise<void> {
  try {
    const database = await openDatabase()
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).put(state, STATE_KEY)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () => reject(transaction.error ?? new Error('Progress save was cancelled.'))
    })
    database.close()
  } catch {
    try { localStorage.setItem('orbit-progress', JSON.stringify(state)) } catch { /* Private storage can be read-only. */ }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isAppState(value: unknown): value is AppState {
  if (!isRecord(value) || value.schemaVersion !== 1) return false
  return Array.isArray(value.attempts) && isRecord(value.dailyCompleted) && isRecord(value.streak) && isRecord(value.ratings) && isRecord(value.review) && isRecord(value.techniques) && (value.theme === 'light' || value.theme === 'dark')
}

function mergeDefaults(value: AppState): AppState {
  return {
    ...structuredClone(DEFAULT_STATE),
    ...value,
    ratings: { ...DEFAULT_STATE.ratings, ...value.ratings },
    streak: { ...DEFAULT_STATE.streak, ...value.streak },
  }
}

export function validateImportedState(value: unknown): AppState | null {
  if (!isAppState(value)) return null
  const merged = mergeDefaults(value)
  if (merged.attempts.length > 20_000) return null
  return merged
}

export function downloadProgress(state: AppState): void {
  const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), app: 'ORBIT', state }, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `orbit-progress-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

export function importProgressText(text: string): AppState | null {
  try {
    const payload: unknown = JSON.parse(text)
    const candidate = isRecord(payload) && 'state' in payload ? payload.state : payload
    return validateImportedState(candidate)
  } catch {
    return null
  }
}
