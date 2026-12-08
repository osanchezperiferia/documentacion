import { readProject } from '../src/domain/contentRules.mjs'

const manifest = { id: 'demo', name: 'Demo', description: 'Proyecto de prueba', group: 'Pruebas', order: 1 }

/** Proyecto en memoria: no lee ni escribe content/. */
export function demo(files, extra = {}) {
  return readProject('demo', { ...manifest, ...extra }, Object.entries(files).map(([source, text]) => ({ source, text })))
}
