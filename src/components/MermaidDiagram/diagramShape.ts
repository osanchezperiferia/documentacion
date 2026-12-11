/** Proporción (ancho/alto) a partir de la cual un diagrama es ancho: en el PDF ocupa toda la hoja. */
export const WIDE_RATIO = 1.2

/** Ancho entre alto del viewBox del SVG que dibuja mermaid; null si no lo tiene. */
export function diagramRatio(svg: string) {
  const box = /<svg[^>]*\sviewBox="\s*[-\d.e]+[\s,]+[-\d.e]+[\s,]+([\d.e]+)[\s,]+([\d.e]+)\s*"/i.exec(svg)
  if (!box) return null
  const width = Number(box[1])
  const height = Number(box[2])
  return width > 0 && height > 0 ? width / height : null
}

/** El diagrama es más ancho que alto (proporción > WIDE_RATIO). */
export function isWideDiagram(svg: string) {
  const ratio = diagramRatio(svg)
  return ratio !== null && ratio > WIDE_RATIO
}
