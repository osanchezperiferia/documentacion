import type { Project, SearchData } from './types'
import { pageUrl } from './registry'

export interface SearchEntry {
  proyecto: string
  ruta: string
  ancla: string
  título: string
  texto: string
  página: string
  projectOrder: number
  pageOrder: number
  /** Título y texto ya normalizados: se calculan una sola vez al construir el índice. */
  títuloNormalizado: string
  textoNormalizado: string
}

export interface SearchMatch {
  entry: SearchEntry
  excerpt: string
  highlights: { start: number; length: number }[]
  score: number
}

interface SearchResult {
  ruta: string
  proyecto: string
  página: string
  best: SearchMatch
  headings: SearchMatch[]
}

export function buildSearchIndex(projects: Project[], data: SearchData): SearchEntry[] {
  return projects.flatMap((project, projectOrder) => project.pages.flatMap((page, pageOrder) => {
    const sections = data[`${project.id}/${page.path}`] ?? []
    const ruta = pageUrl(project, page)
    const entry = (ancla: string, título: string, texto: string): SearchEntry => ({ proyecto: project.name, ruta, ancla, título, texto, página: page.title, projectOrder, pageOrder, títuloNormalizado: normalizeSearch(título), textoNormalizado: normalizeSearch(texto) })
    const pageText = sections.map((section) => section.text).filter(Boolean).join(' ')
    const entries = [entry('', page.title, `${page.summary ?? ''} ${pageText}`.trim())]
    sections.forEach((section, index) => {
      if (section.level !== 2 && section.level !== 3) return
      const end = sections.findIndex((next, offset) => offset > index && next.level > 0 && next.level <= section.level)
      const body = sections.slice(index, end === -1 ? undefined : end).map((part) => part.text).filter(Boolean).join(' ')
      entries.push(entry(section.anchor, section.title, body))
    })
    return entries
  }))
}

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es')
}

/**
 * Normaliza carácter a carácter y guarda, por cada unidad del resultado, dónde empieza y termina
 * en el original el carácter que la produjo. Las marcas que desaparecen (tildes combinadas) se
 * suman al carácter anterior, así el resaltado las incluye.
 */
function normalizeWithPositions(text: string) {
  let normalized = ''
  const starts: number[] = []
  const ends: number[] = []
  let index = 0
  for (const character of text) {
    const next = index + character.length
    const part = normalizeSearch(character)
    if (!part && ends.length) ends[ends.length - 1] = next
    for (let unit = 0; unit < part.length; unit += 1) {
      starts.push(index)
      ends.push(next)
    }
    normalized += part
    index = next
  }
  return { normalized, starts, ends }
}

function excerptFor(text: string, terms: string[]) {
  const { normalized, starts, ends } = normalizeWithPositions(text)
  const matches = terms.flatMap((term) => {
    const positions: { start: number; length: number }[] = []
    let position = normalized.indexOf(term)
    while (position >= 0) {
      // Posiciones en el texto original, no en el normalizado.
      const start = starts[position]
      positions.push({ start, length: ends[position + term.length - 1] - start })
      position = normalized.indexOf(term, position + term.length)
    }
    return positions
  }).sort((a, b) => a.start - b.start || b.length - a.length)
  const first = matches[0]?.start ?? 0
  const from = Math.min(Math.max(0, first - 55), Math.max(0, text.length - 140))
  const to = Math.min(text.length, from + 140)
  const highlights: { start: number; length: number }[] = []
  for (const match of matches) {
    const start = Math.max(from, match.start)
    const end = Math.min(to, match.start + match.length)
    const offset = from ? 1 : 0
    const previous = highlights[highlights.length - 1]
    if (start >= end) continue
    if (previous && start - from + offset <= previous.start + previous.length) previous.length = Math.max(previous.length, end - from + offset - previous.start)
    else highlights.push({ start: start - from + offset, length: end - start })
  }
  return { excerpt: `${from ? '…' : ''}${text.slice(from, to)}${to < text.length ? '…' : ''}`, highlights }
}

function scoreFor(entry: SearchEntry, terms: string[]) {
  const title = entry.títuloNormalizado
  const text = entry.textoNormalizado
  const isPage = !entry.ancla
  if (!terms.every((term) => title.includes(term) || text.includes(term))) return 0
  const query = terms.join(' ')
  if (isPage && title === query) return 500
  if (isPage && title.startsWith(query)) return 400
  if (isPage && terms.every((term) => title.includes(term))) return 300
  if (!isPage && terms.every((term) => title.includes(term))) return 200
  return 100
}

type Scored = Pick<SearchMatch, 'entry' | 'score'>

function compareMatches(a: Scored, b: Scored) {
  return b.score - a.score || a.entry.projectOrder - b.entry.projectOrder || a.entry.pageOrder - b.entry.pageOrder
}

/** El extracto solo se calcula para las coincidencias que se van a mostrar. */
function withExcerpt(match: Scored, terms: string[]): SearchMatch {
  const { entry } = match
  const inTitle = entry.títuloNormalizado.includes(terms[0])
  return { ...match, ...excerptFor(inTitle ? entry.título : entry.texto, terms) }
}

export function searchIndex(index: SearchEntry[], query: string, project?: string): SearchResult[] {
  const terms = normalizeSearch(query.trim()).split(/\s+/).filter(Boolean)
  if (terms.join('').length < 2) return []
  const groups = new Map<string, Scored[]>()
  for (const entry of index) {
    if (project && entry.ruta !== `/${project}` && !entry.ruta.startsWith(`/${project}/`)) continue
    const score = scoreFor(entry, terms)
    if (!score) continue
    const group = groups.get(entry.ruta) ?? []
    group.push({ entry, score })
    groups.set(entry.ruta, group)
  }
  return [...groups.values()]
    .map((matches) => matches.sort(compareMatches))
    .sort((a, b) => compareMatches(a[0], b[0]))
    .slice(0, project ? 12 : 8)
    .map((matches) => {
      const [best, ...rest] = matches
      return {
        ruta: best.entry.ruta,
        proyecto: best.entry.proyecto,
        página: best.entry.página,
        best: withExcerpt(best, terms),
        headings: rest.filter((match) => match.entry.ancla).slice(0, 3).map((match) => withExcerpt(match, terms)),
      }
    })
}
