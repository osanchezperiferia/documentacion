import { loadPendingData as loadModule } from 'virtual:content'
import type { PendingData } from './types'

let data: Promise<PendingData> | undefined

/** Descarga los avisos pendientes la primera vez que se piden; si falla, se puede reintentar. */
export function loadPendingData() {
  data ??= loadModule().then((module) => module.default).catch((error: unknown) => {
    data = undefined
    throw error
  })
  return data
}
