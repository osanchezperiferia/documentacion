// @ts-check
// Rutas y textos que necesita el navegador al arrancar. Sin dependencias de Markdown:
// lo importa el bundle principal, y contentRules.mjs lo reexporta para scripts/ y test/.

export const ICON_NAMES = /** @type {const} */ ([
  'book', 'search', 'moon', 'sun', 'menu', 'close', 'monitor', 'database', 'box', 'code', 'info', 'alert',
  'flag', 'check', 'copy', 'arrow-left', 'arrow-right', 'chevron-right', 'external', 'folder', 'file',
])

/** Ruta de la vista de impresión dentro de cada proyecto (/:proyecto/imprimir): ninguna página puede llamarse así ni ir debajo. */
export const PRINT_PATH = 'imprimir'

/** /:proyecto/imprimir/sin-dialogo: la misma vista sin abrir el diálogo de impresión; la usa `npm run pdf`. */
export const PRINT_SILENT = 'sin-dialogo'

/** @param {string} source @param {string} href */
export function resolveMarkdownLink(source, href) {
  const match = href.match(/^([^?#]+\.md)((?:[?#].*)?)$/i)
  if (!match || match[1].startsWith('/')) return null
  try {
    const target = decodeURIComponent(match[1]).replace(/\\/g, '/')
    const parts = source.split('/').slice(0, -1)
    for (const segment of target.split('/')) {
      if (segment === '..') {
        if (!parts.length) return { source: '', suffix: match[2] }
        parts.pop()
      } else if (segment && segment !== '.') {
        parts.push(segment)
      }
    }
    return { source: parts.join('/'), suffix: match[2] }
  } catch {
    return { source: '', suffix: match[2] }
  }
}

/**
 * Resuelve el src de una imagen tal como llega al render (ya normalizado como URL).
 * Nunca lanza: una codificación inválida se devuelve como tal.
 * @param {string} source ruta del .md dentro del proyecto
 * @param {string} src
 * @returns {{ type: 'external' } | { type: 'local', path: string } | { type: 'invalid' }}
 */
export function resolveImage(source, src) {
  if (src.startsWith('/') || /^[a-z][a-z\d+.-]*:/i.test(src)) return { type: 'external' }
  try {
    const folder = source.slice(0, source.lastIndexOf('/') + 1).split('/').map(encodeURIComponent).join('/')
    return { type: 'local', path: decodeURIComponent(new URL(src, `https://assets.invalid/${folder}`).pathname.slice(1)) }
  } catch {
    return { type: 'invalid' }
  }
}

/**
 * Letras del distintivo de un proyecto: las iniciales de sus dos primeras palabras ("QR Management" → "QM")
 * o, si el nombre tiene una sola, sus dos primeras letras.
 * @param {string} name
 */
export function initials(name) {
  const [first = '', second] = name.match(/[\p{L}\p{N}]+/gu) ?? []
  return (second ? `${[...first][0]}${[...second][0]}` : [...first].slice(0, 2).join('')).toLocaleUpperCase('es')
}

const collator = new Intl.Collator('es', { numeric: true })

/** Comparación de textos que ordena los números por su valor: "2" antes que "10". @param {string} a @param {string} b */
export function compareText(a, b) {
  return collator.compare(a, b)
}
