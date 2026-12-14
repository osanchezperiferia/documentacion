import content from 'virtual:content'
import { PRINT_PATH, PRINT_SILENT, resolveMarkdownLink } from './paths.mjs'
import { GROUP_SUBTITLES, MICROSERVICES_GROUP } from '../data/constants'
import type { Page, Project, Section } from './types'

export { resolveMarkdownLink }

/**
 * Pone primero los grupos de `order` en ese orden; los demás quedan detrás. Dentro de cada grupo
 * conserva el orden recibido (el de vitePlugin.mjs: grupo, order y nombre).
 */
export function sortByGroup<T extends Pick<Project, 'group'>>(items: readonly T[], order: readonly string[]): T[] {
  const rank = (item: T) => { const index = order.indexOf(item.group); return index === -1 ? order.length : index }
  return [...items].sort((a, b) => rank(a) - rank(b))
}

// Ya validado y filtrado por scripts/content/vitePlugin.mjs; los grupos, en el orden de GROUP_SUBTITLES.
export const projects = sortByGroup(content, [...GROUP_SUBTITLES.keys()])

/** Proyectos del grupo Microservicios: los que cuenta la pastilla de la cabecera. */
export const microservices = projects.filter((project) => project.group === MICROSERVICES_GROUP)

/** Ruta de la URL tal como se compara con las páginas: sin codificar y sin barra final. */
export function normalizePath(pathname: string) {
  const decoded = pathname.split('/').map((segment) => {
    try {
      return decodeURIComponent(segment)
    } catch {
      return segment
    }
  }).join('/')
  return decoded.replace(/\/+$/, '') || '/'
}

/** Páginas que se listan en una sección; el inicio del proyecto no se lista. */
export function sectionPages(project: Project, folder: string) {
  return project.pages.filter((page) => page.path && page.folder === folder)
}

/** ¿La carpeta `child` está dentro de `parent`? */
function isInside(child: string, parent: string) {
  return parent === '' ? false : child.startsWith(`${parent}/`)
}

/**
 * Secciones de primer nivel, cada una con las que están dentro de ella (api/sucursales dentro de api).
 * Una carpeta sin sección madre queda en el primer nivel. Se respeta el orden de lectura.
 */
export function sectionGroups(project: Project): { section: Section; children: Section[] }[] {
  const top = project.sections.filter((section) => !project.sections.some((other) => isInside(section.folder, other.folder)))
  return top.map((section) => ({ section, children: project.sections.filter((other) => isInside(other.folder, section.folder)) }))
}

/** Secciones desde la de primer nivel hasta la de la carpeta, para las migas: [API, Sucursales]. */
export function sectionTrail(project: Project, folder: string) {
  return project.sections
    .filter((section) => section.folder && (section.folder === folder || isInside(folder, section.folder)))
    .sort((a, b) => a.folder.length - b.folder.length)
}

/** Página de inicio de una sección (su index.md), si la tiene. */
export function sectionIndex(project: Project, section: Section) {
  return project.pages.find((page) => page.path && page.path === section.folder)
}

/**
 * Números de las páginas, contados dentro de cada sección de primer nivel: "1", "2"...
 * Una sección que está dentro de otra cuenta como un elemento: su index.md lleva ese número ("2")
 * y sus demás páginas, "2.1", "2.2"... Lo comparten la portada, el menú y las migas.
 */
export function pageNumbers(project: Project) {
  const numbers = new Map<Page, string>()
  for (const { section, children } of sectionGroups(project)) {
    let top = 0
    const childNumbers = new Map<Section, { number: number; next: number }>()
    for (const page of project.pages) {
      if (!page.path) continue
      if (page.folder === section.folder) {
        numbers.set(page, String(++top))
        continue
      }
      const child = children.filter((item) => page.folder === item.folder || isInside(page.folder, item.folder)).sort((x, y) => x.folder.length - y.folder.length)[0]
      if (!child) continue
      let counter = childNumbers.get(child)
      if (!counter) {
        counter = { number: ++top, next: 0 }
        childNumbers.set(child, counter)
      }
      numbers.set(page, page.path === child.folder ? String(counter.number) : `${counter.number}.${++counter.next}`)
    }
  }
  return numbers
}

const numberCache = new WeakMap<Project, Map<Page, string>>()

