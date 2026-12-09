export const MIN_ZOOM = .25
export const MAX_ZOOM = 4
export const ZOOM_STEP = 1.25

export function clampZoom(zoom: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
}

/** Tamaño propio del diagrama, el de su viewBox. */
export function naturalSize(svg: SVGSVGElement) {
  const box = svg.viewBox.baseVal
  return box?.width && box.height ? { width: box.width, height: box.height } : null
}

/** Zoom con el que el diagrama cabe en el ancho (y el alto, si se da), sin pasar de `max`. */
export function fitZoom(svg: SVGSVGElement, width: number, height = Infinity, max = 1) {
  const size = naturalSize(svg)
  if (!size) return 1
  return clampZoom(Math.min(width / size.width, height / size.height, max))
}
