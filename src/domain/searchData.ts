import { loadSearchData } from 'virtual:content'
import { projects } from './registry'
import { buildSearchIndex, type SearchEntry } from './search'

let index: Promise<SearchEntry[]> | undefined

/** Descarga el texto y construye el índice la primera vez que se pide. */
export function loadSearchIndex() {
  index ??= loadSearchData().then((module) => buildSearchIndex(projects, module.default))
  return index
}
