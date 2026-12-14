// @ts-check
// PDF publicado de cada proyecto: public/pdf/<id>.pdf y, a su lado, public/pdf/<id>.json con la huella
// (contentHash) del contenido con el que se generó. El build avisa si el contenido cambió después.
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const OUTDATED = (id) => `El PDF de ${id} está desactualizado: corre npm run pdf`

/** Carpeta de los PDF publicados, dentro de la del visor. */
export function pdfDirectory(root) {
  return path.join(root, 'public', 'pdf')
}

/**
 * Archivos de una carpeta con su ruta relativa (separada por /), sin las carpetas que empiezan por _,
 * en orden alfabético de ruta.
 * @param {string} directory
 * @returns {string[]}
 */
function contentFiles(directory, prefix = '') {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) return entry.name.startsWith('_') ? [] : contentFiles(path.join(directory, entry.name), relative)
    return entry.isFile() ? [relative] : []
  })
}

/**
 * Huella SHA-256 de content/<id>/: ruta relativa y contenido de cada archivo (CRLF como LF), en orden
 * alfabético de ruta, sin las carpetas que empiezan por _. null si la carpeta no existe.
 * @param {string} root carpeta del visor
 * @param {string} id
 */
export function contentHash(root, id) {
  const directory = path.join(root, 'content', id)
  if (!fs.statSync(directory, { throwIfNoEntry: false })?.isDirectory()) return null
  const hash = createHash('sha256')
  const files = contentFiles(directory).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
  for (const file of files) {
    // CRLF como LF: con core.autocrlf el mismo texto puede estar en el disco con uno u otro final de línea.
    // latin1 conserva cada byte, así que también sirve para los archivos binarios.
    const data = Buffer.from(fs.readFileSync(path.join(directory, ...file.split('/'))).toString('latin1').replaceAll('\r\n', '\n'), 'latin1')
    hash.update(`${file}\0${data.length}\0`)
    hash.update(data)
  }
  return hash.digest('hex')
}

/**
 * Advertencia si el PDF no corresponde al contenido actual; null si está al día o no se puede saber.
 * @param {string} id
 * @param {{ contentHash?: unknown, commit?: unknown } | null} recorded lo que dice public/pdf/<id>.json (null si no existe o no se lee)
 * @param {string | null} current huella actual de content/<id>/
 */
export function pdfWarning(id, recorded, current) {
  if (!current) return null
  if (recorded && recorded.contentHash === undefined && recorded.commit !== undefined) {
    return `${OUTDATED(id)} (su .json tiene el formato viejo, con commit en lugar de contentHash)`
  }
  if (recorded?.contentHash === current) return null
  return OUTDATED(id)
}

/**
 * Advertencias de los PDF publicados (solo los proyectos que tienen public/pdf/<id>.pdf).
 * @param {string} root carpeta del visor
 * @param {string[]} ids
 */
export function pdfWarnings(root, ids) {
  const directory = pdfDirectory(root)
  return ids.flatMap((id) => {
    if (!fs.existsSync(path.join(directory, `${id}.pdf`))) return []
    let recorded = null
    try {
      recorded = JSON.parse(fs.readFileSync(path.join(directory, `${id}.json`), 'utf8'))
    } catch {
      recorded = null
    }
    const warning = pdfWarning(id, recorded, contentHash(root, id))
    return warning ? [warning] : []
  })
}
