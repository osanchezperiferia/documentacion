import { useEffect, useRef, useState } from 'react'

/**
 * Un contenedor con desplazamiento es una región con nombre y recibe el foco solo si su contenido
 * desborda. El número de orden en la página distingue entre sí los nombres que se repiten.
 */
export function useScrollRegion<T extends HTMLElement>(kind: 'code' | 'table' | 'diagram', name: (position: number, element: T) => string) {
  const ref = useRef<T>(null)
  const [label, setLabel] = useState<string>()
  const nameRef = useRef(name)
  nameRef.current = name

  useEffect(() => {
    const element = ref.current
    if (!element) return
    function update() {
      if (!element) return
      if (element.scrollWidth <= element.clientWidth) {
        setLabel(undefined)
        return
      }
      const siblings = [...(element.closest('main') ?? document).querySelectorAll(`[data-scroll="${kind}"]`)]
      setLabel(nameRef.current(siblings.indexOf(element) + 1, element))
    }
    const observer = new ResizeObserver(update)
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    // Las fuentes pueden llegar después y cambiar el ancho sin cambiar el tamaño de la caja.
    document.fonts.addEventListener('loadingdone', update)
    update()
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', update)
    }
  }, [kind])

  return {
    ref,
    'data-scroll': kind,
    role: label ? 'region' : undefined,
    'aria-label': label,
    tabIndex: label ? 0 : undefined,
  }
}
