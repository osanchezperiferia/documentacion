// @ts-check
// Qué lleva el paquete de un servicio (npm run paquete): exportes/paquetes/<id>/ con <id>.pdf,
// <id>.postman_collection.json (si existe) y diagramas/ con la estructura numerada e indice.html. Es el único
// destino de los exportes: npm run diagramas y npm run paquete generan los diagramas ahí mismo, sin copiarlos.
import fs from 'node:fs'
import path from 'node:path'
import { pdfProjects } from './pdfProjects.mjs'
import { contentHash, pdfDirectory } from './pdfStatus.mjs'

/** Proyecto de content/ que no es un servicio: no lleva paquete. */
export const NOT_A_SERVICE = 'inicio'
/** Nombres de archivo y carpeta del paquete: sin tildes ni espacios. */
const SAFE_NAME = /^[A-Za-z0-9._-]+$/

/** Carpeta de los paquetes, dentro de la del visor. @param {string} root */
export const packagesDirectory = (root) => path.join(root, 'exportes', 'paquetes')

/** Carpeta del paquete de `id`. @param {string} root @param {string} id */
export const packageDirectory = (root, id) => path.join(packagesDirectory(root), id)

/** Carpeta donde npm run diagramas y npm run paquete generan los de `id`: dentro de su paquete. @param {string} root @param {string} id */
export const diagramsDirectory = (root, id) => path.join(packageDirectory(root, id), 'diagramas')

/**
 * Servicios con paquete: los proyectos de content/ (pdfProjects: sin las carpetas _) salvo inicio.
 * Con `wanted`, solo esos; pedir inicio o un id que no existe es un error.
 * @param {string} contentDir
 * @param {string[]} [wanted]
 */
export function packageServices(contentDir, wanted = []) {
  if (wanted.includes(NOT_A_SERVICE)) throw new Error(`${NOT_A_SERVICE} no es un servicio: no lleva paquete`)
  return pdfProjects(contentDir, wanted).filter((id) => id !== NOT_A_SERVICE)
}

/**
 * Colección de Postman de content/<id>/ (en cualquier carpeta que no empiece por _), o null.
 * Si hay más de una, es un error: el paquete lleva una sola.
 * @param {string} contentDir
 * @param {string} id
 */
export function postmanCollection(contentDir, id) {
  /** @param {string} directory @returns {string[]} */
  const find = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name)
    if (entry.isDirectory()) return entry.name.startsWith('_') ? [] : find(file)
    return entry.isFile() && entry.name.endsWith('.postman_collection.json') ? [file] : []
  })
  const found = find(path.join(contentDir, id)).sort()
  if (found.length > 1) throw new Error(`${id} tiene más de una colección de Postman: ${found.map((file) => path.relative(contentDir, file)).join(', ')}`)
  return found[0] ?? null
}

/**
 * true si public/pdf/<id>.pdf existe y su .json tiene la misma huella (contentHash de pdfStatus.mjs) que el
 * contenido actual de content/<id>/: entonces npm run paquete lo copia tal cual, sin generarlo de nuevo.
 * @param {string} root carpeta del visor
 * @param {string} id
 */
export function pdfUpToDate(root, id) {
  const directory = pdfDirectory(root)
  if (!fs.existsSync(path.join(directory, `${id}.pdf`))) return false
  let recorded
  try {
    recorded = JSON.parse(fs.readFileSync(path.join(directory, `${id}.json`), 'utf8'))
  } catch {
    return false
  }
  const current = contentHash(root, id)
  return current !== null && recorded?.contentHash === current
}

/** Archivos de una carpeta con su ruta relativa separada por /, en orden. @param {string} directory @returns {string[]} */
function filesIn(directory, prefix = '') {
  if (!fs.existsSync(directory)) return []
  return fs.readdirSync(directory, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .flatMap((entry) => {
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name
      if (entry.isDirectory()) return filesIn(path.join(directory, entry.name), relative)
      return entry.isFile() ? [relative] : []
    })
}

/** Nombres con tildes o espacios: no van en el paquete. @param {string} id @param {string[]} names */
function checkNames(id, names) {
  const unsafe = names.filter((name) => !name.split('/').every((part) => SAFE_NAME.test(part)))
  if (unsafe.length) throw new Error(`nombres con tildes o espacios en el paquete de ${id}: ${unsafe.join(', ')}`)
}

/**
 * Archivos que se copian al paquete de `id`: de dónde sale cada uno (from, ruta absoluta) y dónde va dentro de
 * exportes/paquetes/<id>/ (to). El PDF y, si existe, la colección de Postman. Los diagramas no se copian: se
 * generan ya dentro del paquete (diagramsDirectory). El PDF se toma como esté: generarlo es cosa de npm run paquete.
 * @param {string} root carpeta del visor
 * @param {string} id
 * @returns {{ from: string, to: string }[]}
 */
export function packageFiles(root, id) {
  const files = [{ from: path.join(pdfDirectory(root), `${id}.pdf`), to: `${id}.pdf` }]
  const postman = postmanCollection(path.join(root, 'content'), id)
  if (postman) files.push({ from: postman, to: `${id}.postman_collection.json` })
  checkNames(id, files.map(({ to }) => to))
  return files
}

/**
 * Lo que hay en exportes/paquetes/<id>/, con ruta relativa separada por / y en orden (diagramas/ con su
 * estructura numerada e indice.html). Un nombre con tildes o espacios es un error.
 * @param {string} root
 * @param {string} id
 */
export function packageContents(root, id) {
  const names = filesIn(packageDirectory(root, id))
  checkNames(id, names)
  return names
}

/** Borra exportes/paquetes/<id>/ (solo la de ese servicio), para no dejar archivos viejos. Devuelve la carpeta. @param {string} root @param {string} id */
export function clearPackage(root, id) {
  const folder = packageDirectory(root, id)
  fs.rmSync(folder, { recursive: true, force: true })
  return folder
}

/**
 * Copia `files` (packageFiles) a exportes/paquetes/<id>/, sin borrar lo que ya hay (los diagramas). Devuelve la carpeta.
 * @param {string} root
 * @param {string} id
 * @param {{ from: string, to: string }[]} files
 */
export function copyIntoPackage(root, id, files) {
  const folder = packageDirectory(root, id)
  for (const { from, to } of files) {
    const target = path.join(folder, ...to.split('/'))
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.copyFileSync(from, target)
  }
  return folder
}