/** Número de la página según pageNumbers ("2.1"); vacío para el inicio del proyecto. */
export function pageNumber(project: Project, page: Page) {
  let numbers = numberCache.get(project)
  if (!numbers) {
    numbers = pageNumbers(project)
    numberCache.set(project, numbers)
  }
  return numbers.get(page) ?? ''
}

/**
 * Números del PDF: cada sección de primer nivel con páginas es un número ("1", "2"...) y cada página dentro
 * de ella lleva el suyo detrás ("3.1", "3.2", "3.2.1"), según pageNumbers. El inicio del proyecto no lleva número.
 */
export function printNumbers(project: Project) {
  const pages = new Map<Page, string>()
  const sections = new Map<Section, string>()
  let count = 0
  for (const { section, children } of sectionGroups(project)) {
    const inside = project.pages.filter((page) => page.path && (page.folder === section.folder || children.some((child) => page.folder === child.folder)))
    if (!inside.length) continue
    const number = String(++count)
    sections.set(section, number)
    for (const page of inside) {
      const own = pageNumber(project, page)
      pages.set(page, own ? `${number}.${own}` : number)
    }
  }
  return { pages, sections }
}

/** Primera página de una sección en el orden de lectura: su index.md o, si no tiene, la primera de la carpeta. */
export function sectionEntry(project: Project, section: Section) {
  return sectionIndex(project, section) ?? project.pages.find((page) => page.path && (page.folder === section.folder || isInside(page.folder, section.folder)))
}

/** Páginas de una sección contando las de sus secciones internas. */
export function sectionPageCount(project: Project, section: Section) {
  return project.pages.filter((page) => page.path && (page.folder === section.folder || isInside(page.folder, section.folder))).length
}

/**
 * Páginas en el orden en que las lista el menú: el inicio, y por cada sección de primer nivel sus
 * páginas y después las de cada sección interna, con su index.md delante. Lo usa "Imprimir todo".
 */
export function menuPages(project: Project) {
  const pages = project.pages.filter((page) => !page.path)
  for (const { section, children } of sectionGroups(project)) {
    pages.push(...sectionPages(project, section.folder))
    for (const child of children) {
      const home = sectionIndex(project, child)
      if (home) pages.push(home)
      pages.push(...sectionPages(project, child.folder).filter((page) => page !== home))
    }
  }
  return pages
}

export function pageUrl(project: Project, page: Page) {
  return `/${project.id}${page.path ? `/${page.path}` : ''}`
}

/** Vista de impresión del proyecto: su PDF completo. */
/** Ruta que usa `npm run pdf`: el documento de impresión sin abrir el diálogo. */
export function printSilentPath(project: Pick<Project, 'id'>) {
  return `/${project.id}/${PRINT_PATH}/${PRINT_SILENT}`
}

/**
 * En el PDF, ¿la página empieza en hoja nueva? Solo al empezar cada sección de primer nivel (salvo la raíz)
 * y cada grupo de la API (api/<grupo>/, la carpeta que fija el molde de microservicio). Las demás, endpoints
 * y procesos incluidos, siguen a continuación de la anterior con su franja de título.
 * @param previous la página anterior en el orden del PDF (menuPages)
 */
export function startsSheet(page: Pick<Page, 'path' | 'folder'>, previous?: Pick<Page, 'folder'>) {
  if (!page.path || !page.folder) return false
  const [top] = page.folder.split('/')
  if (!previous || previous.folder.split('/')[0] !== top) return true
  return top === 'api' && page.folder.includes('/') && previous.folder !== page.folder
}

/** Título de la vista de impresión; Chrome lo usa como nombre del PDF. */
export function pdfTitle(project: Pick<Project, 'name' | 'updated'>) {
  return [project.name, 'documentación', project.updated].filter(Boolean).join(' - ')
}

/** Pie de cada hoja del PDF, salvo la portada. */
export function printFooter(project: Pick<Project, 'name'>) {
  return `${project.name} — Documentación técnica`
}

/** Avisos pendientes de todo el catálogo, por tipo. */
export function pendingTotals() {
  return {
    validar: projects.reduce((total, project) => total + project.pending.validar, 0),
    desarrollo: projects.reduce((total, project) => total + project.pending.desarrollo, 0),
  }
}

const dateFormat = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

/** "2026-11-03" → "3 nov 2026". La fecha ya viene validada en el build. */
export function formatDate(value: string) {
  return dateFormat.format(new Date(`${value}T00:00:00Z`))
}
