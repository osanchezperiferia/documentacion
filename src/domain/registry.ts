import content from 'virtual:content'
import { resolveMarkdownLink } from './paths.mjs'
import type { Page, Project } from './types'

export { resolveMarkdownLink }

// Ya validado, filtrado y ordenado por scripts/content/vitePlugin.mjs.
export const projects = content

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

/** Número de la página en el orden de lectura (1 es la primera después del inicio). Lo comparten la portada y el menú. */
export function pageNumber(project: Project, page: Page) {
  return project.pages.filter((item) => item.path).indexOf(page) + 1
}

export function pageUrl(project: Project, page: Page) {
  return `/${project.id}${page.path ? `/${page.path}` : ''}`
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
