// @ts-check
// PDF publicado de cada proyecto: public/pdf/<id>.pdf y, a su lado, public/pdf/<id>.json con el commit
// del contenido con el que se generó. El build avisa si el contenido cambió después.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

/** Carpeta de los PDF publicados, dentro de la del visor. */
export function pdfDirectory(root) {
  return path.join(root, 'public', 'pdf')
}

/**
 * Hash del último commit que tocó content/<id>/, o null si no hay git o la carpeta no tiene commits.
 * @param {string} root carpeta del visor
 * @param {string} id
 */
export function lastContentCommit(root, id) {
  try {
    const hash = execFileSync('git', ['log', '-1', '--format=%H', '--', `content/${id}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
    return hash || null
  } catch {
    return null
  }
}

/**
 * Advertencia si el PDF no corresponde al contenido actual; null si está al día o no se puede saber.
 * @param {string} id
 * @param {{ commit?: unknown } | null} recorded lo que dice public/pdf/<id>.json (null si no existe o no se lee)
 * @param {string | null} current último commit que tocó content/<id>/
 */
export function pdfWarning(id, recorded, current) {
  if (!current) return null
  if (recorded?.commit === current) return null
  return `El PDF de ${id} está desactualizado: corre npm run pdf`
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
    const warning = pdfWarning(id, recorded, lastContentCommit(root, id))
    return warning ? [warning] : []
  })
}
