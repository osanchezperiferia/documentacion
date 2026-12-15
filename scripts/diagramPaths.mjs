// @ts-check
// Rutas y nombres de `npm run diagramas`. Numeración propia, continua y sin huecos: solo cuentan las secciones,
// grupos y páginas que tienen diagramas, en el orden del menú (menuPages). Nombres "01.02-titulo-sin-tildes".
import { menuPages, sectionGroups, sectionIndex } from '../src/domain/registry.ts'

/** @typedef {import('../src/domain/types').Page} Page */
/** @typedef {import('../src/domain/types').Project} Project */
/** @typedef {import('../src/domain/types').Section} Section */

/** Carpeta del inicio del proyecto, si tuviera diagramas: va antes de la sección 01. */
export const HOME_FOLDER = '00-inicio'
/** Largo máximo del título dentro de un nombre, para no acercarse al límite de rutas de Windows. */
const MAX_SLUG = 60
/** Palabras que no dicen nada en un nombre: un nombre de archivo no puede ser "diagrama". */
const EMPTY_WORDS = new Set(['diagrama', 'diagramas'])
/** Páginas C4 del molde de microservicio: arquitectura/contexto, contenedores y componentes. */
const C4_PAGE = /(?:^|\/)arquitectura\/(contexto|contenedores|componentes)$/

/**
 * Título en minúsculas, sin tildes (ó→o, ñ→n) y con las palabras unidas por guiones: solo a-z, 0-9 y guion.
 * Quita la palabra "diagrama". Vacío si no queda nada.
 * @param {string} text
 */
export function slug(text) {
  const words = text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .split(/[^a-z0-9]+/).filter((word) => word && !EMPTY_WORDS.has(word))
  let result = ''
  for (const word of words) {
    const next = result ? `${result}-${word}` : word
    if (next.length > MAX_SLUG && result) break
    result = next.slice(0, MAX_SLUG)
  }
  return result
}

/** 1 → "01". @param {number} value */
export const pad = (value) => String(value).padStart(2, '0')

/** "01.02" + "Registrar sucursal" → "01.02-registrar-sucursal". @param {string} number @param {string} title */
export const entryName = (number, title) => [number, slug(title)].filter(Boolean).join('-')

/**
 * Nombre de un diagrama, sin extensión: su posición en la página y, por preferencia, el subtítulo bajo el que está
 * si no es genérico ("Diagrama"); en las páginas C4, contexto-c4, contenedores-c4 o componentes-c4; su accTitle;
 * y, si no hay nada, el título de la página.
 * @param {number} position desde 1
 * @param {{ heading?: string, accTitle?: string, page: Pick<Page, 'path' | 'title'> }} diagram
 */
export function diagramName(position, { heading = '', accTitle = '', page }) {
  const c4 = C4_PAGE.exec(page.path)?.[1]
  const name = slug(heading) || (c4 && `${c4}-c4`) || slug(accTitle) || slug(page.title) || 'figura'
  return `${pad(position)}-${name}`
}

/** @param {string} child @param {string} parent */
const isInside = (child, parent) => Boolean(parent) && child.startsWith(`${parent}/`)

/**
 * Carpeta de cada página con diagramas, en el orden del menú: [sección, (grupo,) página].
 * Sección "01-arquitectura"; página "01.01-con-quien-se-comunica"; un grupo (sección interna, como api/sucursales/)
 * es "02.01-sucursales", su index.md deja sus diagramas en esa carpeta y sus demás páginas van en "02.01.01-registrar-sucursal".
 * Las páginas, grupos y secciones sin diagramas no cuentan: la numeración no tiene huecos.
 * @param {Project} project proyecto publicado (publishPages)
 * @param {(page: Page) => number} count diagramas de la página
 * @returns {{ page: Page, number: string, folders: string[], titles: string[] }[]}
 */
export function pageFolders(project, count) {
  const groups = sectionGroups(project)
  /** @type {{ section: Section, items: ({ page: Page } | { child: Section, home: Page | undefined, pages: Page[] })[] }[]} */
  const tree = []
  for (const page of menuPages(project)) {
    if (!page.path) continue
    const group = groups.find(({ section, children }) => page.folder === section.folder || children.some((child) => page.folder === child.folder))
    if (!group) continue
    let node = tree.find((item) => item.section === group.section)
    if (!node) tree.push(node = { section: group.section, items: [] })
    const child = group.children.filter((item) => page.folder === item.folder || isInside(page.folder, item.folder)).sort((a, b) => a.folder.length - b.folder.length)[0]
    if (page.folder === group.section.folder || !child) {
      node.items.push({ page })
      continue
    }
    let item = node.items.find((entry) => 'child' in entry && entry.child === child)
    if (!item) node.items.push(item = { child, home: sectionIndex(project, child), pages: [] })
    if ('child' in item && page !== item.home) item.pages.push(page)
  }

  const has = (/** @type {Page | undefined} */ page) => Boolean(page && count(page) > 0)
  const hasItem = (/** @type {typeof tree[number]['items'][number]} */ item) => ('page' in item ? has(item.page) : has(item.home) || item.pages.some(has))
  const result = []
  for (const home of project.pages.filter((page) => !page.path && has(page))) result.push({ page: home, number: '', folders: [HOME_FOLDER], titles: ['Inicio'] })
  let sectionCount = 0
  for (const { section, items } of tree) {
    if (!items.some(hasItem)) continue
    const sectionNumber = pad(++sectionCount)
    const sectionFolder = entryName(sectionNumber, section.label)
    let itemCount = 0
    for (const item of items.filter(hasItem)) {
      const number = `${sectionNumber}.${pad(++itemCount)}`
      if ('page' in item) {
        result.push({ page: item.page, number, folders: [sectionFolder, entryName(number, item.page.title)], titles: [section.label, item.page.title] })
        continue
      }
      const groupTitle = item.home?.title ?? item.child.label.split(' / ').pop() ?? item.child.label
      const groupFolder = entryName(number, groupTitle)
      if (item.home && has(item.home)) result.push({ page: item.home, number, folders: [sectionFolder, groupFolder], titles: [section.label, groupTitle] })
      let pageCount = 0
      for (const page of item.pages.filter(has)) {
        const pageNumber = `${number}.${pad(++pageCount)}`
        result.push({ page, number: pageNumber, folders: [sectionFolder, groupFolder, entryName(pageNumber, page.title)], titles: [section.label, groupTitle, page.title] })
      }
    }
  }
  return result
}
