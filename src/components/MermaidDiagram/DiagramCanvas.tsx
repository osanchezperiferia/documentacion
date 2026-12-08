import { useLayoutEffect, useRef } from 'react'
import styles from './MermaidDiagram.module.css'
import { naturalSize } from './zoom'

interface Props {
  svg: string
  zoom: number
}

export function DiagramCanvas({ svg, zoom }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    // Mermaid entrega el SVG ya saneado (securityLevel "strict").
    canvas.innerHTML = svg
    const element = canvas.querySelector('svg')
    if (!element) return
    // El título escrito con accTitle se conserva detrás de "Diagrama".
    const title = element.querySelector(':scope > title')?.textContent?.trim()
    element.removeAttribute('aria-labelledby')
    element.removeAttribute('aria-roledescription')
    element.setAttribute('aria-label', title ? `Diagrama: ${title}` : 'Diagrama')
    // Como imagen se ocultarían los enlaces que pueda tener dentro.
    element.setAttribute('role', element.querySelector('a') ? 'group' : 'img')
  }, [svg])

  useLayoutEffect(() => {
    const element = ref.current?.querySelector('svg')
    const size = element && naturalSize(element)
    if (!element || !size) return
    // A su tamaño real: si no cabe, el contenedor se desplaza en lugar de encogerlo.
    element.style.removeProperty('max-width')
    element.setAttribute('width', String(size.width * zoom))
    element.setAttribute('height', String(size.height * zoom))
  }, [svg, zoom])

  return <div ref={ref} className={styles.canvas} />
}
