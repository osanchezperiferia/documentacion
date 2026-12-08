import { useSyncExternalStore } from 'react'
import type { Page, PageContent } from './types'

interface State {
  content?: PageContent
  error?: unknown
}

const pending: State = {}
const cache = new Map<Page, State>()
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function request(page: Page) {
  if (cache.has(page)) return
  cache.set(page, pending)
  const settle = (state: State) => {
    cache.set(page, state)
    notify()
  }
  page.load().then((module) => settle({ content: module.default }), (error: unknown) => settle({ error }))
}

/**
 * Olvida las descargas que fallaron para que la próxima vez que se pidan se vuelvan a intentar.
 * El error se conserva hasta entonces para que quien lo muestra no reintente en bucle.
 */
export function forgetFailedPages() {
  let changed = false
  for (const [page, state] of cache) {
    if ('error' in state) {
      cache.delete(page)
      changed = true
    }
  }
  if (changed) notify()
}

/** Pide el contenido de la página la primera vez; después lo devuelve al instante. */
export function usePageContent(page: Page | undefined): State {
  if (page) request(page)
  return useSyncExternalStore(subscribe, () => (page && cache.get(page)) || pending)
}
