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
