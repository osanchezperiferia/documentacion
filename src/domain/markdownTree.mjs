// @ts-check
// Árbol Markdown compartido por el render y por la lectura del contenido (registro, validador, búsqueda
// e índice lateral): mismo analizador y mismo slugger, así las anclas coinciden con los id publicados.
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import { isEvidence, rehypeEvidence } from './evidence.mjs'

/**
 * @typedef {object} TreeNode nodo del árbol HTML (hast)
 * @property {string} type
 * @property {string} [tagName]
 * @property {string} [value]
 * @property {Record<string, unknown>} [properties]
 * @property {TreeNode[]} [children]
 * @property {boolean} [unsearchable]
 */

/** @typedef {{ level: number, title: string, anchor: string, text: string }} Section */

/**
 * @typedef {object} Analysis
 * @property {number} h1Count
 * @property {boolean} h1Misplaced hay un h1 que no es el primer elemento del documento
 * @property {string | undefined} h1Title
 * @property {Section[]} sections la de nivel 0 es el texto anterior al primer encabezado
 * @property {{ level: number, title: string, anchor: string }[]} headings
 * @property {Set<string>} ids
 * @property {string[]} links
 * @property {string[]} images
 * @property {Pending[]} pending avisos "Por validar." y "En desarrollo." en orden de aparición
 */

/**
 * @typedef {object} Pending
 * @property {'validar' | 'desarrollo'} kind
 * @property {string} text texto del aviso sin la etiqueta
 * @property {string} anchor id del encabezado de la sección; vacío antes del primero
 * @property {string} section título de esa sección
 */

/** Etiquetas de aviso que cuentan como pendientes; el render (MarkdownPage) las pinta como avisos. */
const PENDING_LABELS = /** @type {Map<string, Pending['kind']>} */ (new Map([['Por validar.', 'validar'], ['En desarrollo.', 'desarrollo']]))

/** @param {TreeNode[] | undefined} children */
function firstElement(children) {
  return (children ?? []).find((child) => child.type === 'element' || (child.type === 'text' && child.value?.trim()))
}

/**
 * Una cita es un pendiente si su primer párrafo empieza con la etiqueta en negrita, como los avisos.
 * @param {TreeNode} node
 * @returns {Pending['kind'] | undefined}
 */
function pendingKind(node) {
  const paragraph = firstElement(node.children)
  const strong = paragraph?.tagName === 'p' ? firstElement(paragraph.children) : undefined
  if (strong?.tagName !== 'strong') return undefined
  return PENDING_LABELS.get(textOf(strong))
}

const BLOCKS = new Set(['p', 'li', 'ul', 'ol', 'table', 'tr', 'th', 'td', 'br', 'hr', 'div', 'blockquote', 'section'])

/** @param {TreeNode} node @returns {string} */
function textOf(node) {
  if (node.type === 'text') return node.value ?? ''
  if (node.tagName === 'img') return String(node.properties?.alt ?? '')
  return (node.children ?? []).map(textOf).join('')
}

/** El HTML escrito en Markdown no se interpreta: se muestra como texto, también para calcular el id. @param {TreeNode} node */
function showRawHtml(node) {
  if (node.type === 'raw') {
    node.type = 'text'
    node.unsearchable = /^<(?:pre|code|script)\b/i.test(node.value ?? '')
  }
  node.children?.forEach(showRawHtml)
}

/** @param {TreeNode} node @returns {number} */
function countH1(node) {
  return (node.tagName === 'h1' ? 1 : 0) + (node.children ?? []).reduce((total, child) => total + countH1(child), 0)
}

/** Quita el h1 inicial: el título lo pinta la cabecera de la página. @param {Analysis} [report] */
function rehypePrepare(report) {
  return (/** @type {TreeNode} */ tree) => {
    showRawHtml(tree)
    const children = tree.children ?? []
    const first = children.findIndex((node) => node.type !== 'comment' && !(node.type === 'text' && !node.value?.trim()))
    const leading = children[first]?.tagName === 'h1' ? children[first] : undefined
    if (report) {
      report.h1Count = countH1(tree)
      report.h1Misplaced = report.h1Count > 0 && !leading
      report.h1Title = leading && textOf(leading).trim()
    }
    if (leading) children.splice(first, 1)
  }
}

/** @param {Analysis} report */
function rehypeCollect(report) {
  return (/** @type {TreeNode} */ tree) => {
    let section = { level: 0, title: '', anchor: '', text: '' }
    report.sections = [section]
    /** @param {TreeNode} node @param {boolean} searchable */
    function walk(node, searchable) {
      if (node.type === 'text') {
        if (searchable && !node.unsearchable) section.text += node.value ?? ''
        return
      }
      const tag = node.tagName ?? ''
      const properties = node.properties ?? {}
      const id = typeof properties.id === 'string' ? properties.id : ''
      if (id) report.ids.add(id)
      if (tag === 'a' && typeof properties.href === 'string') report.links.push(properties.href)
      const kind = tag === 'blockquote' ? pendingKind(node) : undefined
      if (kind) {
        const text = textOf(node).replace(/\s+/g, ' ').trim().replace(/^(Por validar|En desarrollo)\.\s*/, '')
        report.pending.push({ kind, text, anchor: section.anchor, section: section.title })
      }
      if (tag === 'img') {
        report.images.push(String(properties.src ?? ''))
        if (searchable) section.text += String(properties.alt ?? '')
      }
      // Las evidencias no se indexan: son nombres de archivo y líneas, que en pantalla pueden estar ocultos.
      let readable = searchable && tag !== 'pre' && properties.dataFootnoteBackref === undefined && !isEvidence(node)
      if (/^h[1-6]$/.test(tag)) {
        // El encabezado de las notas al pie lo genera GFM: no es una sección del documento.
        const title = textOf(node).trim()
        if (id && title && id !== 'footnote-label') {
          section = { level: Number(tag[1]), title, anchor: id, text: '' }
          report.sections.push(section)
        }
        readable = false
      }
      if (BLOCKS.has(tag)) section.text += ' '
      node.children?.forEach((child) => walk(child, readable))
      if (BLOCKS.has(tag)) section.text += ' '
    }
    walk(tree, true)
    for (const item of report.sections) item.text = item.text.replace(/\s+/g, ' ').trim()
    report.headings = report.sections.filter((item) => item.level > 0).map(({ level, title, anchor }) => ({ level, title, anchor }))
  }
}

/** @type {import('react-markdown').Options['remarkPlugins']} */
export const remarkPlugins = [remarkGfm]

/** @type {import('react-markdown').Options['rehypePlugins']} */
export const rehypePlugins = [rehypePrepare, rehypeSlug, rehypeEvidence]

/** @param {string} markdown @returns {Analysis} */
export function analyzeMarkdown(markdown) {
  /** @type {Analysis} */
  const report = { h1Count: 0, h1Misplaced: false, h1Title: undefined, sections: [], headings: [], ids: new Set(), links: [], images: [], pending: [] }
  // Markdown es una función síncrona sin hooks: llamarla ejecuta el mismo proceso que el render.
  ReactMarkdown({ children: markdown, remarkPlugins, rehypePlugins: [[rehypePrepare, report], rehypeSlug, rehypeEvidence, [rehypeCollect, report]] })
  return report
}
