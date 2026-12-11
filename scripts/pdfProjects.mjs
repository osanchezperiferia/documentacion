// @ts-check
// Qué proyectos convierte `npm run pdf`: los del catálogo, como los publica el build.
import fs from 'node:fs'
import path from 'node:path'

/**
 * Ids de los proyectos de `contentDir`: carpetas con manifest.json que no empiezan por "_"
 * (las ocultas, como _plantilla, no se publican), en orden alfabético. Con `wanted`, solo esos;
 * un id pedido que no existe es un error.
 * @param {string} contentDir
 * @param {string[]} [wanted]
 */
export function pdfProjects(contentDir, wanted = []) {
  const ids = fs.readdirSync(contentDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_') && fs.existsSync(path.join(contentDir, entry.name, 'manifest.json')))
    .map((entry) => entry.name)
    .sort()
  const unknown = wanted.filter((id) => !ids.includes(id))
  if (unknown.length) throw new Error(`no existe el proyecto ${unknown.join(', ')} (disponibles: ${ids.join(', ') || 'ninguno'})`)
  return wanted.length ? ids.filter((id) => wanted.includes(id)) : ids
}
