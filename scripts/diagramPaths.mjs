// @ts-check
// Rutas y nombres de `npm run diagramas`: la misma numeración y el mismo orden que el PDF (printNumbers y menuPages).
import { menuPages, printNumbers, sectionGroups, sectionIndex } from '../src/domain/registry.ts'

/** Carpeta del inicio del proyecto, que en el PDF no lleva número. */
export const HOME_FOLDER = '00 Inicio'

/**
 * Nombre válido en Windows: solo letras (con tildes), dígitos, espacios, punto, guion y guion bajo.
 * Lo demás se cambia por un espacio; sin espacios repetidos ni puntos o espacios al principio o al final.
 * @param {string} text
 * @param {string} [fallback] si no queda nada
 */
export function safeName(text, fallback = 'Diagrama') {
  const name = text.normalize('NFC')
    .replace(/[^\p{L}0-9 ._-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[ .]+|[ .]+$/g, '')
  return name || fallback
}

/** "3.3.1" → "03.3.1": el número de la sección con dos cifras, como en "02 API/02.3 …/02.3.1 …". @param {string} number */
export function folderNumber(number) {
  const [first, ...rest] = number.split('.')
  return [first.padStart(2, '0'), ...rest].join('.')
}

/** "01 Secuencia": la posición del diagrama en la página y el subtítulo bajo el que está. @param {number} position desde 1 @param {string} heading */
export function diagramName(position, heading) {
  return `${String(position).padStart(2, '0')} ${safeName(heading)}`
}

/** @param {string} child @param {string} parent */
const isInside = (child, parent) => Boolean(parent) && child.startsWith(`${parent}/`)

/**
 * Carpeta de cada página, en el orden del PDF: [sección, (grupo,) página].
 * Sección "03 API"; página "03.1 Introducción"; un grupo (sección interna, como api/sucursales/) es "03.2 Sucursales",
 * su index.md va dentro de esa carpeta y sus demás páginas en subcarpetas "03.2.1 Registrar sucursal".
 * El inicio del proyecto va en "00 Inicio".
 * @param {import('../src/domain/types').Project} project proyecto publicado (publishPages)
 * @returns {{ page: import('../src/domain/types').Page, number: string, folders: string[] }[]}
 */
export function pageFolders(project) {
  const numbers = printNumbers(project)
  const groups = sectionGroups(project)
  return menuPages(project).map((page) => {
    if (!page.path) return { page, number: '', folders: [HOME_FOLDER] }
    const number = numbers.pages.get(page) ?? ''
    const group = groups.find(({ section, children }) => page.folder === section.folder || children.some((child) => page.folder === child.folder))
    if (!group || !number) throw new Error(`la página ${page.path} no tiene número en el PDF`)
    const { section, children } = group
    const folders = [`${folderNumber(numbers.sections.get(section) ?? '')} ${safeName(section.label)}`]
    const pageFolder = `${folderNumber(number)} ${safeName(page.title)}`
    if (page.folder === section.folder) return { page, number, folders: [...folders, pageFolder] }
    const child = children.filter((item) => page.folder === item.folder || isInside(page.folder, item.folder)).sort((a, b) => a.folder.length - b.folder.length)[0]
    const home = sectionIndex(project, child)
    if (page === home) return { page, number, folders: [...folders, pageFolder] }
    const childNumber = number.split('.').slice(0, -1).join('.')
    const childFolder = `${folderNumber(childNumber)} ${safeName(home?.title ?? child.label.split(' / ').pop() ?? child.label)}`
    return { page, number, folders: [...folders, childFolder, pageFolder] }
  })
}
