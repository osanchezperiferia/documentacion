interface Node {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: Node[]
}

const NESTED = new Set(['ul', 'ol'])

function textOf(node: Node): string {
  if (node.type === 'text') return node.value ?? ''
  if (node.tagName === 'img') return String(node.properties?.alt ?? '')
  if (NESTED.has(node.tagName ?? '')) return ''
  return (node.children ?? []).map(textOf).join('')
}

/** La casilla de una tarea va suelta o dentro del primer párrafo del elemento (listas separadas). */
function checkboxOf(item: Node) {
  const candidates = (item.children ?? []).flatMap((child) => child.tagName === 'p' ? child.children ?? [] : [child])
  return candidates.find((child) => child.tagName === 'input')
}

function label(node: Node) {
  const classes = node.properties?.className
  if (node.tagName === 'li' && Array.isArray(classes) && classes.includes('task-list-item')) {
    const checkbox = checkboxOf(node)
    if (checkbox) checkbox.properties = { ...checkbox.properties, ariaLabel: textOf(node).replace(/\s+/g, ' ').trim() || 'Tarea' }
  }
  node.children?.forEach(label)
}

/** Da a cada casilla de las listas de tareas el texto de su tarea como nombre. */
export function rehypeTaskLabels() {
  return label
}
