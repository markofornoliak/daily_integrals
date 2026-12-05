import type { Problem, Topic } from '../data/types'
import type { VerificationResult } from '../data/types'

export type CalculatorOperation = 'derivative' | 'integral' | 'limit' | 'simplify' | 'expand'
export type WorkerRequest =
  | { kind: 'verify'; problem: Problem; answer: string }
  | { kind: 'calculate'; operation: CalculatorOperation; expression: string; point?: number }
  | { kind: 'submit'; topic: 'integral' | 'derivative'; expression: string; answer: string }
  | { kind: 'generate'; topic: Topic; seed: number }

export interface CalculatorResult {
  ok: boolean
  answer?: string
  latex?: string
  steps?: string[]
  message?: string
}

export type WorkerResponse =
  | { kind: 'verify'; result: VerificationResult }
  | { kind: 'calculate'; result: CalculatorResult }
  | { kind: 'submit'; result: { accepted: boolean; message: string } }
  | { kind: 'generate'; problem: Problem }

let worker: Worker | null = null
let sequence = 0
const pending = new Map<number, { resolve: (response: WorkerResponse) => void; reject: (error: Error) => void }>()

function ensureWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null
  if (worker) return worker
  try {
    worker = new Worker(new URL('../workers/cas.worker.ts', import.meta.url), { type: 'module', name: 'orbit-math-engine' })
    worker.onmessage = (event: MessageEvent<{ id: number; response: WorkerResponse }>) => {
      const request = pending.get(event.data.id)
      if (!request) return
      pending.delete(event.data.id)
      request.resolve(event.data.response)
    }
    worker.onerror = () => {
      for (const request of pending.values()) request.reject(new Error('The calculation worker stopped unexpectedly.'))
      pending.clear()
      worker?.terminate()
      worker = null
    }
    return worker
  } catch {
    return null
  }
}

export async function sendWorkerRequest(request: WorkerRequest): Promise<WorkerResponse> {
  const instance = ensureWorker()
  if (!instance) {
    const { handleWorkerRequest } = await import('../workers/workerLogic')
    return handleWorkerRequest(request)
  }
  const id = ++sequence
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    instance.postMessage({ id, request })
  })
}
