// @ts-check
// Evidencias: enlaces a un archivo del repositorio en GitHub ("Archivo.java · 31-39"). En pantalla se pueden ocultar
// (interruptor "Ver evidencias"); el PDF siempre las muestra y el buscador no indexa su texto.

/** @typedef {import('./markdownTree.mjs').TreeNode} TreeNode */

/** Enlace de evidencia: un archivo del repositorio en GitHub. El PDF los pinta como pastillas. */
export const EVIDENCE = /^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\//

/** Encabezado de la columna de evidencias de las tablas. */
const EVIDENCE_COLUMN = 'Evidencia'

/** Separador entre evidencias seguidas: "[A](…), [B](…)". */
const SEPARATOR = /^\s*[,;]?\s*$/

/** @param {TreeNode} node @returns {string} */
function textOf(node) {
  if (node.type === 'text') return node.value ?? ''
  return (node.children ?? []).map(textOf).join('')
}

/** @param {TreeNode} node */
export function isEvidence(node) {
  return node.properties?.dataEvidence !== undefined
}

/** @param {TreeNode} node */
function markNode(node) {
  node.properties = { ...node.properties, dataEvidence: 'true' }
}

/** @param {TreeNode} node */
function isEvidenceLink(node) {
  return node.tagName === 'a' && typeof node.properties?.href === 'string' && EVIDENCE.test(node.properties.href)
}

/** @param {TreeNode} node */
function isBlank(node) {
  return node.type === 'text' && !node.value?.trim()
}

/** @param {TreeNode} node @param {string} tagName */
function elementsOf(node, tagName) {
  return (node.children ?? []).filter((child) => child.tagName === tagName)
}

/** Columna "Evidencia": su encabezado y la celda de cada fila. @param {TreeNode} table */
function markColumn(table) {
  const rows = [...elementsOf(table, 'thead'), ...elementsOf(table, 'tbody')].flatMap((group) => elementsOf(group, 'tr'))
  const header = rows[0] ? [...elementsOf(rows[0], 'th'), ...elementsOf(rows[0], 'td')] : []
  const column = header.findIndex((cell) => textOf(cell).trim() === EVIDENCE_COLUMN)
  if (column < 0) return
  for (const row of rows) {
    const cell = (row.children ?? []).filter((child) => child.tagName === 'th' || child.tagName === 'td')[column]
    if (cell) markNode(cell)
  }
}

/**
 * Marca las evidencias de los hijos: cada enlace y, si van varias seguidas, el grupo con sus comas, para que al
 * ocultarlas no queden separadores sueltos.
 * @param {TreeNode[]} children
 */
function markRuns(children) {
  for (let start = 0; start < children.length; start++) {
    if (!isEvidenceLink(children[start])) continue
    let end = start
    for (let next = start + 1; next < children.length; next++) {
      if (isEvidenceLink(children[next])) end = next
      else if (!(children[next].type === 'text' && SEPARATOR.test(children[next].value ?? ''))) break
    }
    for (let index = start; index <= end; index++) if (isEvidenceLink(children[index])) markNode(children[index])
    if (end > start) {
      /** @type {TreeNode} */
      const group = { type: 'element', tagName: 'span', properties: { dataEvidence: 'true' }, children: children.slice(start, end + 1) }
      groups.add(group)
      children.splice(start, end - start + 1, group)
    }
  }
}

/** Grupos creados por markRuns: sus enlaces ya están marcados. */
const groups = new WeakSet()

/** @param {TreeNode} node */
function mark(node) {
  const children = node.children
  if (!children || groups.has(node)) return
  if (node.tagName === 'table') markColumn(node)
  markRuns(children)
  children.forEach(mark)
  // Un párrafo que solo tiene evidencias desaparece entero, sin dejar su margen.
  if (node.tagName === 'p' && children.some(isEvidence) && children.every((child) => isEvidence(child) || isBlank(child))) markNode(node)
}

/** Marca con data-evidence los enlaces de evidencia, sus grupos, los párrafos que solo las tienen y la columna "Evidencia". */
export function rehypeEvidence() {
  return (/** @type {TreeNode} */ tree) => mark(tree)
}
