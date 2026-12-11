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
  /** Par de un diagrama de secuencia: ancho, con el paso a paso debajo. */
  stacked?: string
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

function codeOf(node: Node) {
  return node.tagName === 'pre' ? node.children?.find((child) => child.tagName === 'code') : undefined
}

function isMermaid(node: Node) {
  const classes = codeOf(node)?.properties?.className
  return Array.isArray(classes) && classes.includes('language-mermaid')
}

function isSequence(node: Node) {
  const code = codeOf(node)
  return code !== undefined && /^\s*sequenceDiagram/.test(textOf(code))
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
    if (classes.stacked && isSequence(diagram.child)) addClass(pair, classes.stacked)
    children.splice(diagram.index, list.index - diagram.index + 1, pair)
    i -= 2
  }
}

/** Marca las etiquetas de bloque y junta cada diagrama con su paso a paso, para que en papel no se separen. */
export function rehypePrintBlocks(classes: PrintClasses) {
  return (tree: Node) => mark(tree, classes)
}

export type CodeRole = 'entrada' | 'salida' | 'estructura'

export interface PrintDesign {
  /** Número de la página en el PDF ("3.2"); sus h2 se numeran detrás ("3.2.1"). Vacío: sin números. */
  number: string
  /** Clase del número que se antepone a cada h2. */
  headingNumber: string
}

const ROLE_LABEL = /^(Entrada|Salida|Estructura) · (.+?)\.?$/

/**
 * Solo en el PDF: una etiqueta "Entrada · …", "Salida · …" o "Estructura · …" que presenta un bloque de código
 * pasa a la barra del bloque (data-role y data-label en el <pre>, ver CodeBlock) y no se repite; los h2 se numeran.
 */
export function rehypePrintDesign({ number, headingNumber }: PrintDesign) {
  return (tree: Node) => {
    let headings = 0
    const visit = (node: Node) => {
      const children = node.children
      if (!children) return
      for (let i = 0; i < children.length; i++) {
        const child = children[i]
        const label = labelOf(child)
        const match = label && (child.children ?? []).filter((item) => item.type !== 'text' || item.value?.trim()).length === 1 ? ROLE_LABEL.exec(label) : null
        if (match) {
          let next = i + 1
          while (next < children.length && children[next].type === 'text' && !children[next].value?.trim()) next++
          const block = children[next]
          if (block?.tagName === 'pre' && !isMermaid(block)) {
            block.properties = { ...block.properties, dataRole: match[1].toLowerCase() as CodeRole, dataLabel: match[2] }
            children.splice(i, next - i)
            i--
            continue
          }
        }
        if (number && child.tagName === 'h2') {
          child.children = [element('span', headingNumber, [{ type: 'text', value: `${number}.${++headings}` }]), ...(child.children ?? [])]
        }
        visit(child)
      }
    }
    visit(tree)
  }
}
