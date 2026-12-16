// @ts-check
// Qué lleva el paquete de un servicio (npm run paquete): exportes/paquetes/<id>/ con <id>.pdf,
// <id>.postman_collection.json (si existe) y diagramas/ con la estructura numerada de npm run diagramas.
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

/** Carpeta donde npm run diagramas deja los de `id`. @param {string} root @param {string} id */
export const diagramsDirectory = (root, id) => path.join(root, 'exportes', 'diagramas', id)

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

/**
 * Archivos del paquete de `id`: de dónde sale cada uno (from, ruta absoluta) y dónde va dentro de
 * exportes/paquetes/<id>/ (to, relativa y separada por /). Primero el PDF, luego la colección si existe y al
 * final diagramas/ con los archivos de exportes/diagramas/<id>/ tal cual (estructura numerada e indice.html).
 * El PDF y los diagramas se toman como estén: generarlos es cosa de npm run paquete.
 * Un nombre con tildes o espacios es un error.
 * @param {string} root carpeta del visor
 * @param {string} id
 * @returns {{ from: string, to: string }[]}
 */
export function packageFiles(root, id) {
  const files = [{ from: path.join(pdfDirectory(root), `${id}.pdf`), to: `${id}.pdf` }]
  const postman = postmanCollection(path.join(root, 'content'), id)
  if (postman) files.push({ from: postman, to: `${id}.postman_collection.json` })
  const diagrams = diagramsDirectory(root, id)
  for (const relative of filesIn(diagrams)) files.push({ from: path.join(diagrams, ...relative.split('/')), to: `diagramas/${relative}` })
  const unsafe = files.filter(({ to }) => !to.split('/').every((part) => SAFE_NAME.test(part)))
  if (unsafe.length) throw new Error(`nombres con tildes o espacios en el paquete de ${id}: ${unsafe.map(({ to }) => to).join(', ')}`)
  return files
}

/**
 * Borra exportes/paquetes/<id>/ y lo arma de nuevo con `files` (packageFiles). Devuelve la carpeta.
 * @param {string} root
 * @param {string} id
 * @param {{ from: string, to: string }[]} files
 */
export function writePackage(root, id, files) {
  const folder = path.join(packagesDirectory(root), id)
  fs.rmSync(folder, { recursive: true, force: true })
  for (const { from, to } of files) {
    const target = path.join(folder, ...to.split('/'))
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.copyFileSync(from, target)
  }
  return folder
}
