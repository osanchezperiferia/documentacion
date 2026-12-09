import { naturalSize } from './zoom'

const SCALE = 2

/** Nombre del archivo a partir del título del diagrama (accTitle); sin título, "diagrama". */
export function fileName(svg: SVGSVGElement) {
  const title = svg.getAttribute('aria-label')?.replace(/^Diagrama:?\s*/, '') ?? ''
  const slug = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return slug ? `diagrama-${slug}` : 'diagrama'
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Descarga el diagrama como JPG al doble de su tamaño, con el fondo del tema actual.
 * Si el navegador no deja convertirlo a imagen, se descarga el SVG.
 */
export async function downloadDiagram(svgElement: SVGSVGElement, name: string) {
  const size = naturalSize(svgElement) ?? { width: svgElement.clientWidth, height: svgElement.clientHeight }
  const copy = svgElement.cloneNode(true) as SVGSVGElement
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.setAttribute('width', String(size.width))
  copy.setAttribute('height', String(size.height))
  copy.style.removeProperty('max-width')
  const source = new XMLSerializer().serializeToString(copy)
  const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' })

  try {
    const image = new Image()
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(size.width * SCALE)
    canvas.height = Math.ceil(size.height * SCALE)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Sin contexto 2D')
    context.fillStyle = getComputedStyle(svgElement.closest('[data-diagram]') ?? document.body).backgroundColor || '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const jpg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92))
    if (!jpg) throw new Error('Sin imagen')
    save(jpg, `${name}.jpg`)
  } catch {
    save(svgBlob, `${name}.svg`)
  }
}
