import { useSyncExternalStore } from 'react'
import type { Page, PageContent } from './types'

interface State {
  content?: PageContent
  error?: unknown
}

const pending: State = {}
const cache = new Map<Page, State>()
const listeners = new Set<() => void>()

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
    listeners.forEach((listener) => listener())
  }
  page.load().then((module) => settle({ content: module.default }), (error: unknown) => settle({ error }))
}

/** Pide el contenido de la página la primera vez; después lo devuelve al instante. */
export function usePageContent(page: Page | undefined): State {
  if (page) request(page)
  return useSyncExternalStore(subscribe, () => (page && cache.get(page)) || pending)
}
