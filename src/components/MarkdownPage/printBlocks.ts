// Marcas para el PDF; en pantalla no cambian nada (ver @media print en MarkdownPage.module.css).
interface Node {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: Node[]
}

export interface PrintClasses {
  /** Etiqueta en negrita que presenta un bloque: "Entrada · …", "Salida · …", "Estructura · …", "Paso a paso del diagrama". */
  label: string
  /** Un diagrama Mermaid con su paso a paso al lado. */
  pair: string
  /** La etiqueta "Paso a paso del diagrama" y su lista, dentro del par. */
  steps: string
}

const STEPS = 'Paso a paso del diagrama'

function textOf(node: Node): string {
  if (node.type === 'text') return node.value ?? ''
  return (node.children ?? []).map(textOf).join('')
}

/** El párrafo empieza por una etiqueta en negrita que presenta el bloque siguiente. */
function labelOf(node: Node) {
  if (node.tagName !== 'p') return null
  const first = node.children?.[0]
  if (first?.tagName !== 'strong') return null
  const text = textOf(first).trim()
  return /^(Entrada|Salida|Estructura) · /.test(text) || text === STEPS ? text : null
}

function isMermaid(node: Node) {
  const code = node.tagName === 'pre' ? node.children?.find((child) => child.tagName === 'code') : undefined
  const classes = code?.properties?.className
  return Array.isArray(classes) && classes.includes('language-mermaid')
}

function addClass(node: Node, name: string) {
  const classes = node.properties?.className
  node.properties = { ...node.properties, className: [...(Array.isArray(classes) ? classes : []), name] }
}

function element(tagName: string, className: string, children: Node[]): Node {
  return { type: 'element', tagName, properties: { className: [className] }, children }
}

function mark(node: Node, classes: PrintClasses) {
  const children = node.children
  if (!children) return
  for (const child of children) {
    if (labelOf(child)) addClass(child, classes.label)
    mark(child, classes)
  }
  // Diagrama, "Paso a paso del diagrama" y su lista, seguidos (entre ellos solo saltos de línea): van juntos.
  const items = children.map((child, index) => ({ child, index })).filter(({ child }) => child.type !== 'text' || child.value?.trim())
  for (let i = items.length - 3; i >= 0; i--) {
    const [diagram, label, list] = items.slice(i, i + 3)
    if (!isMermaid(diagram.child) || labelOf(label.child) !== STEPS || (list.child.tagName !== 'ol' && list.child.tagName !== 'ul')) continue
    const pair = element('div', classes.pair, [diagram.child, element('div', classes.steps, [label.child, list.child])])
    children.splice(diagram.index, list.index - diagram.index + 1, pair)
    i -= 2
  }
}

/** Marca las etiquetas de bloque y junta cada diagrama con su paso a paso, para que en papel no se separen. */
export function rehypePrintBlocks(classes: PrintClasses) {
  return (tree: Node) => mark(tree, classes)
}
