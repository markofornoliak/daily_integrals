import { handleWorkerRequest } from './workerLogic'
import type { WorkerRequest } from '../lib/workerClient'

self.onmessage = (event: MessageEvent<{ id: number; request: WorkerRequest }>) => {
  try {
    const response = handleWorkerRequest(event.data.request)
    self.postMessage({ id: event.data.id, response })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Calculation failed.'
    self.postMessage({ id: event.data.id, response: { kind: 'calculate', result: { ok: false, message } } })
  }
}
