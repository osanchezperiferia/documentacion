import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { clampZoom, ZOOM_STEP } from './zoom'

const WHEEL_STEP = 1.1

/**
 * Zoom y desplazamiento de un diagrama dentro de un área con barras: arrastrar con el ratón lo mueve,
 * Ctrl (o Cmd) y la rueda cambian el zoom alrededor del puntero, y los botones, alrededor del centro.
 */
export function usePanZoom<T extends HTMLElement>(initial = 1) {
  const viewportRef = useRef<T>(null)
  const [zoom, setZoom] = useState(initial)
  const applied = useRef(initial)
  /** Punto del área visible que debe quedarse quieto al cambiar el zoom; sin definir, el centro. */
  const anchor = useRef<{ x: number; y: number }>()
  const drag = useRef<{ x: number; y: number }>()

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const ratio = zoom / applied.current
    const { x, y } = anchor.current ?? { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 }
    viewport.scrollLeft = (viewport.scrollLeft + x) * ratio - x
    viewport.scrollTop = (viewport.scrollTop + y) * ratio - y
    applied.current = zoom
    anchor.current = undefined
  }, [zoom])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    function onWheel(event: WheelEvent) {
      if (!viewport || !(event.ctrlKey || event.metaKey)) return
      // Sin esto el navegador ampliaría la página entera. React registra la rueda como pasiva.
      event.preventDefault()
      if (!event.deltaY) return
      const box = viewport.getBoundingClientRect()
      anchor.current = { x: event.clientX - box.left, y: event.clientY - box.top }
      setZoom((current) => clampZoom(event.deltaY < 0 ? current * WHEEL_STEP : current / WHEEL_STEP))
    }
    viewport.addEventListener('wheel', onWheel, { passive: false })
    return () => viewport.removeEventListener('wheel', onWheel)
  }, [])

  const endDrag = () => { drag.current = undefined }

  return {
    viewportRef,
    zoom,
    setZoom: (value: number) => setZoom(clampZoom(value)),
    zoomIn: () => setZoom((current) => clampZoom(current * ZOOM_STEP)),
    zoomOut: () => setZoom((current) => clampZoom(current / ZOOM_STEP)),
    dragProps: {
      onPointerDown(event: ReactPointerEvent<T>) {
        // Con el dedo ya se desplaza de forma nativa.
        if (event.pointerType === 'touch' || event.button !== 0) return
        event.preventDefault()
        event.currentTarget.focus()
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { x: event.clientX, y: event.clientY }
      },
      onPointerMove(event: ReactPointerEvent<T>) {
        if (!drag.current) return
        event.currentTarget.scrollLeft -= event.clientX - drag.current.x
        event.currentTarget.scrollTop -= event.clientY - drag.current.y
        drag.current = { x: event.clientX, y: event.clientY }
      },
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onLostPointerCapture: endDrag,
    },
  }
}
